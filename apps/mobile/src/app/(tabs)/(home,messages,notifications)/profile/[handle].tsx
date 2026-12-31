import { api } from '@junto/web/convex/_generated/api'
import { useQuery_experimental as useQuery } from 'convex/react'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { ArrowLeftIcon } from 'lucide-react-native'
import { ActivityIndicator, View } from 'react-native'

import { FormAlert } from '@/components/form-alert'
import { PodList } from '@/components/pod-list'
import { ProfileHeader } from '@/components/profile-header'
import { SafeAreaView } from '@/components/safe-area-view'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'

/** Someone's profile, with the active pods they created. */
export default function ProfileScreen() {
  const { handle } = useLocalSearchParams<{ handle: string }>()
  const router = useRouter()
  // Unlike the stable version, this one returns errors instead of throwing them
  const result = useQuery({ query: api.profiles.getProfile, args: { handle } })

  function content() {
    if (result.status === 'pending') return <ActivityIndicator className="mt-6" colorClassName="accent-muted-foreground" />
    if (result.status === 'success' && result.data) {
      return (
        <PodList
          query={api.profiles.listProfilePods}
          args={{ handle }}
          emptyMessage="No active pods yet."
          header={<ProfileHeader profile={result.data} />}
        />
      )
    }
    return (
      <View className="p-4">
        <FormAlert message={result.status === 'error' ? 'Could not load this profile. Please try again later.' : 'This profile does not exist.'} />
      </View>
    )
  }

  return (
    // The tab bar already keeps clear of the bottom
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1">
      <View className="flex-row px-2 py-2">
        <Button size="icon" variant="ghost" className="size-11" aria-label="Back" onPress={() => router.back()}>
          <Icon as={ArrowLeftIcon} />
        </Button>
      </View>
      {content()}
    </SafeAreaView>
  )
}
