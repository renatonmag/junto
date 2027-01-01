import { api } from '@junto/web/convex/_generated/api'
import { MAX_SEARCH_LENGTH } from '@junto/web/convex/podRules'
import { useRouter } from 'expo-router'
import { ArrowLeftIcon, SearchIcon } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { View } from 'react-native'

import { PodList } from '@/components/pod-list'
import { PodSearchResults } from '@/components/pod-search-results'
import { SafeAreaView } from '@/components/safe-area-view'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Input } from '@/components/ui/input'
import { Text } from '@/components/ui/text'

const SEARCH_DELAY = 300

/** Everyone's pods with room for more people, like Discover pods in the web app. */
export default function DiscoverPodsScreen() {
  const router = useRouter()
  const [text, setText] = useState('')
  // What is searched for: follows `text` once the user stops typing
  const [search, setSearch] = useState('')

  useEffect(() => {
    const timeout = setTimeout(() => setSearch(text.trim()), SEARCH_DELAY)
    return () => clearTimeout(timeout)
  }, [text])

  return (
    // The tab bar already keeps clear of the bottom
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1">
      <View className="flex-row items-center gap-1 py-3 pr-6 pl-2">
        <Button size="icon" variant="ghost" className="size-11" aria-label="Back" onPress={() => router.back()}>
          <Icon as={ArrowLeftIcon} />
        </Button>
        <Text role="heading" className="flex-1 text-2xl font-semibold">Discover pods</Text>
      </View>
      <View accessibilityRole="search" className="mx-6 mb-5 justify-center">
        <Input
          value={text}
          onChangeText={setText}
          maxLength={MAX_SEARCH_LENGTH}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          aria-label="Search pods"
          placeholder="Search by topic"
          className="h-11 pl-10 sm:h-11"
        />
        <View pointerEvents="none" className="absolute left-3">
          <Icon as={SearchIcon} className="size-4 text-muted-foreground" />
        </View>
      </View>
      {search
        ? <PodSearchResults text={search} />
        : <PodList query={api.pods.listActivePods} emptyMessage="There are no pods with room right now." />}
    </SafeAreaView>
  )
}
