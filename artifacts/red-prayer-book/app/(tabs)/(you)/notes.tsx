import { useCallback, useEffect, useState } from "react";
import { Text, View } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { CapsuleButton, CircleButton } from "@/components/ui/capsule";
import { Card, EmptyCard, Eyebrow } from "@/components/ui/cards";
import { Icon } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { SearchField } from "@/components/ui/SearchField";
import { UndoToast } from "@/components/ui/UndoToast";
import { ScreenScroll, ScreenTitle, TopBar, VellumScreen, useDockInset, useRoomForFixedHeader } from "@/components/ui/VellumScreen";
import { usePalette } from "@/hooks/usePalette";
import { useToday } from "@/hooks/useToday";
import { announce } from "@/lib/announce";
import { newItemId } from "@/lib/device-list";
import { goBackOr, placeFrom } from "@/lib/navigation";
import { forgetDeletedNote, loadNotes, restoreDeletedNote, useDeletedNote, useNotes, type Note } from "@/lib/notes";
import { dayLabel } from "@/lib/when";
import { rounded } from "@/theme/spacing";
import { face } from "@/theme/typography";

const openNote = (id: string) => router.push(`/notes/${id}` as never);

export default function NotesScreen() {
  const C = usePalette();
  const params = useLocalSearchParams<{ from?: string }>();
  const back = placeFrom(params.from, "you");
  const bottom = useDockInset();
  const fixedHeader = useRoomForFixedHeader();
  const { read, items, unsaved } = useNotes();
  const deleted = useDeletedNote();
  const [query, setQuery] = useState<string | null>(null);
  const [footerHeight, setFooterHeight] = useState(52);

  useEffect(() => {
    void loadNotes();
  }, []);
  useFocusEffect(useCallback(() => forgetDeletedNote, []));

  const words = query?.trim().toLowerCase() ?? "";
  const shown = words ? items.filter((note) => `${note.title}\n${note.body}`.toLowerCase().includes(words)) : items;

  const header = (
    <View style={{ gap: 10 }}>
      <ScreenTitle
        eyebrow="Private notes"
        title="Things on my mind"
        subtitle="Jot down what is on your mind, to bring with you when you go to Confession and speak with your priest."
      />
      <Card style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 9, paddingLeft: 9, paddingRight: 13 }}>
        <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: C.paper, alignItems: "center", justifyContent: "center" }}>
          <Icon name={unsaved ? "alert" : "lock"} color={C.rubric} />
        </View>
        <View style={{ flex: 1, gap: 1 }}>
          <Text style={face("semibold", 16, C.ink)}>{unsaved ? "Your last change is not saved" : "Kept only on this device"}</Text>
          <Text style={face("italic", 14, C.ink2)}>
            {unsaved ? "There may be no room left on this device." : "These notes are not synced to an account."}
          </Text>
        </View>
      </Card>
    </View>
  );

  return (
    <VellumScreen bottom={bottom} gap={10}>
      <TopBar back={back.label} onBack={() => goBackOr(back.href)}>
        {query === null ? <CircleButton icon="search" label="Search your notes" fill={C.paper2} onPress={() => setQuery("")} /> : null}
      </TopBar>
      {query === null ? (
        fixedHeader ? (
          header
        ) : null
      ) : (
        <SearchField value={query} onChange={setQuery} label="Search your notes" onClose={() => setQuery(null)} autoFocus />
      )}
      <ScreenScroll keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 10, paddingBottom: 4 }}>
        {query === null && !fixedHeader ? header : null}
        {read === "failed" ? (
          <EmptyCard
            icon="alert"
            title="Your notes could not be read"
            body="Nothing was changed. Try again to read what is stored on this device."
            action={{ label: "Try again", icon: "refresh", onPress: () => void loadNotes() }}
          />
        ) : read === "ready" && items.length === 0 ? (
          <EmptyCard icon="note" title="No notes yet" body="Write down what is on your mind. Your notes stay on this device." />
        ) : items.length > 0 ? (
          <>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <Eyebrow>Your notes</Eyebrow>
              <Text style={face("italic", 13, C.ink2)}>Newest first</Text>
            </View>
            {shown.map((note) => (
              <NoteCard key={note.id} note={note} />
            ))}
            {shown.length === 0 ? <Text style={face("italic", 16, C.ink2)}>No note has those words.</Text> : null}
          </>
        ) : null}
      </ScreenScroll>
      <View onLayout={(event) => setFooterHeight(event.nativeEvent.layout.height)}>
        <CapsuleButton
          label="New note"
          icon="plus"
          tone={read === "failed" ? "quiet" : "filled"}
          disabled={read === "failed"}
          onPress={() => openNote(newItemId())}
        />
      </View>
      <UndoToast
        message={deleted.note ? "Note deleted" : null}
        token={deleted.at}
        onUndo={() => {
          restoreDeletedNote();
          announce("Note restored");
        }}
        onExpire={forgetDeletedNote}
        bottom={footerHeight + 8}
      />
    </VellumScreen>
  );
}

/** A note without a title is listed by its first line. */
function headingAndPreview(note: Note): { heading: string; preview: string } {
  const lines = note.body.split("\n").map((line) => line.trim()).filter(Boolean);
  const title = note.title.trim();
  if (title) return { heading: title, preview: lines.join(" ") };
  return { heading: lines[0] ?? "Untitled note", preview: lines.slice(1).join(" ") };
}

function NoteCard({ note }: { note: Note }) {
  const C = usePalette();
  const when = dayLabel(note.updatedAt, useToday());
  const { heading, preview } = headingAndPreview(note);
  return (
    <PressableScale
      onPress={() => openNote(note.id)}
      accessibilityLabel={[heading, when, preview.slice(0, 120)].filter(Boolean).join(". ")}
      accessibilityHint="Opens this note"
      style={{
        gap: 4,
        paddingVertical: 11,
        paddingHorizontal: 15,
        borderRadius: rounded.card,
        borderWidth: 1,
        borderColor: C.rule,
        backgroundColor: C.paper2,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Text numberOfLines={2} style={[face("semibold", 18, C.ink, 1.2), { flex: 1 }]}>
          {heading}
        </Text>
        <Text style={face("italic", 13, C.ink2)}>{when}</Text>
      </View>
      {preview ? (
        <Text numberOfLines={2} style={face("regular", 15, C.ink2)}>
          {preview}
        </Text>
      ) : null}
    </PressableScale>
  );
}
