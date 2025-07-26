import {
  Transaction,
  TransactionsResponse,
} from "../../types/apiPayloadAndResponseTypes";
import { billBookApi } from "./bill-book-api";
import { QUERY_TAGS } from "./queryTags";

const transactionApi = billBookApi.injectEndpoints({
  endpoints: (build) => ({
    getTransactions: build.query<TransactionsResponse, string | void>({
      query: (financialYear) => ({
        url: `/transactions${
          financialYear ? `?financialYear=${financialYear}` : ""
        }`,
        method: "GET",
      }),
      providesTags: [QUERY_TAGS.GetTransactions],
    }),

    getLatestTransactions: build.query<TransactionsResponse, void>({
      query: () => ({
        url: "/transactions/latest",
        method: "GET",
      }),
      providesTags: [QUERY_TAGS.GetTransactions],
    }),

    getTransactionsByFirmId: build.query<
      TransactionsResponse,
      { firmId: number; financialYear?: string }
    >({
      query: ({ firmId, financialYear }) => {
        let url = `/transactions/${firmId}`;
        if (financialYear) {
          url += `?financialYear=${financialYear}`;
        }
        return url;
      },
      providesTags: [QUERY_TAGS.GetTransactions],
    }),

    deleteTransaction: build.mutation<void, number>({
      query: (transactionId) => ({
        url: `/transactions/${transactionId}`,
        method: "DELETE",
      }),
      // Invalidate the cache for the transactions list after deletion
      invalidatesTags: [QUERY_TAGS.GetTransactions],
    }),
    createTransaction: build.mutation<void, Partial<Transaction>>({
      query: (transaction) => ({
        url: "/transactions",
        method: "POST",
        body: transaction,
      }),
      invalidatesTags: [QUERY_TAGS.GetTransactions],
    }),
    getTransactionDetails: build.query<Transaction, string>({
      query: (id) => ({
        url: `/transactions/details/${id}`,
        method: "GET",
      }),
      providesTags: (result, error, id) => [
        { type: QUERY_TAGS.GetTransactions, id },
      ],
    }),
    updateTransaction: build.mutation<void, Transaction>({
      query: (transaction) => ({
        url: `/transactions/${transaction.id}`,
        method: "PUT",
        body: transaction,
      }),
      invalidatesTags: [QUERY_TAGS.GetTransactions],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetTransactionsQuery,
  useGetLatestTransactionsQuery,
  useCreateTransactionMutation,
  useGetTransactionsByFirmIdQuery,
  useDeleteTransactionMutation,
  useGetTransactionDetailsQuery,
  useUpdateTransactionMutation,
} = transactionApi;
