import { useCallback, useEffect, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Scripture } from "@/components/bible/Scripture";
import { Pill, Segmented } from "@/components/ui/capsule";
import { CardRule, EmptyCard, Eyebrow, NOT_SAVED, Notice } from "@/components/ui/cards";
import { Icon } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { UndoToast } from "@/components/ui/UndoToast";
import { SCREEN_SIDE, ScreenTitle, TopBar, VellumScreen, useDockInset, useRoomForFixedHeader } from "@/components/ui/VellumScreen";
import { usePalette } from "@/hooks/usePalette";
import { useToday } from "@/hooks/useToday";
import { announce } from "@/lib/announce";
import { DEFAULT_BIBLE_VERSION, getBibleVersion } from "@/lib/bible-versions";
import { clearHistory, flushHistory, loadHistory, restoreHistory, useHistory, type HistoryEntry } from "@/lib/history";
import { goBackOr } from "@/lib/navigation";
import { usePrefs } from "@/lib/prefs";
import { dayLabel, timeLabel } from "@/lib/when";
import { rounded } from "@/theme/spacing";
import { face } from "@/theme/typography";

type Filter = "all" | HistoryEntry["kind"];

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "verse", label: "Verses" },
  { value: "page", label: "Book pages" },
];

const openBible = () => router.dismissTo("/bible" as never);

const EMPTY: Record<Filter, { title: string; body: string; label: string; open: () => void }> = {
  all: { title: "No history yet", body: "The verses and book pages you open will appear here.", label: "Open the Bible", open: openBible },
  verse: { title: "No verses yet", body: "The verses you open will appear here.", label: "Open the Bible", open: openBible },
  page: {
    title: "No book pages yet",
    body: "The prayers and book pages you open will appear here.",
    label: "Open the prayers",
    open: () => router.navigate("/prayers" as never),
  },
};

type Row = { group: string } | { entry: HistoryEntry; when: string; first: boolean; last: boolean };

/** Today's entries and then the earlier ones, each group drawn as one card. */
function rowsOf(entries: HistoryEntry[], today: Date): Row[] {
  const dated = entries.map((entry) => ({ entry, day: dayLabel(entry.at, today) }));
  const groups = [
    { title: "Today", items: dated.filter((item) => item.day === "Today") },
    { title: "Earlier", items: dated.filter((item) => item.day !== "Today") },
  ];
  return groups
    .filter((group) => group.items.length > 0)
    .flatMap((group) => [
      { group: group.title },
      ...group.items.map(({ entry, day }, index) => ({
        entry,
        when: day === "Today" ? timeLabel(entry.at) : day,
        first: index === 0,
        last: index === group.items.length - 1,
      })),
    ]);
}

