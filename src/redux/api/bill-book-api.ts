import { createApi } from "@reduxjs/toolkit/query/react";
import customFetchBase from "./customFetchBaseQuery";
import { QUERY_TAGS } from "./queryTags";

export const billBookApi = createApi({
  reducerPath: "billBookApi",
  tagTypes: Object.values(QUERY_TAGS),
  baseQuery: customFetchBase,
  keepUnusedDataFor: 60,
  endpoints: () => ({}),
});
