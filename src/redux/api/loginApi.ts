import {
  AuthenticationDto,
  CreateUser,
  UserCredentials,
} from "../../types/apiPayloadAndResponseTypes";

import { billBookApi } from "./bill-book-api";

const loginAPi = billBookApi.injectEndpoints({
  endpoints: (build) => ({
    userLogin: build.mutation<AuthenticationDto, UserCredentials>({
      query: (queryArg) => ({
        url: "/auth/login",
        method: "POST",
        body: queryArg,
      }),
    }),
    userRegister: build.mutation<AuthenticationDto, CreateUser>({
      query: (queryArg) => ({
        url: "/auth/register",
        method: "POST",
        body: queryArg,
      }),
    }),
  }),
});

export const { useUserLoginMutation, useUserRegisterMutation } = loginAPi;
