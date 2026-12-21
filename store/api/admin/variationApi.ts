import { IVariation } from "@/types/type";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { adminApi } from "./baseAdminApi";

const invalidateTags = (
  _result: unknown,
  error: FetchBaseQueryError | undefined,
) => {
  return error ? [] : (["Variation"] as const);
};

type StatusPayload = { ids: number[]; status: number };

const variationApi = adminApi.injectEndpoints({
  endpoints: (build) => ({
    getVariations: build.query<IVariation[], void>({
      query: () => "/variations",
      providesTags: ["Variation"],
    }),

    createVariation: build.mutation<IVariation, Partial<IVariation>>({
      query: (data) => ({
        url: "/variations",
        method: "POST",
        body: data,
      }),
      invalidatesTags: invalidateTags,
    }),

    updateVariation: build.mutation<void, Partial<IVariation>>({
      query: (data) => {
        const { id } = data;
        return {
          url: "/variations/" + id,
          method: "PUT",
          body: data,
        };
      },
      invalidatesTags: invalidateTags,
    }),

    deleteVariation: build.mutation<void, number>({
      query: (id: number) => ({
        url: "/variations/" + id,
        method: "DELETE",
      }),
      invalidatesTags: invalidateTags,
    }),

    toggleVariationStatus: build.mutation<void, StatusPayload>({
      query: (data) => ({
        url: "/variations/status-change",
        method: "POST",
        body: { ids: data.ids, status: data.status },
      }),
      invalidatesTags: invalidateTags,
    }),
  }),
});

export const {
  useGetVariationsQuery,
  useCreateVariationMutation,
  useUpdateVariationMutation,
  useDeleteVariationMutation,
  useToggleVariationStatusMutation,
} = variationApi;
