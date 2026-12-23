// real value lives in .env (gitignored), so the public repo never holds it — see .env.example
const apiBase = process.env.EXPO_PUBLIC_API_BASE;
if (!apiBase) throw new Error("EXPO_PUBLIC_API_BASE is not set: copy .env.example to .env and fill it in");

export const API_BASE = apiBase;
