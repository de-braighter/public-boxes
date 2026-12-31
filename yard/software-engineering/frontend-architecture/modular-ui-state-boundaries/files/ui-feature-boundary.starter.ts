export type AsyncResourceState<TRecord> =
  | { readonly status: "idle" }
  | { readonly status: "loading"; readonly query: string }
  | { readonly status: "loaded"; readonly query: string; readonly records: readonly TRecord[] }
  | { readonly status: "failed"; readonly query: string; readonly errorMessage: string };

export type ResourceLifecycleEvent<TRecord> =
  | { readonly type: "LOAD_REQUESTED"; readonly query: string }
  | { readonly type: "LOAD_SUCCEEDED"; readonly query: string; readonly records: readonly TRecord[] }
  | { readonly type: "LOAD_FAILED"; readonly query: string; readonly errorMessage: string }
  | { readonly type: "RESET" };

export function transitionResourceState<TRecord>(
  currentState: AsyncResourceState<TRecord>,
  lifecycleEvent: ResourceLifecycleEvent<TRecord>,
): AsyncResourceState<TRecord> {
  switch (lifecycleEvent.type) {
    case "LOAD_REQUESTED":
      return { status: "loading", query: lifecycleEvent.query };
    case "LOAD_SUCCEEDED":
      if (currentState.status === "loading" && currentState.query !== lifecycleEvent.query) {
        return currentState;
      }
      return {
        status: "loaded",
        query: lifecycleEvent.query,
        records: lifecycleEvent.records,
      };
    case "LOAD_FAILED":
      return {
        status: "failed",
        query: lifecycleEvent.query,
        errorMessage: lifecycleEvent.errorMessage,
      };
    case "RESET":
      return { status: "idle" };
  }
}

export function selectVisibleRecords<TRecord>(
  currentState: AsyncResourceState<TRecord>,
  predicate: (record: TRecord) => boolean,
): readonly TRecord[] {
  if (currentState.status !== "loaded") {
    return [];
  }
  return currentState.records.filter(predicate);
}
