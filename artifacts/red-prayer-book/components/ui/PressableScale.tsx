import { useCallback, type Ref } from 'react';
import {
  Platform,
  Pressable,
  type PressableProps,
  type StyleProp,
  type View,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { usePalette } from '@/hooks/usePalette';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { EASE_OUT } from '@/theme/motion';
import { motion } from '@/theme/spacing';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export type PressableScaleProps = Omit<PressableProps, 'style'> & {
  ref?: Ref<View>;
  scaleTo?: number;
  haptic?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
};

/** Presses in to 0.97. With reduced motion on it dims at once and nothing moves. */
export function PressableScale({
  children,
  onPress,
  onPressIn,
  onPressOut,
  scaleTo = motion.scalePress,
  haptic = false,
  style,
  contentStyle,
  accessibilityRole = 'button',
  ...rest
}: PressableScaleProps) {
  const C = usePalette();
  const reduced = useReducedMotion();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = useCallback<NonNullable<PressableProps['onPressIn']>>(
    (e) => {
      if (reduced) opacity.value = 0.7;
      else scale.value = withTiming(scaleTo, { duration: motion.pressInMs, easing: EASE_OUT });
      onPressIn?.(e);
    },
    [onPressIn, opacity, reduced, scale, scaleTo],
  );

  const handlePressOut = useCallback<NonNullable<PressableProps['onPressOut']>>(
    (e) => {
      if (reduced) opacity.value = 1;
      else scale.value = withTiming(1, { duration: motion.pressOutMs, easing: EASE_OUT });
      onPressOut?.(e);
    },
    [onPressOut, opacity, reduced, scale],
  );

  const handlePress = useCallback<NonNullable<PressableProps['onPress']>>(
    (e) => {
      if (haptic && Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      }
      onPress?.(e);
    },
    [haptic, onPress],
  );

  return (
    <AnimatedPressable
      accessibilityRole={accessibilityRole}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      style={[
        style,
        animatedStyle,
        contentStyle,
        Platform.OS === 'web' ? { outlineColor: C.rubric, outlineOffset: 2 } : null,
      ]}
      {...rest}
    >
      {children}
    </AnimatedPressable>
  );
}
