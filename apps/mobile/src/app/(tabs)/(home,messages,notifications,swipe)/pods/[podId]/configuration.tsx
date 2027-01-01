import { useLocalSearchParams } from 'expo-router'

import { PodConfigurationScreen } from '@/components/pod-configuration-screen'

export default function PodConfiguration() {
  const { podId } = useLocalSearchParams<{ podId: string }>()
  return <PodConfigurationScreen podId={podId} />
}
