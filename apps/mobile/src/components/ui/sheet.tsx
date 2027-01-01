import * as DialogPrimitive from '@rn-primitives/dialog'
import { StyleSheet } from 'react-native'
import Animated, { FadeIn, FadeOut, SlideInLeft, SlideOutLeft } from 'react-native-reanimated'

import { SafeAreaView } from '@/components/safe-area-view'
import { cn } from '@/lib/utils'

const DURATION = 200

const Sheet = DialogPrimitive.Root
const SheetTrigger = DialogPrimitive.Trigger

/** A panel over the left side of the screen. Touching outside it, or going back, closes it. */
function SheetContent({ className, children, ...props }: React.ComponentProps<typeof DialogPrimitive.Content>) {
  return (
    <DialogPrimitive.Portal>
      <Animated.View entering={FadeIn.duration(DURATION)} exiting={FadeOut.duration(DURATION)} style={StyleSheet.absoluteFill}>
        <DialogPrimitive.Overlay className="flex-1 bg-black/60" />
      </Animated.View>
      <Animated.View entering={SlideInLeft.duration(DURATION)} exiting={SlideOutLeft.duration(DURATION)} style={styles.panel}>
        <DialogPrimitive.Content className={cn('flex-1 border-r border-border bg-popover', className)} {...props}>
          <SafeAreaView edges={['top', 'bottom', 'left']} className="flex-1">
            {children}
          </SafeAreaView>
        </DialogPrimitive.Content>
      </Animated.View>
    </DialogPrimitive.Portal>
  )
}

const styles = StyleSheet.create({
  panel: { position: 'absolute', top: 0, bottom: 0, left: 0, width: '80%', maxWidth: 320 },
})

export { Sheet, SheetContent, SheetTrigger }
