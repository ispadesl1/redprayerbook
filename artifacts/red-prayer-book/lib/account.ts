import { create } from "zustand";

export type SignInMethod = "Apple" | "Google" | "email";

/**
 * Stands in for an account until sign-in is connected. It lasts while the app is open,
 * holds no name or address, and sends nothing.
 */
export const useAccountPreview = create<{ method: SignInMethod | null }>(() => ({ method: null }));
