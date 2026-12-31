import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { Modal, ScrollView, Text, View, useWindowDimensions } from "react-native";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CapsuleButton, CircleButton } from "@/components/ui/capsule";
import { Icon, type IconName } from "@/components/ui/Icon";
import { useKeyboardHeight } from "@/hooks/useKeyboardHeight";
import { usePalette } from "@/hooks/usePalette";
import { usePresence } from "@/hooks/usePresence";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { EASE_OUT, motion } from "@/theme/motion";
import { hitTarget, rounded } from "@/theme/spacing";
import { face, headlineRuns } from "@/theme/typography";

const SHEET_MAX_WIDTH = 480;
const SHEET_SIDE = 15;
/** Between the grabber's touch area and the Close button. */
const GRABBER_GAP = 8;
const DISMISS_DISTANCE = 90;
const DISMISS_SPEED = 900;

function Scrim({ onPress }: { onPress: () => void }) {
  const C = usePalette();
  return (
    <View
      accessible={false}
      onStartShouldSetResponder={() => true}
      onResponderRelease={onPress}
      style={{ flex: 1, backgroundColor: C.scrim }}
    />
  );
}

type SheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  /** The scrolling part between the title and the footer. */
  scrollRef?: Ref<ScrollView>;
};

/**
 * A bottom sheet over a dimmed page. It enters and leaves from the bottom edge, and the
 * grabber can be tapped or pulled down to close it. The grabber's touch area stops 8 points
 * short of the Close button, so neither can take the other's tap. A field in a sheet stays
 * above the keyboard.
 */
export function Sheet(props: SheetProps) {
  const [mounted, setMounted] = useState(props.open);
  if (props.open && !mounted) setMounted(true);
  if (!mounted) return null;
  return <SheetPanel {...props} setMounted={setMounted} />;
}

function SheetPanel({ open, onClose, title, children, footer, scrollRef, setMounted }: SheetProps & { setMounted: (mounted: boolean) => void }) {
  const C = usePalette();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const { height: screen } = useWindowDimensions();
  const keyboard = useKeyboardHeight();
  const [covered, setCovered] = useState(keyboard);
  // A closing sheet keeps its shape while the keyboard leaves.
  if (open && covered !== keyboard) setCovered(keyboard);
  const measured = useRef(false);
  const height = useSharedValue(screen);
  const offset = useSharedValue(screen);
  /** Once the sheet is leaving, a finger still on the grabber must not hold it back. */
  const leaving = useSharedValue(false);

  useEffect(() => {
    leaving.value = !open;
    if (!open) {
      offset.value = withTiming(height.value, { duration: reduced ? 0 : motion.sheetOut, easing: EASE_OUT }, (finished) => {
        if (finished) runOnJS(setMounted)(false);
      });
    } else if (measured.current) {
      offset.value = withTiming(0, { duration: reduced ? 0 : motion.sheetIn, easing: EASE_OUT });
    }
  }, [height, leaving, offset, open, reduced, setMounted]);

  const drag = Gesture.Pan()
    .onUpdate((event) => {
      if (!leaving.value) offset.value = Math.max(0, event.translationY);
    })
    .onEnd((event) => {
      if (leaving.value) return;
      if (event.translationY > DISMISS_DISTANCE || event.velocityY > DISMISS_SPEED) runOnJS(onClose)();
      else offset.value = withTiming(0, { duration: reduced ? 0 : motion.move, easing: EASE_OUT });
    });

  const tap = Gesture.Tap().onEnd(() => runOnJS(onClose)());

  const panel = useAnimatedStyle(() => ({ transform: [{ translateY: offset.value }] }));
  const dim = useAnimatedStyle(() => ({ opacity: 1 - Math.min(1, offset.value / Math.max(1, height.value)) }));

  return (
    <Modal transparent visible animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <GestureHandlerRootView
        style={{ flex: 1, justifyContent: "flex-end", alignItems: "center", paddingTop: Math.max(insets.top, 24) + 8 }}
      >
        <Animated.View style={[{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }, dim]}>
          <Scrim onPress={onClose} />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          onAccessibilityEscape={onClose}
          onLayout={(event) => {
            const next = event.nativeEvent.layout.height;
            height.value = next;
            if (measured.current) return;
            measured.current = true;
            offset.value = next;
            offset.value = withTiming(0, { duration: reduced ? 0 : motion.sheetIn, easing: EASE_OUT });
          }}
          style={[
            {
              width: "100%",
              maxWidth: SHEET_MAX_WIDTH,
              flexShrink: 1,
              gap: 10,
              paddingTop: 35,
              paddingHorizontal: SHEET_SIDE,
              paddingBottom: Math.max(insets.bottom, 16, covered > 0 ? covered + 12 : 0),
              backgroundColor: C.paper2,
              borderWidth: 1,
              borderBottomWidth: 0,
              borderColor: C.overlayEdge,
              borderTopLeftRadius: rounded.sheet,
              borderTopRightRadius: rounded.sheet,
            },
            panel,
          ]}
        >
          <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12 }}>
            <View style={{ flex: 1, minHeight: hitTarget, justifyContent: "center" }}>
              <Text accessibilityRole="header" style={{ color: C.ink }}>
                {headlineRuns("display24", title).map((run, index) => (
                  <Text key={index} style={[run.style, { color: C.ink }]}>
                    {run.text}
                  </Text>
                ))}
              </Text>
            </View>
            <CircleButton icon="close" label={`Close ${title}`} onPress={onClose} fill={C.paper} />
          </View>
          <GestureDetector gesture={Gesture.Exclusive(drag, tap)}>
            <View
              style={{
                position: "absolute",
                top: 0,
                left: SHEET_SIDE + hitTarget + GRABBER_GAP,
                right: SHEET_SIDE + hitTarget + GRABBER_GAP,
                height: hitTarget,
                alignItems: "center",
                paddingTop: 12,
              }}
            >
              <View style={{ width: 44, height: 5, borderRadius: rounded.capsule, backgroundColor: C.ink2 }} />
            </View>
          </GestureDetector>
          <ScrollView
            ref={scrollRef}
            bounces={false}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={{ flexGrow: 0 }}
            contentContainerStyle={{ gap: 10 }}
          >
            {children}
          </ScrollView>
          {footer}
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
}

