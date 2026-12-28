import { useEffect, useRef, useState } from "react";
import { Keyboard, Platform, Text, TextInput, View, useWindowDimensions } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { CapsuleButton, Pill } from "@/components/ui/capsule";
import { Card, CardRule, EmptyCard, NOT_SAVED } from "@/components/ui/cards";
import { Icon } from "@/components/ui/Icon";
import { ScreenScroll, TopBar, VellumScreen, useHomeInset } from "@/components/ui/VellumScreen";
import { useKeyboardHeight } from "@/hooks/useKeyboardHeight";
import { usePalette } from "@/hooks/usePalette";
import { useToday } from "@/hooks/useToday";
import { goBackOr } from "@/lib/navigation";
import { deleteNote, discardEmptyNote, flushNotes, loadNotes, useNotes, writeNote } from "@/lib/notes";
import { dayLabel } from "@/lib/when";
import { hitTarget } from "@/theme/spacing";
import { face, fonts } from "@/theme/typography";

const leave = () => goBackOr("/notes");

export default function NoteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const read = useNotes((state) => state.read);
  const bottom = useHomeInset();

  useEffect(() => {
    void loadNotes();
  }, []);

  if (read === "ready") return <NoteEditor key={id} id={id} />;
  return (
    <VellumScreen bottom={bottom} gap={12}>
      <TopBar back="Things on my mind" onBack={leave} />
      {read === "failed" ? (
        <EmptyCard
          icon="alert"
          title="Your notes could not be read"
          body="Nothing was changed. Try again to read what is stored on this device."
          action={{ label: "Try again", icon: "refresh", onPress: () => void loadNotes() }}
        />
      ) : null}
    </VellumScreen>
  );
}

/** Below this much room beside the keyboard, only what is being written stays in view. */
const ROOM_FOR_TITLE = 280;

function NoteEditor({ id }: { id: string }) {
  const C = usePalette();
  const home = useHomeInset();
  const keyboard = useKeyboardHeight();
  const { fontScale } = useWindowDimensions();
  const today = useToday();
  const note = useNotes((state) => state.items.find((item) => item.id === id));
  const savedAt = useNotes((state) => state.stored.find((item) => item.id === id)?.updatedAt);
  const unsaved = useNotes((state) => state.unsaved);
  const [isNew] = useState(note === undefined);
  const [title, setTitle] = useState(note?.title ?? "");
  const [body, setBody] = useState(note?.body ?? "");
  const [writing, setWriting] = useState(false);
  const [room, setRoom] = useState(0);
  const bodyRef = useRef<TextInput>(null);
  const bodyOnly = keyboard > 0 && writing && room < ROOM_FOR_TITLE * fontScale;

  useEffect(
    () => () => {
      discardEmptyNote(id);
      void flushNotes();
    },
    [id],
  );

  const field = { cursorColor: C.rubric, selectionColor: C.rubric } as const;
  const unboxed = Platform.OS === "web" ? ({ outlineStyle: "none", caretColor: C.rubric } as object) : null;

  return (
    <VellumScreen bottom={keyboard > 0 ? Math.max(home, keyboard + 12) : home} gap={12}>
      <TopBar back="Things on my mind" onBack={leave}>
        <Pill
          label="Done"
          tone="filled"
          accessibilityHint={keyboard > 0 ? "Closes the keyboard" : undefined}
          onPress={() => (keyboard > 0 ? Keyboard.dismiss() : leave())}
        />
      </TopBar>
      <ScreenScroll
        bounces={false}
        keyboardShouldPersistTaps="handled"
        onLayout={(event) => setRoom(event.nativeEvent.layout.height)}
        contentContainerStyle={{ flexGrow: 1, gap: 12 }}
      >
        {bodyOnly ? null : (
          <>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Icon name={unsaved ? "alert" : "lock"} size={14} color={unsaved ? C.rubric : C.ink2} stroke={1.6} />
              <Text style={[face("italic", 14, unsaved ? C.rubric : C.ink2), { flexShrink: 1 }]}>
                {unsaved
                  ? NOT_SAVED
                  : savedAt
                    ? `Saved on this device · ${dayLabel(savedAt, today)}`
                    : "Kept only on this device"}
              </Text>
            </View>
            <TextInput
              value={title}
              onChangeText={(next) => {
                setTitle(next);
                writeNote(id, { title: next });
              }}
              placeholder="Note title"
              placeholderTextColor={C.ink2}
              accessibilityLabel="Note title"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => bodyRef.current?.focus()}
              style={[{ minHeight: hitTarget, paddingVertical: 0, fontFamily: fonts.medium, fontSize: 28, color: C.ink }, unboxed]}
              {...field}
            />
            <CardRule />
          </>
        )}
        <Card style={{ flex: 1, minHeight: 160, overflow: "hidden" }}>
          {body ? null : (
            <View pointerEvents="none" aria-hidden style={{ position: "absolute", top: 15, left: 17, right: 17, gap: 12 }}>
              <Text style={face("italic", 19, C.ink2, 1.45)}>What is on your mind?</Text>
              <Text style={face("regular", 16, C.ink2, 1.4)}>Your own words go here. Nothing is suggested or scored.</Text>
            </View>
          )}
          <TextInput
            ref={bodyRef}
            value={body}
            onChangeText={(next) => {
              setBody(next);
              writeNote(id, { body: next });
            }}
            multiline
            autoFocus={isNew}
            onFocus={() => setWriting(true)}
            onBlur={() => setWriting(false)}
            textAlignVertical="top"
            accessibilityLabel="What is on your mind?"
            accessibilityHint="Your own words go here. Nothing is suggested or scored."
            style={[face("regular", 19, C.ink, 1.45), { flex: 1, paddingTop: 15, paddingBottom: 15, paddingHorizontal: 17 }, unboxed]}
            {...field}
          />
        </Card>
        {keyboard > 0 ? null : (
          <>
            <Text style={face("italic", 15, C.ink2, 1.35)}>
              When you go to Confession, bring this note and speak with your priest.
            </Text>
            <CapsuleButton
              label="Delete note"
              icon="trash"
              tone="warning"
              height={48}
              size={17}
              onPress={() => {
                deleteNote(id);
                leave();
              }}
            />
          </>
        )}
      </ScreenScroll>
    </VellumScreen>
  );
}
