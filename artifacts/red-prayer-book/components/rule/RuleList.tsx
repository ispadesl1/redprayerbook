import { useEffect, useRef, useState, type ReactNode } from "react";
import { Platform, Text, View, type ViewStyle } from "react-native";
import { Gesture, GestureDetector, type NativeGesture } from "react-native-gesture-handler";
import Animated, {
  measure,
  runOnJS,
  scrollTo,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedStyle,
  useScrollOffset,
  useSharedValue,
  withSpring,
  withTiming,
  type AnimatedRef,
  type AnimatedStyle,
  type SharedValue,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { CircleButton } from "@/components/ui/capsule";
import { Card } from "@/components/ui/cards";
import { Icon } from "@/components/ui/Icon";
import { usePalette } from "@/hooks/usePalette";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { announce } from "@/lib/announce";
import { moveItem, prayerLine, rulePrayers } from "@/lib/rules";
import type { Prayer } from "@/lib/prayers";
import { EASE_OUT, motion } from "@/theme/motion";
import { hitTarget, rounded } from "@/theme/spacing";
import { face } from "@/theme/typography";

/** Reanimated settles a spring in about one and a half times this, so 300 ms in all. */
const SETTLE = { duration: 200, dampingRatio: 1 };
const EDGE = 56;
const EDGE_SPEED = 620;

/** Between a row's grip and its number. */
const NUMBER_GAP = 6;
/** Move up and Move down end this much further in than Remove. */
const STEPS_INSET = 2;

/** The row under the finger. It belongs to one `run` of the list, so a new order makes it stale. */
type Drag = {
  id: string;
  run: number;
  from: number;
  to: number;
  tops: number[];
  heights: number[];
  scroll: number;
};

function topsOf(ids: string[], sizes: Record<string, number>): number[] {
  "worklet";
  const tops: number[] = [];
  let top = 0;
  for (const id of ids) {
    tops.push(top);
    top += sizes[id] ?? 0;
  }
  return tops;
}

/** Where the held row would land: it passes a neighbor when its edge crosses the neighbor's middle. */
function slotFor(drag: Drag, top: number): number {
  "worklet";
  const { from, tops, heights } = drag;
  const bottom = top + heights[from];
  let to = from;
  while (to < tops.length - 1 && bottom > tops[to + 1] + heights[to + 1] / 2) to += 1;
  while (to > 0 && to <= from && top < tops[to - 1] + heights[to - 1] / 2) to -= 1;
  return to;
}

/** How far a waiting row steps aside for the held one. */
function gapFor(index: number, drag: Drag): number {
  "worklet";
  const height = drag.heights[drag.from];
  if (index > drag.from && index <= drag.to) return -height;
  if (index < drag.from && index >= drag.to) return height;
  return 0;
}

function tick() {
  if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
}

function fullName(prayer: Prayer): string {
  return prayer.subtitle ? `${prayer.title}, ${prayer.subtitle}` : prayer.title;
}

type ModeFade = {
  /** The controls of the other mode are still on their way out. */
  active: boolean;
  reading: AnimatedStyle<ViewStyle>;
  moving: AnimatedStyle<ViewStyle>;
};

/** Fades the row controls of one mode into those of the other. With reduced motion they change at once. */
function useModeFade(reordering: boolean): ModeFade {
  const reduced = useReducedMotion();
  const [was, setWas] = useState(reordering);
  const [fading, setFading] = useState(false);
  if (was !== reordering) {
    setWas(reordering);
    setFading(!reduced);
  }
  const mode = useSharedValue(reordering ? 1 : 0);
  useEffect(() => {
    if (!fading) return;
    mode.value = withTiming(reordering ? 1 : 0, { duration: motion.fade, easing: EASE_OUT }, (finished) => {
      if (finished) runOnJS(setFading)(false);
    });
  }, [fading, mode, reordering]);
  const reading = useAnimatedStyle(() => ({ opacity: reduced ? 1 : 1 - mode.value }), [reduced]);
  const moving = useAnimatedStyle(() => ({ opacity: reduced ? 1 : mode.value }), [reduced]);
  return { active: fading, reading, moving };
}

type Placed = {
  ids: string[];
  /** Offsets committed with each new order, so a row stays where the eye last saw it. */
  outer: Record<string, number>;
  run: number;
};

/**
 * The prayers of one rule. A row is moved by dragging its grip or with Move up and Move down.
 *
 * Each row has two offsets that cancel out at rest. When the order changes, `outer` is set in
 * the same commit as the new layout, so nothing jumps, and the inner offset then glides to
 * the row's new place.
 */
export function RuleList({
  slugs,
  reordering,
  onReorder,
  onRemove,
  scrollRef,
  scrollGesture,
}: {
  slugs: string[];
  reordering: boolean;
  onReorder: (slugs: string[]) => void;
  onRemove: (prayer: Prayer) => void;
  scrollRef: AnimatedRef<Animated.ScrollView>;
  scrollGesture: NativeGesture;
}) {
  const [placed, setPlaced] = useState<Placed>({ ids: slugs, outer: {}, run: 0 });
  if (placed.ids !== slugs) setPlaced({ ...placed, ids: slugs, run: placed.run + 1 });
  const [raised, setRaised] = useState<string | null>(null);

  const measured = useRef<Record<string, number>>({});
  const sizes = useSharedValue<Record<string, number>>({});
  const listRef = useAnimatedRef<Animated.View>();
  const scroll = useScrollOffset(scrollRef);
  const drag = useSharedValue<Drag | null>(null);
  const shift = useSharedValue(0);
  const travel = useSharedValue(0);
  const finger = useSharedValue<number | null>(null);

  useAnimatedReaction(
    () => (finger.value === null ? null : travel.value + scroll.value),
    (moved) => {
      const held = drag.value;
      if (moved === null || held === null) return;
      const { from, tops, heights } = held;
      const last = tops.length - 1;
      const lowest = tops[last] + heights[last] - heights[from];
      const top = Math.min(lowest, Math.max(0, tops[from] + moved - held.scroll));
      shift.value = top - tops[from];
      const to = slotFor(held, top);
      if (to === held.to) return;
      drag.value = { ...held, to };
      runOnJS(tick)();
    },
  );

  /** Scrolls the list while the held row waits near its top or bottom edge. */
  const followEdge = () => {
    "worklet";
    let previous: number | null = null;
    const frame = (now: number) => {
      if (finger.value === null) return;
      const step = (EDGE_SPEED * (previous === null ? 16 : now - previous)) / 1000;
      previous = now;
      const view = measure(scrollRef);
      const list = measure(listRef);
      if (view && list) {
        const above = view.pageY + EDGE - finger.value;
        const below = finger.value - (view.pageY + view.height - EDGE);
        if (above > 0) {
          const left = view.pageY - list.pageY + 8;
          if (left > 0) scrollTo(scrollRef, 0, Math.max(0, scroll.value - Math.min(left, step * Math.min(1, above / EDGE))), false);
        } else if (below > 0) {
          const left = list.pageY + list.height - (view.pageY + view.height) + 8;
          if (left > 0) scrollTo(scrollRef, 0, scroll.value + Math.min(left, step * Math.min(1, below / EDGE)), false);
        }
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };

  const reorder = (from: number, to: number) => {
    const next = moveItem(placed.ids, from, to);
    const before = topsOf(placed.ids, measured.current);
    const after = topsOf(next, measured.current);
    const outer = { ...placed.outer };
    placed.ids.forEach((id, index) => {
      outer[id] = (outer[id] ?? 0) + before[index] - after[next.indexOf(id)];
    });
    setPlaced({ ids: next, outer, run: placed.run + 1 });
    setRaised(placed.ids[from]);
    onReorder(next);
    announce(`${rulePrayers([placed.ids[from]])[0]?.title ?? "Prayer"}, now ${to + 1} of ${next.length}`);
  };

  const lift = (id: string) => {
    setRaised(id);
    tick();
  };

  const fade = useModeFade(reordering);
  const prayers = rulePrayers(placed.ids);
  return (
    <Card style={{ overflow: "hidden", paddingVertical: 1, paddingLeft: 1, paddingRight: reordering ? 5 + STEPS_INSET : 5 }}>
      <Animated.View ref={listRef} collapsable={false}>
        {prayers.map((prayer, index) => (
          <RuleRow
            key={prayer.slug}
            prayer={prayer}
            index={index}
            ids={placed.ids}
            run={placed.run}
            outer={placed.outer[prayer.slug] ?? 0}
            raised={raised === prayer.slug}
            reordering={reordering}
            fade={fade}
            shared={{ drag, shift, travel, finger, scroll, sizes }}
            scrollGesture={scrollGesture}
            onSize={(height) => {
              measured.current = { ...measured.current, [prayer.slug]: height };
              sizes.value = measured.current;
            }}
            onLift={lift}
            followEdge={followEdge}
            onMove={reorder}
            onRemove={() => onRemove(prayer)}
          />
        ))}
      </Animated.View>
    </Card>
  );
}

type Shared = {
  drag: SharedValue<Drag | null>;
  shift: SharedValue<number>;
  travel: SharedValue<number>;
  finger: SharedValue<number | null>;
  scroll: SharedValue<number>;
  sizes: SharedValue<Record<string, number>>;
};

/** Row controls of one mode. On their way out they lie over the row, in the place they had. */
function RowControls({
  fade,
  leaving,
  at,
  children,
}: {
  fade: AnimatedStyle<ViewStyle>;
  leaving: boolean;
  at: { left: number } | { right: number };
  children: ReactNode;
}) {
  return (
    <Animated.View
      pointerEvents={leaving ? "none" : "auto"}
      aria-hidden={leaving || undefined}
      style={[leaving ? { position: "absolute", zIndex: 1, top: 0, bottom: 0, justifyContent: "center", ...at } : null, fade]}
    >
      {children}
    </Animated.View>
  );
}

function RuleRow({
  prayer,
  index,
  ids,
  run,
  outer,
  raised,
  reordering,
  fade,
  shared,
  scrollGesture,
  onSize,
  onLift,
  followEdge,
  onMove,
  onRemove,
}: {
  prayer: Prayer;
  index: number;
  ids: string[];
  run: number;
  outer: number;
  raised: boolean;
  reordering: boolean;
  fade: ModeFade;
  shared: Shared;
  scrollGesture: NativeGesture;
  onSize: (height: number) => void;
  onLift: (id: string) => void;
  /** A worklet, started with each drag. It ends by itself when the finger lifts. */
  followEdge: () => void;
  onMove: (from: number, to: number) => void;
  onRemove: () => void;
}) {
  const C = usePalette();
  const reduced = useReducedMotion();
  const { drag, shift, travel, finger, scroll, sizes } = shared;
  const id = prayer.slug;
  const name = fullName(prayer);
  const y = useSharedValue(-outer);

  useAnimatedReaction(
    () => {
      const held = drag.value;
      if (held === null || held.run !== run) return { to: -outer, held: false };
      if (held.id === id) return { to: shift.value - outer, held: true };
      return { to: gapFor(index, held) - outer, held: false };
    },
    (now, was) => {
      if (was && now.to === was.to && now.held === was.held) return;
      if (now.held || reduced || !was) y.value = now.to;
      else if (was.held) y.value = withSpring(now.to, SETTLE);
      else y.value = withTiming(now.to, { duration: motion.move, easing: EASE_OUT });
    },
    [id, index, outer, run, reduced],
  );

  const pan = Gesture.Pan()
    .minDistance(0)
    .blocksExternalGesture(scrollGesture)
    .onStart((event) => {
      const heights = ids.map((item) => sizes.value[item] ?? 0);
      shift.value = 0;
      travel.value = 0;
      drag.value = { id, run, from: index, to: index, tops: topsOf(ids, sizes.value), heights, scroll: scroll.value };
      finger.value = event.absoluteY;
      followEdge();
      runOnJS(onLift)(id);
    })
    .onUpdate((event) => {
      travel.value = event.translationY;
      finger.value = event.absoluteY;
    })
    .onFinalize((_event, ended) => {
      const held = drag.value;
      if (held === null || held.id !== id || finger.value === null) return;
      finger.value = null;
      // A new order leaves the drag in place until the list has been laid out again.
      if (ended && held.run === run && held.to !== held.from) runOnJS(onMove)(held.from, held.to);
      else drag.value = null;
    });

  const place = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  const lifted = useAnimatedStyle(
    () => ({ opacity: drag.value !== null && drag.value.run === run && drag.value.id === id ? 1 : 0 }),
    [id, run],
  );

  const steps = [
    { name: "up", label: "Move up", to: index - 1, possible: index > 0 },
    { name: "down", label: "Move down", to: index + 1, possible: index < ids.length - 1 },
  ] as const;

  return (
    <View onLayout={(event) => onSize(event.nativeEvent.layout.height)} style={{ zIndex: raised ? 1 : 0, transform: [{ translateY: outer }] }}>
      <Animated.View
        style={[
          {
            minHeight: 53,
            flexDirection: "row",
            alignItems: "center",
            gap: reordering ? 4 : NUMBER_GAP,
            paddingVertical: reordering ? 4 : 1,
            backgroundColor: C.paper2,
          },
          place,
        ]}
      >
        {index > 0 ? <View style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, backgroundColor: C.rule }} /> : null}
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: "absolute",
              top: 1,
              right: 1,
              bottom: 1,
              left: 1,
              borderRadius: rounded.note,
              borderWidth: 1,
              borderColor: C.rule2,
              backgroundColor: C.paper,
            },
            lifted,
          ]}
        />
        <GestureDetector gesture={pan}>
          <View
            accessible={Platform.OS !== "web"}
            aria-hidden={Platform.OS === "web" ? true : undefined}
            accessibilityRole="button"
            accessibilityLabel={`Reorder ${name}, ${index + 1} of ${ids.length}`}
            accessibilityHint="Drag to move it, or use the Move up and Move down actions."
            accessibilityActions={steps.filter((step) => step.possible).map(({ name: action, label }) => ({ name: action, label }))}
            onAccessibilityAction={({ nativeEvent }) => {
              const step = steps.find((item) => item.name === nativeEvent.actionName);
              if (step?.possible) onMove(index, step.to);
            }}
            style={[
              { width: hitTarget, height: hitTarget, alignItems: "center", justifyContent: "center" },
              Platform.OS === "web" ? ({ cursor: "grab" } as object) : null,
            ]}
          >
            <Icon name="grip" color={C.ink2} stroke={2.6} />
          </View>
        </GestureDetector>
        {!reordering || fade.active ? (
          <RowControls fade={fade.reading} leaving={reordering} at={{ left: hitTarget + NUMBER_GAP }}>
            <View
              style={{
                minWidth: 28,
                minHeight: 28,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: rounded.capsule,
                borderWidth: 1,
                borderColor: C.rule2,
                backgroundColor: C.paper,
              }}
            >
              <Text maxFontSizeMultiplier={1.5} style={face("semibold", 14, C.rubric)}>
                {index + 1}
              </Text>
            </View>
          </RowControls>
        ) : null}
        <View style={{ flex: 1, gap: 1, paddingVertical: reordering ? 6 : 8 }}>
          <Text style={face("medium", 16, C.ink, 1.15)}>{prayer.title}</Text>
          <Text style={face("italic", 13, C.ink2)}>{prayerLine(prayer)}</Text>
        </View>
        {!reordering || fade.active ? (
          <RowControls fade={fade.reading} leaving={reordering} at={{ right: -STEPS_INSET }}>
            <CircleButton icon="minus" label={`Remove ${name}`} onPress={onRemove} iconSize={16} stroke={1.8} />
          </RowControls>
        ) : null}
        {reordering || fade.active ? (
          <RowControls fade={fade.moving} leaving={!reordering} at={{ right: STEPS_INSET }}>
            <View style={{ flexDirection: "row", gap: 6 }}>
              {steps.map((step) => (
                <CircleButton
                  key={step.name}
                  icon={step.name}
                  label={`${step.label}: ${name}`}
                  onPress={() => onMove(index, step.to)}
                  disabled={!step.possible}
                  bordered
                  fill={C.paper}
                  iconColor={C.rubric}
                  stroke={1.9}
                />
              ))}
            </View>
          </RowControls>
        ) : null}
      </Animated.View>
    </View>
  );
}
