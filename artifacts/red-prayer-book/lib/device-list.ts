import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppState } from "react-native";
import { create } from "zustand";

const WRITE_DELAY_MS = 300;

type DeviceListState<T> = {
  read: "pending" | "ready" | "failed";
  items: T[];
  /** True while the newest change could not be stored. */
  unsaved: boolean;
};

/**
 * A list kept only on this device. Nothing is written until the stored list has been read,
 * so a failed read can never replace what is already there.
 */
export function createDeviceList<T>(key: string, isItem: (value: unknown) => value is T) {
  const useList = create<DeviceListState<T>>(() => ({ read: "pending", items: [], unsaved: false }));
  let reading: Promise<void> | null = null;
  let writing: Promise<void> = Promise.resolve();
  let timer: ReturnType<typeof setTimeout> | null = null;

  async function readStored(): Promise<void> {
    try {
      const raw = await AsyncStorage.getItem(key);
      const stored: unknown = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(stored)) throw new Error("unreadable");
      useList.setState({ read: "ready", items: stored.filter(isItem) });
    } catch {
      useList.setState({ read: "failed" });
    }
  }

  function load(): Promise<void> {
    if (useList.getState().read === "ready") return Promise.resolve();
    reading ??= readStored().finally(() => {
      reading = null;
    });
    return reading;
  }

  /** Stores the list now, without waiting for the pause that groups quick edits together. */
  function flush(): Promise<void> {
    if (!timer) return writing;
    clearTimeout(timer);
    timer = null;
    writing = writing.then(async () => {
      try {
        await AsyncStorage.setItem(key, JSON.stringify(useList.getState().items));
        useList.setState({ unsaved: false });
      } catch {
        useList.setState({ unsaved: true });
      }
    });
    return writing;
  }

  /** Changes the list at once and stores it shortly after. Does nothing if the list was never read. */
  async function change(edit: (items: T[]) => T[]): Promise<void> {
    if (useList.getState().read !== "ready") await load();
    if (useList.getState().read !== "ready") return;
    useList.setState({ items: edit(useList.getState().items) });
    if (timer) clearTimeout(timer);
    timer = setTimeout(flush, WRITE_DELAY_MS);
  }

  AppState.addEventListener("change", (state) => {
    if (state !== "active") void flush();
  });

  return { useList, load, change, flush };
}

export function newItemId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
