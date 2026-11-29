export function sanitizeState(value) {
  return {
    welcomed: value?.welcomed === true,
    opened: [
      ...new Set(
        Array.isArray(value?.opened)
          ? value.opened.filter(
              (day) => Number.isInteger(day) && day >= 1 && day <= 24,
            )
          : [],
      ),
    ],
    redeemed: [
      ...new Set(
        Array.isArray(value?.redeemed)
          ? value.redeemed.filter((id) => /^0[1-6]$/.test(id))
          : [],
      ),
    ],
  };
}
export function readState(key, storage) {
  try {
    return {
      state: sanitizeState(JSON.parse(storage.getItem(key))),
      failed: false,
    };
  } catch {
    return { state: sanitizeState(null), failed: true };
  }
}
export function writeState(key, state, storage) {
  try {
    storage.setItem(key, JSON.stringify(sanitizeState(state)));
    return true;
  } catch {
    return false;
  }
}
