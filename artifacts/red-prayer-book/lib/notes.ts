import { create } from "zustand";
import { createDeviceList } from "@/lib/device-list";

export type Note = {
  id: string;
  title: string;
  body: string;
  createdAt: number;
  updatedAt: number;
};

function isNote(value: unknown): value is Note {
  const note = value as Note | null;
  return (
    !!note &&
    typeof note.id === "string" &&
    typeof note.title === "string" &&
    typeof note.body === "string" &&
    typeof note.updatedAt === "number"
  );
}

/**
 * The reader's private notes. They stay in this list on this device and are never passed
 * to the activity log, badges, the companion, or anything that leaves the phone.
 */
const notes = createDeviceList<Note>("rpb:notes", isNote);

export const useNotes = notes.useList;
export const loadNotes = notes.load;
export const flushNotes = notes.flush;

const newestFirst = (a: Note, b: Note) => b.updatedAt - a.updatedAt;

/** Saves an edit. A note is created by its first words. */
export function writeNote(id: string, edit: { title?: string; body?: string }): void {
  void notes.change((items) => {
    const now = Date.now();
    const current = items.find((note) => note.id === id);
    const next: Note = { title: "", body: "", createdAt: now, ...current, ...edit, id, updatedAt: now };
    return [next, ...items.filter((note) => note.id !== id)];
  });
}

/** Clears away a note that was left with nothing written in it. */
export function discardEmptyNote(id: string): void {
  const note = useNotes.getState().items.find((item) => item.id === id);
  if (note && !note.title.trim() && !note.body.trim()) {
    void notes.change((items) => items.filter((item) => item.id !== id));
  }
}

/** The last note deleted, held in memory only, so it can be brought back. */
export const useDeletedNote = create<{ note: Note | null; at: number }>(() => ({ note: null, at: 0 }));

export function deleteNote(id: string): void {
  const note = useNotes.getState().items.find((item) => item.id === id);
  if (!note) return;
  void notes.change((items) => items.filter((item) => item.id !== id));
  void notes.flush();
  useDeletedNote.setState({ note, at: Date.now() });
}

export function restoreDeletedNote(): void {
  const { note } = useDeletedNote.getState();
  if (!note) return;
  void notes.change((items) => [...items.filter((item) => item.id !== note.id), note].sort(newestFirst));
  void notes.flush();
  forgetDeletedNote();
}

export function forgetDeletedNote(): void {
  useDeletedNote.setState({ note: null });
}
