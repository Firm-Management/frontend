export type UserCredentials = {
  email: string;
  password: string;
};

export interface CreateUser {
  firmName: string; // Firm name should be a string.
  gstNumber: string; // GST number should be a string (even if it consists of digits).
  mobileNumber: string; // Mobile number should be a string to account for formatting, e.g., "+91-1234567890".
  address: string; // Address should be a string (can be multiline).
  established: string; // Use a string for the date (ISO format or similar).
  ownerName: string; // Owner name should be a string.
  email: string; // Email should be a valid email string.
  password: string; // Password should be a string.
}

export interface CreateUserDto {
  success: boolean;
  message: string;
  data: CreateUserData;
}

export interface CreateUserData {
  id: number;
  firstname: string;
  lastname: string;
  email: string;
  age: number;
}

export type AuthenticationDto = {
  message: string;
  token: string;
};

export type ApiGenricResponseType<T> = {
  data: T;
};

export type Optional<T> = T | undefined;

export interface FirmResponse {
  data: Firm[];
  message: string;
}

export interface FirmByIdResponse {
  data: Firm;
  message: string;
}

export interface Firm {
  _id: string;
  id: number;
  userId: string;
  name: string;
  contact: string;
  address: string;
  website: string;
  industry: string;
  establishedYear: null;
  gstNumber: string;
  status: string;
  balance: number;
  balanceType: "pay" | "collect";
  totalDeposit: number;
  totalPurchase: number;
  totalSale: number;
  totalWithdraw: number;
  owner: string;
  createdAt: Date;
  updatedAt: Date;
  __v: number;
}

export interface TransactionsResponse {
  data: Transaction[];
  message: string;
  financialYear: string;
  lastYearBalance: number;
}

export interface Transaction {
  _id: string;
  id: number;
  userId: string;
  firmId: string;
  amount: number;
  type: string;
  description: string;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
  __v: number;
  firmDetails: Firm;
}

export interface FirmRequest {
  id?: string;
  name: string;
  contact: string;
  address: string;
  website: string;
  industry: string;
  establishedYear: number | null;
  gstNumber: string;
  owner: string;
}

export interface AddFirmResponse {
  firm: Firm;
  message: string;
}
