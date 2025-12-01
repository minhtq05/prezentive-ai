import { useEditorStore } from "@/stores/editor-store";

export function useMulti<T, K extends keyof T>(
  useFunc: (selector: (state: T) => any) => any,
  ...items: K[]
): Pick<T, K> {
  return items.reduce(
    (carry, item) => ({
      ...carry,
      [item]: useFunc((state) => state[item]),
    }),
    {} as Pick<T, K>
  );
}

export const useEditorMulti = <
  K extends keyof ReturnType<typeof useEditorStore.getState>,
>(
  ...items: K[]
) =>
  useMulti<ReturnType<typeof useEditorStore.getState>, K>(
    useEditorStore,
    ...items
  );
