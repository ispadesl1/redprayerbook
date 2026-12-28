import { useRef, useState } from "react";
import { Clipboard, Platform, Share } from "react-native";
import { Scripture } from "@/components/bible/Scripture";
import { CapsuleButton } from "@/components/ui/capsule";
import { Card, NOT_SAVED, Notice } from "@/components/ui/cards";
import { Sheet } from "@/components/ui/Sheet";
import { usePalette } from "@/hooks/usePalette";
import { announce } from "@/lib/announce";
import type { BibleVersion } from "@/lib/bible-versions";

const canShare = Platform.OS !== "web" || (typeof navigator !== "undefined" && "share" in navigator);

/** Answers whether the text reached the clipboard. A browser can refuse it. */
async function copyText(text: string): Promise<boolean> {
  // Browsers offer this one on https pages and localhost only.
  if (Platform.OS === "web" && navigator.clipboard) {
    return navigator.clipboard.writeText(text).then(
      () => true,
      () => false,
    );
  }
  // A phone answers nothing here, and a browser answers false when it could not copy.
  const done: unknown = Clipboard.setString(text);
  return done !== false;
}

/** What can be done with one verse. The caller keeps its text while the sheet leaves. */
export function VerseSheet({
  open,
  version,
  reference,
  text,
  highlighted,
  onHighlight,
  onClose,
}: {
  open: boolean;
  version: BibleVersion;
  reference: string;
  text: string;
  highlighted: boolean;
  /** Answers whether the change was stored. */
  onHighlight: () => Promise<boolean>;
  onClose: () => void;
}) {
  const C = usePalette();
  const [copied, setCopied] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const close = () => {
    setCopied(false);
    setProblem(null);
    onClose();
  };
  const storing = useRef(false);
  const highlight = async () => {
    // A second tap would undo the first before the sheet has left.
    if (storing.current) return;
    storing.current = true;
    const stored = await onHighlight();
    storing.current = false;
    if (stored) close();
    else setProblem(NOT_SAVED);
  };
  const copy = async () => {
    const done = await copyText(text);
    setCopied(done);
    setProblem(done ? null : "The verse could not be copied.");
    if (done) announce("Copied");
  };
  return (
    <Sheet open={open} onClose={close} title={reference}>
      <Card style={{ backgroundColor: C.paper, paddingVertical: 14, paddingHorizontal: 18 }}>
        <Scripture version={version} size={18} color={C.ink}>
          {text}
        </Scripture>
      </Card>
      <CapsuleButton
        label={highlighted ? "Remove highlight" : "Highlight"}
        height={48}
        size={17}
        onPress={() => void highlight()}
      />
      <CapsuleButton
        label={copied ? "Copied" : "Copy"}
        icon={copied ? "check" : undefined}
        tone="outlined"
        height={48}
        size={17}
        onPress={() => void copy()}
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
      {problem ? <Notice>{problem}</Notice> : null}
    </Sheet>
  );
}
