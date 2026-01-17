import { billBookApi } from "./bill-book-api";
import { QUERY_TAGS } from "./queryTags";

export type InventoryItem = {
  id: number;
  articleNo: string;
  price: number;
  type?: string;
  userId: string;
};

export type InventoryResponse = {
  data: InventoryItem[];
  message: string;
};

const inventoryApi = billBookApi.injectEndpoints({
  endpoints: (build) => ({
    // ✅ Get all items
    getInventory: build.query<InventoryResponse, void>({
      query: () => ({
        url: "/inventory",
        method: "GET",
      }),
      providesTags: [QUERY_TAGS.Inventory],
    }),

    // ✅ Get single item
    getInventoryItem: build.query<InventoryItem, string>({
      query: (id) => ({
        url: `/inventory/${id}`,
        method: "GET",
      }),
      providesTags: (result, error, id) => [{ type: QUERY_TAGS.Inventory, id }],
    }),

    // ✅ Add item
    createInventoryItem: build.mutation<InventoryItem, Partial<InventoryItem>>({
      query: (item) => ({
        url: "/inventory",
        method: "POST",
        body: item,
      }),
      invalidatesTags: [QUERY_TAGS.Inventory],
    }),

    // ✅ Update item
    updateInventoryItem: build.mutation<
      InventoryItem,
      { id: number; data: Partial<InventoryItem> }
    >({
      query: ({ id, data }) => ({
        url: `/inventory/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: QUERY_TAGS.Inventory, id },
      ],
    }),

    // ✅ Delete item
    deleteInventoryItem: build.mutation<void, number>({
      query: (id) => ({
        url: `/inventory/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [QUERY_TAGS.Inventory],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetInventoryQuery,
  useGetInventoryItemQuery,
  useCreateInventoryItemMutation,
  useUpdateInventoryItemMutation,
  useDeleteInventoryItemMutation,
} = inventoryApi;
