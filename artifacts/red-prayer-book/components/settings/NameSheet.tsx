import { useState } from "react";
import { Platform, Text, TextInput } from "react-native";
import { CapsuleButton } from "@/components/ui/capsule";
import { SavedNote } from "@/components/ui/cards";
import { Sheet } from "@/components/ui/Sheet";
import { usePalette } from "@/hooks/usePalette";
import { usePrefs } from "@/lib/prefs";
import { rounded } from "@/theme/spacing";
import { face } from "@/theme/typography";

/** The name shown on the You page. It has nothing to do with an account. */
export function NameSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const C = usePalette();
  return (
    <Sheet open={open} onClose={onClose} title="Your name" footer={<CapsuleButton label="Done" onPress={onClose} />}>
      <Text style={face("italic", 14, C.ink2)}>Shown on the You page. Leave it blank and the page says You.</Text>
      <NameField onDone={onClose} />
      <SavedNote>Your name saves as you type it, on this device only.</SavedNote>
    </Sheet>
  );
}

/** Keeps what is typed apart from what is saved, since the saved name has its outer spaces removed. */
function NameField({ onDone }: { onDone: () => void }) {
  const C = usePalette();
  const save = usePrefs((state) => state.setDisplayName);
  const [name, setName] = useState(() => usePrefs.getState().displayName);
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      value={name}
      onChangeText={(next) => {
        setName(next);
        save(next);
      }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onSubmitEditing={onDone}
      placeholder="Your name"
      placeholderTextColor={C.ink2}
      accessibilityLabel="Your name"
      autoComplete="name"
      returnKeyType="done"
      maxLength={60}
      cursorColor={C.rubric}
      selectionColor={C.rubric}
      style={[
        face("regular", 19, C.ink),
        {
          minHeight: 52,
          paddingVertical: 8,
          paddingHorizontal: 20,
          borderRadius: rounded.capsule,
          borderWidth: 1,
          borderColor: focused ? C.rubric : C.rule2,
          backgroundColor: C.paper,
        },
        Platform.OS === "web" ? ({ outlineStyle: "none", caretColor: C.rubric } as object) : null,
      ]}
    />
  );
}
