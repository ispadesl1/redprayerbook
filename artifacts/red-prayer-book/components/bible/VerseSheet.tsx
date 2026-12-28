import { useState } from "react";
import { Clipboard, Platform, Share, Text } from "react-native";
import { CapsuleButton } from "@/components/ui/capsule";
import { Card } from "@/components/ui/cards";
import { Sheet } from "@/components/ui/Sheet";
import { useBibleVersion } from "@/components/bible/VersionSheet";
import { usePalette } from "@/hooks/usePalette";
import { announce } from "@/lib/announce";
import { face } from "@/theme/typography";

const canShare = Platform.OS !== "web" || (typeof navigator !== "undefined" && "share" in navigator);

/** What can be done with one verse. `verse` keeps its last value while the sheet leaves. */
export function VerseSheet({
  open,
  reference,
  text,
  highlighted,
  onHighlight,
  onClose,
}: {
  open: boolean;
  reference: string;
  text: string;
  highlighted: boolean;
  onHighlight: () => void;
  onClose: () => void;
}) {
  const C = usePalette();
  const version = useBibleVersion();
  const [copied, setCopied] = useState(false);
  const close = () => {
    setCopied(false);
    onClose();
  };
  return (
    <Sheet open={open} onClose={close} title={reference}>
      <Card style={{ backgroundColor: C.paper, paddingVertical: 14, paddingHorizontal: 18 }}>
        <Text style={face("regular", 18, C.ink, 1.4)}>{text}</Text>
      </Card>
      <CapsuleButton
        label={highlighted ? "Remove highlight" : "Highlight"}
        height={48}
        size={17}
        onPress={() => {
          onHighlight();
          close();
        }}
      />
      <CapsuleButton
        label={copied ? "Copied" : "Copy"}
        icon={copied ? "check" : undefined}
        tone="outlined"
        height={48}
        size={17}
        onPress={() => {
          Clipboard.setString(text);
          setCopied(true);
          announce("Copied");
        }}
      />
      {canShare ? (
        <CapsuleButton
          label="Share"
          tone="outlined"
          height={48}
          size={17}
          onPress={() => {
            Share.share({ message: `${reference} (${version.code})\n${text}` }).catch(() => {});
            close();
          }}
        />
      ) : null}
    </Sheet>
  );
}
