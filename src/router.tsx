import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // Bound every query's worst case: without retry limits a stalled backend
  // request (plus React Query's default 3 retries with backoff) can leave
  // pages on loading skeletons for minutes. Query functions for the public
  // catalogue additionally race a hard timeout (see lib/queries/timeout.ts).
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: 1, retryDelay: 800 },
    },
  });

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  });

  return router;
};
