import type { CustomerAccount, CustomerAuthResponse, CustomerBookingRow } from "../types";
import { api } from "./api";

export interface CustomerRegisterInput { name: string; phone: string; email: string; password: string; consent: true; }
export const customerAuthService = {
  register: async (input: CustomerRegisterInput): Promise<CustomerAuthResponse> => (await api.post<CustomerAuthResponse>("/customer/register", input)).data,
  login: async (email: string, password: string): Promise<CustomerAuthResponse> => (await api.post<CustomerAuthResponse>("/customer/login", { email, password })).data,
  me: async (): Promise<CustomerAccount> => (await api.get<{ account: CustomerAccount }>("/customer/me")).data.account,
  bookings: async (): Promise<CustomerBookingRow[]> => (await api.get<CustomerBookingRow[]>("/customer/bookings")).data,
};
