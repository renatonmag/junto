import { Link } from 'expo-router'
import { Pressable } from 'react-native'

import { PodSummary, type PodSummaryData } from '@/components/pod-summary'
import { useTabPath } from '@/lib/use-tab-path'

export function PodListItem({ pod }: { pod: PodSummaryData }) {
  const tabPath = useTabPath()
  return (
    <Link asChild href={{ pathname: `${tabPath}/pods/[podId]`, params: { podId: pod._id } }}>
      <Pressable className="active:opacity-70">
        <PodSummary pod={pod} />
      </Pressable>
    </Link>
  )
}
