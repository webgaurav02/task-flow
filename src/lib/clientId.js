export const CLIENT_ID =
  globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2);
