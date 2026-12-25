import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { adminApi } from "./baseAdminApi";
import { ICategory } from "./categoryApi";
import { ISubCategory, IVariation } from "@/types/type";

export interface IProduct {
  id?: number;
  name: string;
  description: string;
  image?: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  categoryId?: number;
  subCategoryId?: number;
  price?: number;
  quantity?: number;
  variationId?: number;
  variations?: IVariation[];
}

type ProductPayload = {
  name: string;
  description: string;
  image?: File;
};
type StatusPayload = { ids: number[]; status: number };

const invalidateTags = (
  _result: unknown,
  error: FetchBaseQueryError | undefined,
) => {
  return error ? [] : (["Product"] as const);
};

const productApi = adminApi
  .enhanceEndpoints({ addTagTypes: ["Product"] })
  .injectEndpoints({
    endpoints: (build) => ({
      getProducts: build.query<IProduct[], void>({
        query: () => "/products",
        providesTags: ["Product"],
      }),

      getCategories: build.query<ICategory[], void>({
        query: () => "/categories",
        providesTags: ["Product"],
      }),

      getSubCategories: build.query<ISubCategory[], void>({
        query: () => "/sub-categories",
        providesTags: ["Product"],
      }),

      createProduct: build.mutation<IProduct, IProduct>({
        query: (data) => {
          console.log("DATA API", data);
          const variationId = data.variationId;
          let images = [];
          let videos = [];
          const formData = new FormData();

          Object.entries(data).forEach(([key, value], index) => {
            formData.append(key, value);
          });

          // formData.append("name", data.name);
          // formData.append("description", data.description);
          // if (data.image) formData.append("image", data.image);
          return {
            url: "/products",
            method: "POST",
            body: formData,
          };
        },
        invalidatesTags: invalidateTags,
      }),

      updateProduct: build.mutation<void, ProductPayload & { id: number }>({
        query: ({ id, ...data }) => {
          const formData = new FormData();
          formData.append("name", data.name);
          formData.append("description", data.description);
          if (data.image) formData.append("image", data.image);
          return {
            url: "/products/" + id,
            method: "PUT",
            body: formData,
          };
        },
        invalidatesTags: invalidateTags,
      }),

      deleteProduct: build.mutation<void, number>({
        query: (id) => ({
          url: "/products/" + id,
          method: "DELETE",
        }),
        invalidatesTags: invalidateTags,
      }),

      toggleProductStatus: build.mutation<void, StatusPayload>({
        query: (data) => ({
          url: "/products/status-change",
          method: "POST",
          body: { ids: data.ids, status: data.status },
        }),
        invalidatesTags: invalidateTags,
      }),
    }),
  });

export const {
  useGetProductsQuery,
  useGetCategoriesQuery,
  useGetSubCategoriesQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useToggleProductStatusMutation,
} = productApi;
