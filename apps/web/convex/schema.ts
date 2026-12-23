import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

export default defineSchema({
  // A draft is a pod that isn't submitted yet, so its ID never changes
  pods: defineTable({
    // Better Auth user ID (identity.subject)
    ownerId: v.string(),
    status: v.union(v.literal('draft'), v.literal('active')),
    title: v.string(),
    // URL of one of the pod's podImages
    image: v.optional(v.string()),
    // Markdown
    description: v.string(),
    // Includes the owner. Unset means DEFAULT_MAX_PARTICIPANTS
    maxParticipants: v.optional(v.number()),
    // The owner plus the pod's podMembers. Unset means only the owner
    participantCount: v.optional(v.number())
  })
    .index('by_owner_and_status', ['ownerId', 'status'])
    .index('by_status', ['status']),

  // People who joined a pod. The owner is always in it, and has no document here
  podMembers: defineTable({
    podId: v.id('pods'),
    // Better Auth user ID (identity.subject)
    userId: v.string(),
    // Chosen by the owner. Unset means false
    isModerator: v.optional(v.boolean())
  })
    .index('by_pod_and_user', ['podId', 'userId'])
    .index('by_user', ['userId']),

  // Participants who disabled all of a pod's notifications. Includes owners
  mutedPods: defineTable({
    podId: v.id('pods'),
    // Better Auth user ID (identity.subject)
    userId: v.string()
  })
    .index('by_pod_and_user', ['podId', 'userId']),

  // What participants write in an active pod
  posts: defineTable({
    podId: v.id('pods'),
    // Better Auth user ID (identity.subject)
    authorId: v.string(),
    title: v.string(),
    // Markdown
    text: v.string()
  })
    .index('by_pod', ['podId']),

  // Images uploaded for a pod: its own image, and those in its description
  podImages: defineTable({
    podId: v.id('pods'),
    storageId: v.id('_storage'),
    // As it appears in the Markdown
    url: v.string(),
    // Set while the pod doesn't use the image. See deleteUnusedImages
    unusedSince: v.optional(v.number())
  })
    .index('by_pod', ['podId'])
    .index('by_storage_id', ['storageId'])
    .index('by_unused_since', ['unusedSince'])
})
