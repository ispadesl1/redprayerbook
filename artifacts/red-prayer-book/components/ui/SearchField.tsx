import { useState } from "react";
import { Platform, TextInput, View } from "react-native";
import { CircleButton } from "@/components/ui/capsule";
import { Icon } from "@/components/ui/Icon";
import { usePalette } from "@/hooks/usePalette";
import { hitTarget, rounded } from "@/theme/spacing";
import { face } from "@/theme/typography";

export function SearchField({
  value,
  onChange,
  label,
  onClose,
  autoFocus,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  /** When given, the field can be closed. Otherwise its button only clears it. */
  onClose?: () => void;
  autoFocus?: boolean;
}) {
  const C = usePalette();
  const [focused, setFocused] = useState(false);
  const closes = Boolean(onClose || value);
  return (
    <View
      style={{
        minHeight: 48,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingLeft: 14,
        paddingRight: closes ? 1 : 14,
        borderRadius: rounded.capsule,
        borderWidth: 1,
        borderColor: focused ? C.rubric : C.rule2,
        backgroundColor: C.paper2,
      }}
    >
      <Icon name="search" color={C.ink2} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={label}
        placeholderTextColor={C.ink2}
        accessibilityLabel={label}
        autoCorrect={false}
        autoFocus={autoFocus}
        returnKeyType="search"
        cursorColor={C.rubric}
        selectionColor={C.rubric}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          face("regular", 17, C.ink),
          { flex: 1, minWidth: 0, minHeight: hitTarget, paddingVertical: 8 },
          Platform.OS === "web" ? ({ outlineStyle: "none", caretColor: C.rubric, textOverflow: "ellipsis" } as object) : null,
        ]}
      />
      {closes ? (
        <CircleButton icon="close" label={onClose ? "Close search" : "Clear search"} iconSize={16} onPress={onClose ?? (() => onChange(""))} />
      ) : null}
    </View>
  );
}
