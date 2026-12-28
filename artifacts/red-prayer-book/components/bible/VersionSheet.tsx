import { Platform, Text, View, useWindowDimensions } from "react-native";
import { CapsuleButton, Pill } from "@/components/ui/capsule";
import { Card, CardRule } from "@/components/ui/cards";
import { ChoiceRow } from "@/components/ui/ChoiceRow";
import { Sheet } from "@/components/ui/Sheet";
import { usePalette } from "@/hooks/usePalette";
import { announce } from "@/lib/announce";
import { formatReference, getBookById } from "@/lib/bible-structure";
import { bookIn, elsewhereIn } from "@/lib/bible-text";
import { BIBLE_VERSIONS, getBibleVersion, type BibleVersion } from "@/lib/bible-versions";
import { usePrefs } from "@/lib/prefs";
import { face } from "@/theme/typography";

export function useBibleVersion(): BibleVersion {
  return getBibleVersion(usePrefs((state) => state.bibleVersion));
}

export function VersionPill({ onPress }: { onPress: () => void }) {
  const version = useBibleVersion();
  return (
    <Pill
      label={version.code}
      tone="soft"
      iconAfter="down"
      inset={[14, 12]}
      accessibilityLabel={`Bible version, ${version.name}`}
      onPress={onPress}
    />
  );
}

type Place = { bookId: string; chapter: number };

/** How a Bible that does not list the open chapter differs: for its row, and in full. Null when it has the chapter. */
function gapIn(version: BibleVersion, { bookId, chapter }: Place): { short: string; full: string } | null {
  const book = bookIn(version, bookId) ?? getBookById(bookId);
  if (!book || bookIn(version, bookId)?.chapters.includes(chapter)) return null;
  const reference = formatReference(book, chapter);
  const elsewhere = elsewhereIn(version, bookId, chapter);
  if (!elsewhere) return { short: `without ${reference}`, full: `${reference} is not in this copy of the ${version.name}.` };
  const own = formatReference(elsewhere.book, elsewhere.chapter);
  return { short: `this text is in ${own}`, full: `The text of ${reference} is in ${own} in the ${version.name}.` };
}

const NOTE_SIZE = 15;
const NOTE_LINE = 20;
/** The credit stops growing here, to leave room for the list. Every chapter has it at its foot in full size. */
const CREDIT_TEXT_MAX = 1.6;

/** Chooses the Bible that the whole app reads from. */
export function VersionSheet({
  open,
  onClose,
  place,
  onChange,
}: {
  open: boolean;
  onClose: () => void;
  /** The chapter being read, when the sheet is opened over one. */
  place?: Place;
  /** Called just before another Bible is chosen. */
  onChange?: () => void;
}) {
  const C = usePalette();
  const current = useBibleVersion();
  const setVersion = usePrefs((state) => state.setBibleVersion);
  const { fontScale } = useWindowDimensions();
  const rows = BIBLE_VERSIONS.map((version) => ({ version, gap: place ? gapIn(version, place) : null }));
  const gap = rows.find((row) => row.version.id === current.id)?.gap;

  const choose = ({ version, gap: missing }: (typeof rows)[number]) => {
    if (version.id === current.id) return;
    onChange?.();
    setVersion(version.id);
    // An iPhone has no live regions.
    if (missing && Platform.OS === "ios") announce(missing.full);
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Bible version"
      footer={
        <View style={{ gap: 10 }}>
          {/* Room for two lines, so that the rows stay where they are when a choice brings up a longer text. */}
          <View style={{ justifyContent: "center", minHeight: 2 * NOTE_LINE * fontScale }}>
            <Text
              accessibilityLiveRegion="polite"
              maxFontSizeMultiplier={gap ? undefined : CREDIT_TEXT_MAX}
              style={[gap ? face("medium", NOTE_SIZE, C.ink, NOTE_LINE / NOTE_SIZE) : face("italic", 13, C.ink2), { textAlign: "center" }]}
            >
              {gap?.full ?? `${current.credit}.`}
            </Text>
          </View>
          <CapsuleButton label="Done" onPress={onClose} />
        </View>
      }
    >
      <Card style={{ backgroundColor: C.paper, paddingVertical: 1, paddingHorizontal: 13 }}>
        <View accessibilityRole="radiogroup" accessibilityLabel="Bible version">
          {rows.map((row, index) => (
            <View key={row.version.id}>
              {index > 0 ? <CardRule /> : null}
              <ChoiceRow
                badge={row.version.code}
                title={row.version.name}
                detail={[row.version.language, row.gap?.short].filter(Boolean).join(" · ")}
                selected={row.version.id === current.id}
                onPress={() => choose(row)}
              />
            </View>
          ))}
        </View>
      </Card>
      <Text style={face("italic", 14, C.ink2)}>
        Every Bible here except the King James Version is kept in the app and opens without a connection. Their Old Testament is the
        Septuagint, so some chapters and verses have other numbers.
      </Text>
    </Sheet>
  );
}
