/** 거르는 데 필요한 것만 본다 */
interface Item {
  disabled?: boolean;
  hint?: unknown;
}

/** 우클릭 메뉴에 보일 항목. 숨기고 나면 구분선이 끝에 남거나 겹칠 수 있어 함께 거둔다 */
export function visibleItems<T extends Item>(
  items: readonly (T | "separator")[],
  { showDisabled, showHint }: { showDisabled: boolean; showHint: boolean },
): (T | "separator")[] {
  const kept = items.filter((i) => i === "separator" || showDisabled || !i.disabled);
  return kept
    .filter((i, at) => i !== "separator" || (kept.slice(0, at).some((j) => j !== "separator") && at + 1 < kept.length && kept[at + 1] !== "separator"))
    .map((i) => (i === "separator" || showHint ? i : { ...i, hint: undefined }));
}