/** A centered question over a dimmed page. It fades and never moves. */
export function Dialog({
  open,
  onClose,
  icon,
  title,
  body,
  note,
  confirm,
  onConfirm,
  cancel,
}: {
  open: boolean;
  onClose: () => void;
  icon: IconName;
  title: string;
  body: string;
  note?: string;
  confirm: string;
  onConfirm: () => void;
  cancel: string;
}) {
  const C = usePalette();
  const insets = useSafeAreaInsets();
  const { mounted, progress } = usePresence(open, motion.fade, motion.fade);
  const fade = useAnimatedStyle(() => ({ opacity: progress.value }));
  if (!mounted) return null;
  return (
    <Modal transparent visible animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <Animated.View style={[{ flex: 1 }, fade]}>
        <View style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}>
          <Scrim onPress={onClose} />
        </View>
        <View
          pointerEvents="box-none"
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 20,
            paddingTop: Math.max(insets.top, 20),
            paddingBottom: Math.max(insets.bottom, 20),
          }}
        >
          <View
            accessibilityViewIsModal
            onAccessibilityEscape={onClose}
            style={{
              width: "100%",
              maxWidth: 350,
              maxHeight: "100%",
              backgroundColor: C.paper2,
              borderWidth: 2,
              borderColor: C.overlayEdge,
              borderRadius: rounded.dialog,
              overflow: "hidden",
            }}
          >
            <ScrollView
              bounces={false}
              style={{ flexGrow: 0 }}
              contentContainerStyle={{ alignItems: "center", gap: 10, paddingTop: 20, paddingHorizontal: 16, paddingBottom: 16 }}
            >
              <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: C.paper, alignItems: "center", justifyContent: "center" }}>
                <Icon name={icon} size={22} color={C.rubric} />
              </View>
              <Text accessibilityRole="header" style={{ color: C.ink, textAlign: "center" }}>
                {headlineRuns("display24", title).map((run, index) => (
                  <Text key={index} style={[run.style, { color: C.ink }]}>
                    {run.text}
                  </Text>
                ))}
              </Text>
              <Text style={[face("regular", 16, C.ink, 1.35), { textAlign: "center" }]}>{body}</Text>
              {note ? <Text style={[face("italic", 14, C.ink2), { textAlign: "center" }]}>{note}</Text> : null}
              <CapsuleButton label={confirm} onPress={onConfirm} tone="warning" height={50} size={17} style={{ alignSelf: "stretch" }} />
              <CapsuleButton label={cancel} onPress={onClose} height={50} size={17} style={{ alignSelf: "stretch" }} />
            </ScrollView>
          </View>
        </View>
      </Animated.View>
    </Modal>
  );
}
