import { api } from '@junto/web/convex/_generated/api'
import { useState } from 'react'
import { View } from 'react-native'

import { LogOutButton } from '@/components/log-out-button'
import { MenuButton } from '@/components/menu-button'
import { PodList } from '@/components/pod-list'
import { SafeAreaView } from '@/components/safe-area-view'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'

/** The user's pods, like My pods in the web app. */
export default function HomeScreen() {
  const [tab, setTab] = useState('all')

  return (
    // The tab bar already keeps clear of the bottom
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1">
      <View className="flex-row items-center gap-1 px-3 py-3">
        <MenuButton />
        <Text role="heading" className="flex-1 text-2xl font-semibold">My pods</Text>
        <LogOutButton />
      </View>
      {/* The lists stay mounted, so switching tabs keeps their scroll position and doesn't load them again */}
      <Tabs value={tab} onValueChange={setTab} className="flex-1 gap-0">
        <TabsList className="mb-3 ml-6 h-11">
          <TabsTrigger value="all" className="h-full px-4">
            <Text>All</Text>
          </TabsTrigger>
          <TabsTrigger value="created" className="h-full px-4">
            <Text>Created</Text>
          </TabsTrigger>
          <TabsTrigger value="joined" className="h-full px-4">
            <Text>Joined</Text>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="all" forceMount className={cn('flex-1', tab !== 'all' && 'hidden')}>
          <PodList query={api.pods.listAllMyPods} emptyMessage="You haven't created or joined any pods yet." />
        </TabsContent>
        <TabsContent value="created" forceMount className={cn('flex-1', tab !== 'created' && 'hidden')}>
          <PodList query={api.pods.listMyPods} emptyMessage="You have no active pods." />
        </TabsContent>
        <TabsContent value="joined" forceMount className={cn('flex-1', tab !== 'joined' && 'hidden')}>
          <PodList query={api.pods.listJoinedPods} emptyMessage="You haven't joined any pods yet." />
        </TabsContent>
      </Tabs>
    </SafeAreaView>
  )
}
