import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Collection,
  Expense,
  Feedback,
  Festival,
  FestivalSummary,
} from "../backend.d";
import { useActor } from "./useActor";

// ---- Festivals ----
export function useGetFestivals() {
  const { actor, isFetching } = useActor();
  return useQuery<Festival[]>({
    queryKey: ["festivals"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getFestivals();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateFestival() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      name: string;
      perFamilyAmount: number;
      startDate: string;
      endDate: string;
      organizers: string;
      incharge: string;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.createFestival(
        data.name,
        BigInt(Math.round(data.perFamilyAmount)),
        data.startDate,
        data.endDate,
        data.organizers,
        data.incharge,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["festivals"] });
      qc.invalidateQueries({ queryKey: ["summaries"] });
    },
  });
}

export function useDeleteFestival() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteFestival(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["festivals"] });
      qc.invalidateQueries({ queryKey: ["summaries"] });
    },
  });
}

// ---- Collections ----
export function useGetCollections() {
  const { actor, isFetching } = useActor();
  return useQuery<Collection[]>({
    queryKey: ["collections"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCollections();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCollectionsByFestival(festivalId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Collection[]>({
    queryKey: ["collections", festivalId?.toString()],
    queryFn: async () => {
      if (!actor || festivalId === null) return [];
      return actor.getCollectionsByFestival(festivalId);
    },
    enabled: !!actor && !isFetching && festivalId !== null,
  });
}

export function useCreateCollection() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      festivalId: bigint;
      familyName: string;
      mobileNumber: string;
      paidAmount: number;
      paymentType: string;
      collectorName: string;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.createCollection(
        data.festivalId,
        data.familyName,
        data.mobileNumber,
        BigInt(Math.round(data.paidAmount)),
        data.paymentType,
        data.collectorName,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["collections"] });
      qc.invalidateQueries({ queryKey: ["summaries"] });
    },
  });
}

export function useDeleteCollection() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteCollection(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["collections"] });
      qc.invalidateQueries({ queryKey: ["summaries"] });
    },
  });
}

// ---- Expenses ----
export function useGetExpenses() {
  const { actor, isFetching } = useActor();
  return useQuery<Expense[]>({
    queryKey: ["expenses"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getExpenses();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetExpensesByFestival(festivalId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Expense[]>({
    queryKey: ["expenses", festivalId?.toString()],
    queryFn: async () => {
      if (!actor || festivalId === null) return [];
      return actor.getExpensesByFestival(festivalId);
    },
    enabled: !!actor && !isFetching && festivalId !== null,
  });
}

export function useCreateExpense() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      festivalId: bigint;
      category: string;
      description: string;
      amount: number;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.createExpense(
        data.festivalId,
        data.category,
        data.description,
        BigInt(Math.round(data.amount)),
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["expenses"] });
      qc.invalidateQueries({ queryKey: ["summaries"] });
    },
  });
}

export function useDeleteExpense() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteExpense(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["expenses"] });
      qc.invalidateQueries({ queryKey: ["summaries"] });
    },
  });
}

// ---- Summaries ----
export function useGetAllSummaries() {
  const { actor, isFetching } = useActor();
  return useQuery<FestivalSummary[]>({
    queryKey: ["summaries"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllFestivalSummaries();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetFestivalSummary(festivalId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<FestivalSummary | null>({
    queryKey: ["summary", festivalId?.toString()],
    queryFn: async () => {
      if (!actor || festivalId === null) return null;
      return actor.getFestivalSummary(festivalId);
    },
    enabled: !!actor && !isFetching && festivalId !== null,
  });
}

// ---- Feedback ----
export function useGetFeedback() {
  const { actor, isFetching } = useActor();
  return useQuery<Feedback[]>({
    queryKey: ["feedback"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getFeedback();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSubmitFeedback() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { rating: number; comment: string }) => {
      if (!actor) throw new Error("No actor");
      return actor.submitFeedback(BigInt(data.rating), data.comment);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["feedback"] });
    },
  });
}

export function useDeleteFeedback() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteFeedback(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["feedback"] });
    },
  });
}
