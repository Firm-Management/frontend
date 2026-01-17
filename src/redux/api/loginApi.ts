import { billBookApi } from "./bill-book-api";
import {
  AuthenticationDto,
  CreateUser,
  UserCredentials,
  ForgotPasswordDto,
  UpdateUserDto,
  UserDto,
} from "../../types/apiPayloadAndResponseTypes";

export const authApi = billBookApi.injectEndpoints({
  endpoints: (build) => ({
    // Login
    userLogin: build.mutation<AuthenticationDto, UserCredentials>({
      query: (credentials) => ({
        url: "/auth/login",
        method: "POST",
        body: credentials,
      }),
    }),

    // Register
    userRegister: build.mutation<AuthenticationDto, CreateUser>({
      query: (newUser) => ({
        url: "/auth/register",
        method: "POST",
        body: newUser,
      }),
    }),

    // Forgot Password
    forgotPassword: build.mutation<
      { message: string; resetLink: string },
      ForgotPasswordDto
    >({
      query: (data) => ({
        url: "/auth/forgot-password",
        method: "POST",
        body: data,
      }),
    }),

    // Get all users (requires auth)
    getUsers: build.query<UserDto[], void>({
      query: () => ({
        url: "/auth",
        method: "GET",
      }),
    }),

    // Get logged-in user (no ID needed)
    getMe: build.query<UserDto, void>({
      query: () => ({
        url: "/auth/me",
        method: "GET",
      }),
    }),

    // Update logged-in user (no ID needed)
    updateMe: build.mutation<UserDto, UpdateUserDto>({
      query: (data) => ({
        url: "/auth/me",
        method: "PUT",
        body: data,
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useUserLoginMutation,
  useUserRegisterMutation,
  useForgotPasswordMutation,
  useGetUsersQuery,
  useGetMeQuery,
  useUpdateMeMutation,
} = authApi;
