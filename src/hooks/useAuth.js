"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

async function fetchMe() {
  const { data } = await api.get("/auth/me");
  return data.user;
}

export function useUser() {
  return useQuery({
    queryKey: ["me"],
    queryFn: fetchMe,
    retry: false,
    staleTime: 5 * 60_000,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: (payload) => api.post("/auth/login", payload).then((r) => r.data.user),
    onSuccess: (user) => {
      queryClient.setQueryData(["me"], user);
      router.replace("/tasks");
    },
  });
}

export function useSignup() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: (payload) => api.post("/auth/signup", payload).then((r) => r.data.user),
    onSuccess: (user) => {
      queryClient.setQueryData(["me"], user);
      router.replace("/tasks");
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: () => api.post("/auth/logout"),
    onSuccess: () => {
      queryClient.clear();
      router.replace("/login");
    },
  });
}