export default function HistoryScreen() {
  const C = usePalette();
  const bottom = useDockInset();
  const fixedHeader = useRoomForFixedHeader();
  const today = useToday();
  const { read, items, unsaved } = useHistory();
  const [filter, setFilter] = useState<Filter>("all");
  const [cleared, setCleared] = useState<{ items: HistoryEntry[]; at: number } | null>(null);

  useEffect(() => {
    void loadHistory();
  }, []);
  useFocusEffect(useCallback(() => () => setCleared(null), []));

  const shown = filter === "all" ? items : items.filter((item) => item.kind === filter);
  const empty = EMPTY[filter];

  const header = (
    <View style={{ gap: 8 }}>
      <ScreenTitle eyebrow="Holy Scripture" title="History" subtitle="The verses and book pages you have opened." />
      <Segmented options={FILTERS} value={filter} onChange={setFilter} label="What to show" />
      {unsaved ? <Notice action={{ label: "Try again", onPress: () => void flushHistory() }}>{NOT_SAVED}</Notice> : null}
    </View>
  );

  return (
    <VellumScreen bottom={bottom} gap={8}>
      <TopBar back="Bible" onBack={() => goBackOr("/bible")}>
        {items.length > 0 ? (
          <Pill
            label="Clear"
            accessibilityLabel="Clear history"
            onPress={() => {
              setCleared({ items: clearHistory(), at: Date.now() });
              announce("History cleared");
            }}
          />
        ) : null}
      </TopBar>
      {fixedHeader ? header : null}
      <FlatList
        data={rowsOf(shown, today)}
        keyExtractor={(row) => ("group" in row ? row.group : row.entry.id)}
        showsVerticalScrollIndicator={false}
        style={{ flex: 1, marginHorizontal: -SCREEN_SIDE }}
        contentContainerStyle={{ paddingHorizontal: SCREEN_SIDE, paddingBottom: 4 }}
        ListHeaderComponent={fixedHeader ? null : <View style={{ paddingBottom: 8 }}>{header}</View>}
        ListEmptyComponent={
          read === "failed" ? (
            <EmptyCard
              icon="alert"
              title="Your history could not be read"
              body="Nothing was changed. Try again to read what is stored on this device."
              action={{ label: "Try again", icon: "refresh", onPress: () => void loadHistory() }}
            />
          ) : read === "ready" ? (
            <EmptyCard
              icon="history"
              title={empty.title}
              body={empty.body}
              action={{ label: empty.label, icon: filter === "page" ? "cross" : "book", onPress: empty.open }}
            />
          ) : null
        }
        renderItem={({ item, index }) =>
          "group" in item ? (
            <Eyebrow style={{ paddingTop: index === 0 ? 0 : 10, paddingBottom: 8 }}>{item.group}</Eyebrow>
          ) : (
            <EntryRow {...item} />
          )
        }
      />
      {shown.length > 0 ? (
        <Text style={[face("italic", 13, C.ink2), { textAlign: "center" }]}>History is kept on this device.</Text>
      ) : null}
      <UndoToast
        message={cleared ? "History cleared" : null}
        token={cleared?.at ?? 0}
        onUndo={() => {
          if (cleared) restoreHistory(cleared.items);
          setCleared(null);
          announce("History restored");
        }}
        onExpire={() => setCleared(null)}
        bottom={0}
      />
    </VellumScreen>
  );
}

function EntryRow({ entry, when, first, last }: { entry: HistoryEntry; when: string; first: boolean; last: boolean }) {
  const C = usePalette();
  const setVersion = usePrefs((state) => state.setBibleVersion);
  const version = getBibleVersion(entry.version ?? DEFAULT_BIBLE_VERSION);
  const top = first ? rounded.card : 0;
  const base = last ? rounded.card : 0;
  const open = () => {
    // The numbers of a verse are those of the Bible it was read in.
    if (entry.href.startsWith("/bible/")) setVersion(version.id);
    router.push(entry.href as never);
  };
  return (
    <View
      style={{
        paddingLeft: 11,
        paddingRight: 13,
        paddingTop: first ? 1 : 0,
        paddingBottom: last ? 1 : 0,
        borderColor: C.rule,
        borderLeftWidth: 1,
        borderRightWidth: 1,
        borderTopWidth: first ? 1 : 0,
        borderBottomWidth: last ? 1 : 0,
        borderTopLeftRadius: top,
        borderTopRightRadius: top,
        borderBottomLeftRadius: base,
        borderBottomRightRadius: base,
        backgroundColor: C.paper2,
      }}
    >
      {first ? null : <CardRule />}
      <PressableScale
        onPress={open}
        accessibilityLabel={`${entry.title}. ${entry.detail}. ${when}`}
        style={{ minHeight: 60, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 }}
      >
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.paper, alignItems: "center", justifyContent: "center" }}>
          <Icon name={entry.kind === "verse" ? "book" : "page"} color={C.rubric} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={face("medium", 17, C.ink, 1.15)}>{entry.title}</Text>
          {entry.detail.startsWith("“") ? (
            <Scripture version={version} size={14} color={C.ink2} leading={1.25} italic>
              {entry.detail}
            </Scripture>
          ) : entry.detail ? (
            <Text style={face("italic", 14, C.ink2, 1.25)}>{entry.detail}</Text>
          ) : null}
        </View>
        <Text style={[face("regular", 13, C.ink2), { maxWidth: 84, textAlign: "right" }]}>{when}</Text>
      </PressableScale>
    </View>
  );
}
