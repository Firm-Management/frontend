// ----------------- AUTH & USER DTOs -----------------

// Request payloads
export type UserCredentials = {
  email: string;
  password: string;
};

export interface CreateUser {
  firmName: string;
  gstNumber: string;
  mobileNumber: string;
  address: string;
  established: string;
  ownerName: string;
  email: string;
  password: string;
}

export interface UpdateUserDto {
  firmName?: string;
  gstNumber?: string;
  mobileNumber?: string;
  address?: string;
  established?: string;
  ownerName?: string;
  email?: string;
  password?: string;
}

export interface ForgotPasswordDto {
  email: string;
}

// Response payloads
export interface AuthenticationDto {
  message: string;
  token: string;
}

export interface CreateUserDto {
  success: boolean;
  message: string;
  data: CreateUserData;
}

export interface CreateUserData {
  id: string; // Could be UUID
  firmName: string;
  gstNumber: string;
  mobileNumber: string;
  address: string;
  established: string;
  ownerName: string;
  email: string;
}

export interface UserDto {
  userId: string;
  firmName: string;
  gstNumber: string;
  mobileNumber: string;
  address: string;
  established: string;
  ownerName: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

// Generic API wrapper
export type ApiGenericResponseType<T> = {
  data: T;
  message: string;
};

// Optional type helper
export type Optional<T> = T | undefined;

// ----------------- FIRM & TRANSACTION DTOs -----------------

export interface Firm {
  _id: string;
  id: number;
  userId: string;
  name: string;
  contact: string;
  address: string;
  website: string;
  industry: string;
  establishedYear: number | null;
  gstNumber: string;
  status: string;
  balance: number;
  balanceType: "pay" | "collect";
  totalDeposit: number;
  totalPurchase: number;
  totalSale: number;
  totalWithdraw: number;
  owner: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface FirmResponse {
  data: Firm[];
  message: string;
}

export interface FirmByIdResponse {
  data: Firm;
  message: string;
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

export interface Transaction {
  _id: string;
  id: number;
  userId: string;
  firmId: string;
  amount: number;
  type: string;
  description: string;
  date: Date;
  createdAt: string;
  updatedAt: string;
  __v: number;
  firmDetails: Firm;
}

export interface TransactionsResponse {
  data: Transaction[];
  message: string;
  financialYear: string;
  lastYearBalance: number;
}
