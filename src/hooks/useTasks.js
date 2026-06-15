"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import api from "@/lib/api";

function buildParams(filters = {}) {
  const params = { page: filters.page || 1, limit: filters.limit || 8 };
  if (filters.view && filters.view !== "all") params.view = filters.view;
  if (filters.status && filters.status !== "all") params.status = filters.status;
  if (filters.projectId) params.projectId = filters.projectId;
  if (filters.search) params.search = filters.search;
  if (filters.sort) params.sort = filters.sort;
  if (filters.order) params.order = filters.order;
  return params;
}

export function useTasks(filters) {
  return useQuery({
    queryKey: ["tasks", filters],
    queryFn: () => api.get("/tasks", { params: buildParams(filters) }).then((r) => r.data),
    placeholderData: keepPreviousData,
  });
}

export function useTaskStats(view, projectId) {
  return useQuery({
    queryKey: ["stats", view, projectId],
    queryFn: () =>
      api
        .get("/tasks/stats", { params: { view, ...(projectId ? { projectId } : {}) } })
        .then((r) => r.data.tabs),
    placeholderData: keepPreviousData,
  });
}

export function useSidebarStats() {
  return useQuery({
    queryKey: ["sidebar-stats"],
    queryFn: () => api.get("/tasks/stats").then((r) => r.data.sidebar),
    staleTime: 60_000,
  });
}

export function useAttachments(taskId, enabled) {
  return useQuery({
    queryKey: ["attachments", taskId],
    queryFn: () => api.get(`/tasks/${taskId}/attachments`).then((r) => r.data.data),
    enabled,
  });
}

export function useUploadAttachment(taskId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file) => {
      const form = new FormData();
      form.append("file", file);
      return api.post(`/tasks/${taskId}/attachments`, form).then((r) => r.data.data);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["attachments", taskId] }),
  });
}

export function useDeleteAttachment(taskId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (attachmentId) => api.delete(`/tasks/${taskId}/attachments/${attachmentId}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["attachments", taskId] }),
  });
}

export function useProjects() {
  return useQuery({
    queryKey: ["projects"],
    queryFn: () => api.get("/projects").then((r) => r.data.data),
    staleTime: Infinity,
  });
}

export function useAssignableUsers() {
  return useQuery({
    queryKey: ["assignable-users"],
    queryFn: () => api.get("/users").then((r) => r.data.data),
    staleTime: 60_000,
  });
}

export function useAdminTasks(filters, enabled = true) {
  return useQuery({
    queryKey: ["admin-tasks", filters],
    queryFn: () =>
      api.get("/admin/tasks", { params: buildParams(filters) }).then((r) => r.data),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useTaskActivity(id, enabled) {
  return useQuery({
    queryKey: ["activity", id],
    queryFn: () => api.get(`/tasks/${id}/activity`).then((r) => r.data.data),
    enabled,
  });
}

function invalidateLists(queryClient) {
  queryClient.invalidateQueries({ queryKey: ["tasks"] });
  queryClient.invalidateQueries({ queryKey: ["stats"] });
  queryClient.invalidateQueries({ queryKey: ["sidebar-stats"] });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => api.post("/tasks", payload).then((r) => r.data.data),
    onSuccess: () => invalidateLists(queryClient),
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => api.patch(`/tasks/${id}`, data).then((r) => r.data.data),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ["tasks"] });
      const previous = queryClient.getQueriesData({ queryKey: ["tasks"] });
      queryClient.setQueriesData({ queryKey: ["tasks"] }, (old) => {
        if (!old?.data) return old;
        return { ...old, data: old.data.map((t) => (t.id === id ? { ...t, ...data } : t)) };
      });
      return { previous };
    },
    onError: (_error, _variables, context) => {
      context?.previous?.forEach(([key, value]) => queryClient.setQueryData(key, value));
    },
    onSettled: (_data, _error, variables) => {
      invalidateLists(queryClient);
      queryClient.invalidateQueries({ queryKey: ["activity", variables.id] });
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.delete(`/tasks/${id}`),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["tasks"] });
      const previous = queryClient.getQueriesData({ queryKey: ["tasks"] });
      queryClient.setQueriesData({ queryKey: ["tasks"] }, (old) => {
        if (!old?.data) return old;
        return {
          ...old,
          data: old.data.filter((t) => t.id !== id),
          pagination: old.pagination
            ? { ...old.pagination, total: Math.max(0, old.pagination.total - 1) }
            : old.pagination,
        };
      });
      return { previous };
    },
    onError: (_error, _variables, context) => {
      context?.previous?.forEach(([key, value]) => queryClient.setQueryData(key, value));
    },
    onSettled: () => invalidateLists(queryClient),
  });
}
