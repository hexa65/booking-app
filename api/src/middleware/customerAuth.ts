import type { NextFunction, Request, Response } from "express";
import { config } from "../config.js";
import { unauthorized } from "../errors.js";
import { verifyCustomerToken } from "../lib/tokens.js";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express { interface Request { customerId?: number; } }
}

/** Customer doorman. Owner tokens are refused here, and customer tokens are refused by the owner doorman. */
export async function requireCustomer(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7).trim() : "";
  const accountId = token ? await verifyCustomerToken(token, config.jwtSecret) : null;
  if (accountId === null) throw unauthorized("Please log in to book.");
  req.customerId = accountId;
  next();
}

export function getCustomerId(req: Request): number {
  if (req.customerId === undefined) throw unauthorized("Please log in to book.");
  return req.customerId;
}
