import { useLocalSearchParams } from 'expo-router'

import { PodScreen } from '@/components/pod-screen'

export default function PodPostsScreen() {
  const { podId } = useLocalSearchParams<{ podId: string }>()
  return <PodScreen podId={podId} />
}
