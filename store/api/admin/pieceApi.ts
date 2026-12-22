import { IPiece } from "@/types/type";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { adminApi } from "./baseAdminApi";

const invalidateTags = (
  _result: unknown,
  error: FetchBaseQueryError | undefined,
) => {
  return error ? [] : (["Piece"] as const);
};

type StatusPayload = { ids: number[]; status: number };

const pieceApi = adminApi.injectEndpoints({
  endpoints: (build) => ({
    getPieces: build.query<IPiece[], void>({
      query: () => "/pieces",
      providesTags: ["Piece"],
    }),

    createPiece: build.mutation<IPiece, Partial<IPiece>>({
      query: (data) => ({
        url: "/pieces",
        method: "POST",
        body: data,
      }),
      invalidatesTags: invalidateTags,
    }),

    updatePiece: build.mutation<void, Partial<IPiece>>({
      query: (data) => ({
        url: "/pieces/" + data.id,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: invalidateTags,
    }),

    deletePiece: build.mutation<void, number>({
      query: (id) => ({
        url: "/pieces/" + id,
        method: "DELETE",
      }),
      invalidatesTags: invalidateTags,
    }),

    togglePieceStatus: build.mutation<void, StatusPayload>({
      query: (data) => ({
        url: "/pieces/status-change",
        method: "POST",
        body: { ids: data.ids, status: data.status },
      }),
      invalidatesTags: invalidateTags,
    }),
  }),
});

export const {
  useGetPiecesQuery,
  useCreatePieceMutation,
  useUpdatePieceMutation,
  useDeletePieceMutation,
  useTogglePieceStatusMutation,
} = pieceApi;
