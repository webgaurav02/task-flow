"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CLIENT_ID } from "@/lib/clientId";

export function useRealtime() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const source = new EventSource(`/api/events?cid=${CLIENT_ID}`);

    source.onmessage = (event) => {
      let payload;
      try {
        payload = JSON.parse(event.data);
      } catch {
        return;
      }
      if (payload.type === "task") {
        queryClient.invalidateQueries({ queryKey: ["tasks"] });
        queryClient.invalidateQueries({ queryKey: ["stats"] });
        queryClient.invalidateQueries({ queryKey: ["sidebar-stats"] });
        queryClient.invalidateQueries({ queryKey: ["admin-tasks"] });
      } else if (payload.type === "attachment") {
        queryClient.invalidateQueries({ queryKey: ["attachments", payload.taskId] });
      }
    };

    source.onerror = () => {
      if (source.readyState === EventSource.CLOSED) source.close();
    };

    return () => source.close();
  }, [queryClient]);
}
