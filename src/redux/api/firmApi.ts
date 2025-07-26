import {
  FirmResponse,
  FirmRequest,
  AddFirmResponse,
  FirmByIdResponse,
} from "../../types/apiPayloadAndResponseTypes";
import { billBookApi } from "./bill-book-api";
import { QUERY_TAGS } from "./queryTags";
export type GetFirmsParams = {
  financialYear?: string;
};
const firmApi = billBookApi.injectEndpoints({
  endpoints: (build) => ({
    getFirms: build.query<FirmResponse, GetFirmsParams | void>({
      query: (params) => {
        const queryString = params?.financialYear
          ? `?financialYear=${params.financialYear}`
          : "";
        return {
          url: `/firms${queryString}`,
          method: "GET",
        };
      },
      providesTags: [QUERY_TAGS.GetFirms],
    }),

    getFirmById: build.query<FirmByIdResponse, number>({
      query: (id) => ({
        url: `/firms/${id}`,
        method: "GET",
      }),
      providesTags: [QUERY_TAGS.GetFirm],
    }),

    createFirm: build.mutation<AddFirmResponse, FirmRequest>({
      query: (newFirm) => ({
        url: "/firms",
        method: "POST",
        body: newFirm, // Sending the new firm data as the request body
      }),
      invalidatesTags: [QUERY_TAGS.GetFirms],
    }),

    updateFirm: build.mutation<AddFirmResponse, FirmRequest>({
      query: (updatedFirm) => ({
        url: `/firms/${updatedFirm.id}`,
        method: "PUT",
        body: updatedFirm, // Sending the updated firm data as the request body
      }),
      invalidatesTags: [QUERY_TAGS.GetFirms],
    }),

    deleteFirm: build.mutation<void, number>({
      query: (firmId) => ({
        url: `/firms/${firmId}`,
        method: "DELETE",
      }),
      invalidatesTags: [QUERY_TAGS.GetFirms],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetFirmsQuery,
  useGetFirmByIdQuery,
  useCreateFirmMutation,
  useUpdateFirmMutation,
  useDeleteFirmMutation,
} = firmApi;
