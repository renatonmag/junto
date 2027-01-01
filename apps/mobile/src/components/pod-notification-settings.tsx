import { api } from '@junto/web/convex/_generated/api'
import { useConvexAuth, useMutation, useQuery_experimental as useQuery } from 'convex/react'
import { ActivityIndicator, Alert, View } from 'react-native'

import { FormAlert } from '@/components/form-alert'
import { Switch } from '@/components/ui/switch'
import { Text } from '@/components/ui/text'

/** The user's own notification settings for a pod. */
export function PodNotificationSettings({ podId }: { podId: string }) {
  const { isAuthenticated } = useConvexAuth()
  // Unlike the stable version, this one returns errors instead of throwing them
  const result = useQuery({ query: api.podSettings.getNotificationSettings, args: isAuthenticated ? { podId } : 'skip' })
  const setDisabled = useMutation(api.podSettings.setNotificationsDisabled)

  // The switch changes once this is saved
  async function save(disabled: boolean) {
    try {
      await setDisabled({ podId, disabled })
    }
    catch {
      Alert.alert('Could not save this setting', 'Please try again.')
    }
  }

  if (result.status === 'error') return <FormAlert message="Could not load your notification settings. Please try again later." />
  if (result.status === 'pending') return <ActivityIndicator className="self-start" colorClassName="accent-muted-foreground" />

  return (
    <View className="flex-row items-center gap-4 rounded-xl border border-border bg-card p-4">
      <View className="flex-1 gap-1">
        <Text className="font-medium">Disable all notifications</Text>
        <Text variant="muted">You won't get any notifications from this pod.</Text>
      </View>
      <Switch
        aria-label="Disable all notifications"
        accessibilityHint="You won't get any notifications from this pod."
        hitSlop={16}
        checked={result.data.disabled}
        onCheckedChange={save}
      />
    </View>
  )
}
