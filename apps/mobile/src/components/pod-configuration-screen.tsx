import { api } from '@junto/web/convex/_generated/api'
import { useConvexAuth, useQuery_experimental as useQuery } from 'convex/react'
import { useFocusEffect, useRouter } from 'expo-router'
import { ArrowLeftIcon } from 'lucide-react-native'
import { useCallback } from 'react'
import { ActivityIndicator, ScrollView, View } from 'react-native'

import { FormAlert } from '@/components/form-alert'
import { PodDeleteButton } from '@/components/pod-delete-button'
import { PodLeaveButton } from '@/components/pod-leave-button'
import { PodModerators } from '@/components/pod-moderators'
import { PodNotificationSettings } from '@/components/pod-notification-settings'
import { SafeAreaView } from '@/components/safe-area-view'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Text } from '@/components/ui/text'
import { useTabPath } from '@/lib/use-tab-path'

/** The same settings as the web app's Configuration dialog. Only for those in the pod. */
export function PodConfigurationScreen({ podId }: { podId: string }) {
  const router = useRouter()
  const tabPath = useTabPath()
  const { isAuthenticated } = useConvexAuth()
  // Unlike the stable version, this one returns errors instead of throwing them
  const result = useQuery({ query: api.pods.getPod, args: isAuthenticated ? { podId } : 'skip' })
  const pod = result.status === 'success' ? result.data : undefined
  const deleted = pod === null
  const left = pod?.joined === false

  // Also when it happened on another device, or someone else removed them. Waits
  // until this screen is showing, so it never changes the screens of another tab
  useFocusEffect(useCallback(() => {
    // The pod's own screen then shows what it is about
    if (left) router.dismissTo({ pathname: `${tabPath}/pods/[podId]`, params: { podId } })
    if (deleted && router.canDismiss()) router.dismissAll()
  }, [left, deleted, router, tabPath, podId]))

  function content() {
    if (result.status === 'error') return <View className="p-4"><FormAlert message="Could not load this pod. Please try again later." /></View>
    if (deleted) return <View className="p-4"><FormAlert message="This pod does not exist." /></View>
    if (!pod?.joined) return <ActivityIndicator className="mt-6" colorClassName="accent-muted-foreground" />
    return (
      <ScrollView contentContainerClassName="gap-8 px-4 pt-6 pb-8">
        <View className="gap-3">
          <Text role="heading" className="text-lg font-semibold">Notifications</Text>
          <PodNotificationSettings podId={podId} />
        </View>
        <View className="gap-3">
          <Text role="heading" className="text-lg font-semibold">Management</Text>
          {pod.isOwner
            ? (
                <View className="gap-3">
                  <PodModerators podId={podId} />
                  <PodDeleteButton podId={podId} podTitle={pod.title} />
                </View>
              )
            : <PodLeaveButton podId={podId} podTitle={pod.title} />}
        </View>
      </ScrollView>
    )
  }

  return (
    // The tab bar already keeps clear of the bottom
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1">
      <View className="flex-row items-center gap-2 border-b border-border px-2 py-2">
        <Button size="icon" variant="ghost" className="size-11" aria-label="Back" onPress={() => router.back()}>
          <Icon as={ArrowLeftIcon} />
        </Button>
        <Text role="heading" className="flex-1 text-lg font-semibold">Configuration</Text>
      </View>
      {content()}
    </SafeAreaView>
  )
}
