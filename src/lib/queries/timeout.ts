/**
 * Fail-fast guard for data queries.
 *
 * The public catalogue queries (products, assets, business systems,
 * subscription plans) previously had no timeout: if the request to the
 * backend never settled (network hang, stalled auth-token acquisition,
 * unreachable project), React Query stayed in `isLoading` forever and the
 * pages rendered loading skeletons indefinitely. Racing every query
 * function against a timeout guarantees the query settles — as data, or
 * as an error the page can show with a retry button.
 */
export const QUERY_TIMEOUT_MS = 10_000;

export function withTimeout<T>(
  promise: PromiseLike<T>,
  ms: number = QUERY_TIMEOUT_MS,
  label = "Data request",
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`${label} timed out after ${Math.round(ms / 1000)}s`)),
      ms,
    );
  });
  return Promise.race([Promise.resolve(promise), timeout]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}
