import { useLocalSearchParams } from 'expo-router'

import { PodScreen } from '@/components/pod-screen'

/** What a pod is about, also for its members. */
export default function PodAboutScreen() {
  const { podId } = useLocalSearchParams<{ podId: string }>()
  return <PodScreen podId={podId} about />
}
