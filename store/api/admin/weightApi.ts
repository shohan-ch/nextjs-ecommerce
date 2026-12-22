import { IWeight } from "@/types/type";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { adminApi } from "./baseAdminApi";

const invalidateTags = (
  _result: unknown,
  error: FetchBaseQueryError | undefined,
) => {
  return error ? [] : (["Weight"] as const);
};

type StatusPayload = { ids: number[]; status: number };

const weightApi = adminApi.injectEndpoints({
  endpoints: (build) => ({
    getWeights: build.query<IWeight[], void>({
      query: () => "/weights",
      providesTags: ["Weight"],
    }),

    createWeight: build.mutation<IWeight, Partial<IWeight>>({
      query: (data) => ({
        url: "/weights",
        method: "POST",
        body: data,
      }),
      invalidatesTags: invalidateTags,
    }),

    updateWeight: build.mutation<void, Partial<IWeight>>({
      query: (data) => ({
        url: "/weights/" + data.id,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: invalidateTags,
    }),

    deleteWeight: build.mutation<void, number>({
      query: (id) => ({
        url: "/weights/" + id,
        method: "DELETE",
      }),
      invalidatesTags: invalidateTags,
    }),

    toggleWeightStatus: build.mutation<void, StatusPayload>({
      query: (data) => ({
        url: "/weights/status-change",
        method: "POST",
        body: { ids: data.ids, status: data.status },
      }),
      invalidatesTags: invalidateTags,
    }),
  }),
});

export const {
  useGetWeightsQuery,
  useCreateWeightMutation,
  useUpdateWeightMutation,
  useDeleteWeightMutation,
  useToggleWeightStatusMutation,
} = weightApi;
