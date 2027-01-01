import { type Href, Link } from 'expo-router'
import type { ReactNode } from 'react'
import { Pressable, StyleSheet, useWindowDimensions } from 'react-native'
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler'
import Animated, { type ExitAnimationsValues, interpolate, type SharedValue, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'

// How far the card has to go, as a part of the screen's width, or how fast in points per second
const SWIPE_DISTANCE = 0.3
const SWIPE_VELOCITY = 800

type Props = {
  // Whether the card is on top, so it can be swiped
  active: boolean
  // What tapping the card opens
  href: Href
  // Both should remove the card, which then slides out
  onSwipeLeft: () => void
  onSwipeRight: () => void
  // Where a removed card slides to: -1 for left and 1 for right
  exitDirection: SharedValue<number>
  children: ReactNode
}

/** A card in a stack. Cards that aren't active are mounted but hidden, so they are ready when it's their turn. */
export function SwipeCard({ active, href, onSwipeLeft, onSwipeRight, exitDirection, children }: Props) {
  const { width } = useWindowDimensions()
  const x = useSharedValue(0)

  const pan = usePanGesture({
    enabled: active,
    activeOffsetX: [-10, 10],
    onUpdate: (event) => {
      x.value = event.translationX
    },
    onDeactivate: (event) => {
      const { canceled, translationX, velocityX } = event
      // A fast swipe only counts in the direction that the card was moved to
      const swiped = !canceled && (
        Math.abs(translationX) > width * SWIPE_DISTANCE
        || (Math.abs(velocityX) > SWIPE_VELOCITY && velocityX * translationX > 0)
      )
      if (swiped) scheduleOnRN(translationX < 0 ? onSwipeLeft : onSwipeRight)
      else x.value = withSpring(0)
    },
  })

  const style = useAnimatedStyle(() => ({
    // Hidden while waiting, because a card taller than the one on top would stick out
    opacity: withTiming(active ? 1 : 0),
    transform: [
      { translateX: x.value },
      { rotate: `${interpolate(x.value, [-width, width], [-15, 15])}deg` },
      { scale: withTiming(active ? 1 : 0.94) },
    ],
  }))

  function slideOut({ currentOriginX, windowWidth }: ExitAnimationsValues) {
    'worklet'
    // Not `value`: the React Compiler would read it during the render, to know when this function changes
    const distance = exitDirection.get() * windowWidth
    return {
      initialValues: { originX: currentOriginX },
      animations: { originX: withTiming(currentOriginX + distance, { duration: 250 }) },
    }
  }

  return (
    <Animated.View
      exiting={slideOut}
      pointerEvents={active ? 'auto' : 'none'}
      // Screen readers only get the card on top
      accessibilityElementsHidden={!active}
      importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}
      style={[StyleSheet.absoluteFill, styles.center]}
    >
      <GestureDetector gesture={pan}>
        <Animated.View style={style}>
          {/* A swipe cancels the press. Doesn't dim like other links, which would flicker at the start of each swipe */}
          <Link asChild href={href}>
            <Pressable className="max-h-full overflow-hidden rounded-xl border border-border bg-card p-4">
              {children}
            </Pressable>
          </Link>
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  center: { justifyContent: 'center' },
})
