import { View } from 'react-native'

import { MenuButton } from '@/components/menu-button'
import { PodSwiper } from '@/components/pod-swiper'
import { SafeAreaView } from '@/components/safe-area-view'
import { Text } from '@/components/ui/text'

/** The pods that the user can ask to join, to go through one by one. */
export default function SwipeScreen() {
  return (
    // The tab bar already keeps clear of the bottom
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1">
      <View className="flex-row items-center gap-1 px-3 py-3">
        <MenuButton />
        <Text role="heading" className="flex-1 text-2xl font-semibold">Swipe</Text>
      </View>
      <PodSwiper />
    </SafeAreaView>
  )
}
