import { Image, View } from "react-native";
import { Icon } from "@/components/ui/Icon";
import { usePalette } from "@/hooks/usePalette";
import { saintIconForDay } from "@/lib/saint-icons";
import { usePrefs } from "@/lib/prefs";

/**
 * A round portrait in a thin gold ring, with an oxblood hairline inside the ring.
 * Great feasts add the gold frame: a wider oxblood band, a gold edge at night, and a small diamond.
 * A commemoration without its own portrait gets the same ring and a cross.
 */
export function SaintMark({ name, also = "", size, greatFeast = false }: { name: string; also?: string; size: number; greatFeast?: boolean }) {
  const C = usePalette();
  const night = usePrefs((state) => state.appearance) === "night";
  const icon = saintIconForDay(name, also);
  const gap = greatFeast ? 6 : size > 100 ? 5 : 3;
  const band = greatFeast ? 3 : 1;
  return (
    <View style={{ paddingTop: greatFeast ? 10 : 0, width: size, alignItems: "center" }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          padding: gap,
          borderWidth: 1.5,
          borderColor: C.ornamentGold,
          backgroundColor: C.paper,
        }}
      >
        <View
          style={{
            flex: 1,
            borderRadius: size,
            padding: night && greatFeast ? 1 : 0,
            backgroundColor: night && greatFeast ? C.ornamentGold : "transparent",
          }}
        >
          <View
            style={{
              flex: 1,
              borderRadius: size,
              overflow: "hidden",
              borderWidth: band,
              borderColor: C.oxblood,
              backgroundColor: C.paper2,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {icon ? (
              <Image
                source={icon.source}
                accessibilityLabel={icon.label}
                resizeMode="cover"
                style={{
                  width: "100%",
                  height: "100%",
                  transform: [{ scale: icon.scale }],
                  transformOrigin: icon.origin,
                }}
              />
            ) : (
              <Icon name="cross" size={Math.round(size * 0.42)} color={C.ink2} stroke={1.6} />
            )}
            {night && icon ? (
              <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.1)" }} />
            ) : null}
          </View>
        </View>
        {greatFeast ? (
          <View
            pointerEvents="none"
            accessibilityElementsHidden
            style={{
              position: "absolute",
              top: -8,
              width: 16,
              height: 16,
              backgroundColor: C.paper,
              alignItems: "center",
              justifyContent: "center",
              transform: [{ rotate: "45deg" }, { scale: 0.8 }],
            }}
          >
            <View style={{ width: 12, height: 12, backgroundColor: C.ornamentGold, alignItems: "center", justifyContent: "center" }}>
              <View style={{ width: 8, height: 8, backgroundColor: C.oxblood }} />
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
}
