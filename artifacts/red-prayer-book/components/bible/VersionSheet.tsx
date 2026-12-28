import { useState } from "react";
import { Text, View } from "react-native";
import { CapsuleButton, Pill } from "@/components/ui/capsule";
import { Card, CardRule, EmptyCard } from "@/components/ui/cards";
import { ChoiceRow } from "@/components/ui/ChoiceRow";
import { Sheet } from "@/components/ui/Sheet";
import { usePalette } from "@/hooks/usePalette";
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
      style={{ maxWidth: 120 }}
    />
  );
}

/** Chooses the Bible version. */
export function VersionSheet({
  open,
  onClose,
  missing = false,
}: {
  open: boolean;
  onClose: () => void;
  /** The open chapter is not in the current version. */
  missing?: boolean;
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
      {BIBLE_VERSIONS.length === 0 ? (
        <EmptyCard icon="book" title="No translations are listed yet" body="[The open source Bibles will be added here.]" />
      ) : (
        <>
          {missing ? <Text style={face("medium", 16, C.ink)}>This chapter is not in the {current.name}.</Text> : null}
          <Text style={face("italic", 14, C.ink2)}>
            Rows in brackets are placeholders. The open source Bibles will be added here.
          </Text>
          <Card style={{ backgroundColor: C.paper, paddingVertical: 1, paddingHorizontal: 13 }}>
            <View accessibilityRole="radiogroup" accessibilityLabel="Bible version">
              {BIBLE_VERSIONS.map((version, index) => (
                <View key={version.id}>
                  {index > 0 ? <CardRule /> : null}
                  <ChoiceRow
                    badge={version.code}
                    title={version.name}
                    detail={version.license}
                    accessibilityLabel={version.ready ? undefined : `${version.name}, placeholder, no text yet`}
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
