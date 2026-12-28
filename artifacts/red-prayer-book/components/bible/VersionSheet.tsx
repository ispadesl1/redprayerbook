import { useState } from "react";
import { Text, View } from "react-native";
import { CapsuleButton, Pill } from "@/components/ui/capsule";
import { Card, CardRule, EmptyCard } from "@/components/ui/cards";
import { Icon } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { Sheet } from "@/components/ui/Sheet";
import { onSpaceKey } from "@/components/ui/manuscript";
import { usePalette } from "@/hooks/usePalette";
import { BIBLE_VERSIONS, getBibleVersion, type BibleVersion } from "@/lib/bible-versions";
import { usePrefs } from "@/lib/prefs";
import { rounded } from "@/theme/spacing";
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
      style={{ maxWidth: 120 }}
    />
  );
}

/** Chooses the Bible version. Pass an empty list where no version has the text. */
export function VersionSheet({
  open,
  onClose,
  versions = BIBLE_VERSIONS,
}: {
  open: boolean;
  onClose: () => void;
  versions?: BibleVersion[];
}) {
  const C = usePalette();
  const current = useBibleVersion();
  const choose = usePrefs((state) => state.setBibleVersion);
  const [without, setWithout] = useState<string | null>(null);
  const close = () => {
    setWithout(null);
    onClose();
  };
  return (
    <Sheet open={open} onClose={close} title="Bible version" footer={<CapsuleButton label="Done" onPress={close} />}>
      {versions.length === 0 ? (
        <EmptyCard icon="book" title="No translations are listed yet" body="[The open source Bibles will be added here.]" />
      ) : (
        <>
          <Text style={face("italic", 14, C.ink2)}>
            Rows in brackets are placeholders. The open source Bibles will be added here.
          </Text>
          <Card style={{ backgroundColor: C.paper, paddingVertical: 1, paddingHorizontal: 13 }}>
            <View accessibilityRole="radiogroup" accessibilityLabel="Bible version">
              {versions.map((version, index) => (
                <View key={version.id}>
                  {index > 0 ? <CardRule /> : null}
                  <VersionRow
                    version={version}
                    selected={version.id === current.id}
                    onPress={() => {
                      if (version.ready) choose(version.id);
                      setWithout(version.ready ? null : version.name);
                    }}
                  />
                </View>
              ))}
            </View>
          </Card>
          <Text accessibilityLiveRegion="polite" style={[face("italic", 13, C.ink2), { textAlign: "center" }]}>
            {without ? `${without} has no text yet. The ${current.name} stays open.` : "[Translation credits will be shown here.]"}
          </Text>
        </>
      )}
    </Sheet>
  );
}

function VersionRow({ version, selected, onPress }: { version: BibleVersion; selected: boolean; onPress: () => void }) {
  const C = usePalette();
  return (
    <PressableScale
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, selected }}
      aria-checked={selected}
      accessibilityLabel={`${version.name}, ${version.ready ? version.license : "placeholder, no text yet"}`}
      onPress={onPress}
      {...({ onKeyDown: onSpaceKey(onPress) } as object)}
      style={{ minHeight: 58, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 9 }}
    >
      <View
        style={{
          minWidth: 58,
          minHeight: 32,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 6,
          borderRadius: rounded.note,
          backgroundColor: selected ? C.rubric : C.paper2,
        }}
      >
        <Text style={face("semibold", 12, selected ? C.onRubric : C.rubric)}>{version.code}</Text>
      </View>
      <View style={{ flex: 1, gap: 1 }}>
        <Text style={face("medium", 17, C.ink, 1.2)}>{version.name}</Text>
        <Text style={face("italic", 13, C.ink2)}>{version.license}</Text>
      </View>
      {selected ? <Icon name="check" size={20} color={C.rubric} stroke={2} /> : null}
    </PressableScale>
  );
}
