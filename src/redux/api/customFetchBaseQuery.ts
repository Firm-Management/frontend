import {
  BaseQueryFn,
  FetchArgs,
  fetchBaseQuery,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query";
import { Mutex } from "async-mutex";
// import ROUTES from "src/config/routes";
// import { startLoader, stopLoader } from "../slices/LoaderSlice";
import { logout } from "../slices/UserSlice";
import { RootState } from "../store";
// import toast from "utils/Toast";
// Create a new mutex
const mutex = new Mutex();

/**
 * @description Create basing fetchBaseQuery using RTK-query
 * @returns base url and config
 */
const baseQuery = fetchBaseQuery({
  baseUrl: "http://localhost:5005/api",
  // cache: "reload",
  timeout: 60 * 1000,
  fetchFn: global.fetch,
  prepareHeaders: (headers, { getState }) => {
    const { token } = (getState() as RootState).user;
    headers.set("accept", "*");
    if (token?.length) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return headers;
  },
  redirect: "error",
});

/**
 * @description custom base query function to configure and customise the fetch query
 * @param args
 * @param api
 * @param extraOptions
 * @returns
 */
const customFetchBase: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  // api.dispatch(startLoader());
  // wait until the mutex is available without locking it
  await mutex.waitForUnlock();
  let result = await baseQuery(args, api, extraOptions);
  if (result.error?.status === 401) {
    if (!mutex.isLocked()) {
      const release = await mutex.acquire();

      try {
        // toast.error("Session Expired!");
        // if (window.location.pathname !== ROUTES.ENTER_PASSWORD) {
        api.dispatch(logout());
        window.location.href = "/login";
        // }
      } finally {
        // release must be called once the mutex should be released again.
        release();
      }
    } else {
      // wait until the mutex is available without locking it
      await mutex.waitForUnlock();
      result = await baseQuery(args, api, extraOptions);
    }
  }
  // api.dispatch(stopLoader());
  return result;
};

export default customFetchBase;
