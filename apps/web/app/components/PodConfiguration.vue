<script setup lang="ts">
import { BellIcon, SettingsIcon, ShieldIcon } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

defineProps<{ podId: string, podTitle: string, isOwner: boolean }>()
</script>

<template>
  <Dialog>
    <DialogTrigger as-child>
      <Button type="button" variant="outline" class="min-w-0 flex-1">
        <SettingsIcon aria-hidden="true" />
        Configuration
      </Button>
    </DialogTrigger>
    <!-- There is no description to point to -->
    <DialogContent class="max-h-[calc(100svh-4rem)] overflow-y-auto sm:max-w-2xl" :aria-describedby="undefined">
      <DialogHeader>
        <DialogTitle>Configuration</DialogTitle>
      </DialogHeader>
      <!-- The menu goes above the content on small screens -->
      <Tabs default-value="notifications" orientation="vertical" class="min-w-0 flex-col gap-6 sm:min-h-72 sm:flex-row">
        <TabsList variant="line" class="w-full shrink-0 justify-start p-0 sm:w-40">
          <TabsTrigger value="notifications" class="h-auto w-full flex-none px-3 py-2 after:hidden data-active:bg-foreground/10!">
            <BellIcon aria-hidden="true" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="management" class="h-auto w-full flex-none px-3 py-2 after:hidden data-active:bg-foreground/10!">
            <ShieldIcon aria-hidden="true" />
            Management
          </TabsTrigger>
        </TabsList>
        <TabsContent value="notifications" class="min-w-0">
          <PodNotificationSettings :pod-id="podId" />
        </TabsContent>
        <TabsContent value="management" class="grid min-w-0 content-start gap-6">
          <template v-if="isOwner">
            <PodModerators :pod-id="podId" />
            <PodDeleteButton :pod-id="podId" :pod-title="podTitle" />
          </template>
          <PodLeaveButton v-else :pod-id="podId" :pod-title="podTitle" />
        </TabsContent>
      </Tabs>
    </DialogContent>
  </Dialog>
</template>
