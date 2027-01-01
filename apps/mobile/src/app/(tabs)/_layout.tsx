import { Tabs } from 'expo-router/js-tabs'
import { BellIcon, HouseIcon, MessageCircleIcon } from 'lucide-react-native'

import { SwipeIcon } from '@/components/swipe-icon'
import { colors } from '@/constants/theme'
import { usePush } from '@/lib/use-push'
import { useUnreadCount } from '@/lib/use-unread-count'
import { useUnseenCount } from '@/lib/use-unseen-count'

export default function TabsLayout() {
  usePush()
  const unread = useUnreadCount()
  const unseen = useUnseenCount()

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.foreground,
        tabBarInactiveTintColor: colors.mutedForeground,
        // Only icons. The accessibility labels below name them for screen readers
        tabBarShowLabel: false,
        // Centres them in the space that the labels leave
        tabBarIconStyle: { marginVertical: 'auto' },
        // Tailwind's red-600, like the counts in the web app
        tabBarBadgeStyle: { backgroundColor: '#e7000b', color: '#fff', fontFamily: 'BricolageGrotesque_600SemiBold' },
      }}
    >
      <Tabs.Screen
        name="(home)"
        options={{
          title: 'Home',
          tabBarAccessibilityLabel: 'Home',
          tabBarIcon: ({ color, size }) => <HouseIcon color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="(swipe)"
        options={{
          title: 'Swipe',
          tabBarAccessibilityLabel: 'Swipe',
          tabBarIcon: ({ color, size }) => <SwipeIcon color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="(messages)"
        options={{
          title: 'Messages',
          tabBarIcon: ({ color, size }) => <MessageCircleIcon color={color} size={size} />,
          tabBarBadge: unread,
          tabBarAccessibilityLabel: unread ? `Messages, ${unread} unread` : 'Messages',
        }}
      />
      <Tabs.Screen
        name="(notifications)"
        options={{
          title: 'Notifications',
          tabBarIcon: ({ color, size }) => <BellIcon color={color} size={size} />,
          tabBarBadge: unseen,
          tabBarAccessibilityLabel: unseen ? `Notifications, ${unseen} unseen` : 'Notifications',
        }}
      />
    </Tabs>
  )
}
