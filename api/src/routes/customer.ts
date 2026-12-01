import { Router } from "express";
import { config } from "../config.js";
import { pool } from "../db.js";
import { conflict, notFound, unauthorized } from "../errors.js";
import { hashPassword, verifyPassword } from "../lib/password.js";
import { signCustomerToken } from "../lib/tokens.js";
import { getCustomerId, requireCustomer } from "../middleware/customerAuth.js";
import { loginLimiter } from "../middleware/rateLimit.js";
import { parseBody } from "../middleware/validate.js";
import { customerLoginSchema, customerRegisterSchema } from "../schemas.js";

export const customerRouter = Router();

interface AccountRow { id: number; name: string; phone: string; email: string; password_hash: string; }
const publicAccount = (a: AccountRow) => ({ id: a.id, name: a.name, phone: a.phone, email: a.email });
const dummyHash = hashPassword("not-a-real-password");

customerRouter.post("/register", loginLimiter, async (req, res) => {
  const input = parseBody(customerRegisterSchema, req.body);
  // One person, one account: a phone number and an email can each be used only once on the whole app.
  const taken = await pool.query<{ email: string; phone: string }>("SELECT email, phone FROM customer_accounts WHERE email = $1 OR phone = $2", [input.email, input.phone]);
  if (taken.rows.some((r) => r.phone === input.phone)) throw conflict("That phone number already has an account. Please log in instead.");
  if (taken.rows.some((r) => r.email === input.email)) throw conflict("That email already has an account. Please log in instead.");
  const hash = await hashPassword(input.password);
  const r = await pool.query<AccountRow>(
    "INSERT INTO customer_accounts (name, phone, email, password_hash) VALUES ($1, $2, $3, $4) RETURNING id, name, phone, email, password_hash",
    [input.name, input.phone, input.email, hash]);
  const account = r.rows[0]!;
  res.status(201).json({ token: await signCustomerToken(account.id, config.jwtSecret), account: publicAccount(account) });
});

customerRouter.post("/login", loginLimiter, async (req, res) => {
  const input = parseBody(customerLoginSchema, req.body);
  const found = await pool.query<AccountRow>("SELECT id, name, phone, email, password_hash FROM customer_accounts WHERE email = $1", [input.email]);
  const row = found.rows[0];
  const ok = await verifyPassword(input.password, row ? row.password_hash : await dummyHash);
  if (!row || !ok) throw unauthorized("Email or password is incorrect.");
  res.json({ token: await signCustomerToken(row.id, config.jwtSecret), account: publicAccount(row) });
});

customerRouter.get("/me", requireCustomer, async (req, res) => {
  const r = await pool.query<AccountRow>("SELECT id, name, phone, email, password_hash FROM customer_accounts WHERE id = $1", [getCustomerId(req)]);
  if (!r.rows[0]) throw notFound("Account not found.");
  res.json({ account: publicAccount(r.rows[0]) });
});

// "My bookings": everything this account booked, at any shop. The manage token lets them open the cancel/change page.
customerRouter.get("/bookings", requireCustomer, async (req, res) => {
  const r = await pool.query(
    `SELECT b.id, to_char(b.starts_at, 'YYYY-MM-DD') AS date, to_char(b.starts_at, 'HH24:MI') AS "startTime", to_char(b.ends_at, 'HH24:MI') AS "endTime",
            b.status, b.manage_token AS "manageToken", sv.name AS "serviceName", st.name AS "staffName", biz.name AS "businessName", biz.slug AS "businessSlug"
       FROM bookings b JOIN services sv ON sv.id = b.service_id JOIN staff st ON st.id = b.staff_id JOIN businesses biz ON biz.id = b.business_id
      WHERE b.account_id = $1 ORDER BY b.starts_at DESC LIMIT 100`, [getCustomerId(req)]);
  res.json(r.rows);
});
