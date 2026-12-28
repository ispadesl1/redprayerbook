import { TextInput, View } from "react-native";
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
  return (
    <View
      style={{
        minHeight: 48,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingLeft: 14,
        paddingRight: 1,
        borderRadius: rounded.capsule,
        borderWidth: 1,
        borderColor: C.rule2,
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
        style={[face("regular", 17, C.ink), { flex: 1, minHeight: hitTarget, paddingVertical: 8 }]}
      />
      {onClose || value ? (
        <CircleButton icon="close" label={onClose ? "Close search" : "Clear search"} iconSize={16} onPress={onClose ?? (() => onChange(""))} />
      ) : null}
    </View>
  );
}
