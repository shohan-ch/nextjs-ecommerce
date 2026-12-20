import { ISubCategory } from "@/types/type";
import { adminApi } from "./baseAdminApi";

import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { ICategory } from "./categoryApi";

const invalidateTags = (
  _result: unknown,
  error: FetchBaseQueryError | undefined,
) => {
  return error ? [] : (["SubCategory"] as const);
};

type StatusPayload = { ids: number[]; status: number };

const subCategoryApi = adminApi.injectEndpoints({
  endpoints: (build) => ({
    getSubCategories: build.query<ISubCategory[], void>({
      query: () => "/sub-categories",
      providesTags: ["SubCategory"],
    }),
    // getCategories: build.query<ICategory[], void>({
    //   query: () => "/categories",
    //   providesTags: ["SubCategory"],
    // }),

    createSubCategory: build.mutation<ISubCategory, Partial<ISubCategory>>({
      query: (data) => ({
        url: "/sub-categories",
        method: "POST",
        body: data,
      }),

      invalidatesTags: invalidateTags,
    }),

    updateSubCategory: build.mutation<void, Partial<ISubCategory>>({
      query: (data) => {
        const { id } = data;
        return {
          url: "/sub-categories/" + id,
          method: "PUT",
          body: data,
        };
      },
      invalidatesTags: invalidateTags,
    }),

    deleteSubCategory: build.mutation<void, number>({
      query: (id: number) => {
        return {
          url: "/sub-categories/" + id,
          method: "DELETE",
        };
      },

      invalidatesTags: invalidateTags,
    }),

    toggleStatus: build.mutation<void, StatusPayload>({
      query: (data) => {
        return {
          url: "/sub-categories/status-change",
          method: "POST",
          body: { ids: data.ids, status: data.status },
        };
      },

      invalidatesTags: invalidateTags,
    }),
  }),
});

export const {
  useGetSubCategoriesQuery,
  useCreateSubCategoryMutation,
  useUpdateSubCategoryMutation,
  useDeleteSubCategoryMutation,
  useToggleStatusMutation,
} = subCategoryApi;
