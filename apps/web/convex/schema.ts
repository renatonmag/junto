import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

export default defineSchema({
  // One document per user, created at sign-up. Changed by hand in the Convex dashboard
  userSettings: defineTable({
    // Better Auth user ID (identity.subject)
    userId: v.string(),
    // How many active pods the user can own: a whole number, 0 or more. Drafts don't count
    maxPods: v.number()
  })
    .index('by_user', ['userId']),

  // One document per user, created at sign-up
  userProfiles: defineTable({
    // Better Auth user ID (identity.subject)
    userId: v.string(),
    firstName: v.string(),
    // Empty for people with a single name
    lastName: v.string(),
    // Unique, and normalized: lowercase, without the @. See profileRules.ts
    handle: v.string(),
    // Whether the user has checked the details above, which start out generated
    confirmed: v.boolean(),
    // How many friends the user has. Requests don't count. Unset means 0
    friendCount: v.optional(v.number()),
    // The uploaded picture. Its URL is the image of the Better Auth user. Unset
    // without a picture, or when it came from Google
    imageStorageId: v.optional(v.id('_storage')),
    // Set at sign-up, until the tour starts by itself. Unset for those who signed up before it existed
    tourPending: v.optional(v.boolean()),
    // Whether the user closed or finished the "Getting started" checklist. Unset means false
    checklistHidden: v.optional(v.boolean())
  })
    .index('by_user', ['userId'])
    .index('by_handle', ['handle'])
    .index('by_image_storage_id', ['imageStorageId']),

  // Friends and friend requests. Each pair of users has two documents, one from
  // each side, which are always created, changed and deleted together
  friends: defineTable({
    // Better Auth user ID (identity.subject)
    userId: v.string(),
    // Better Auth user ID of the other person
    friendId: v.string(),
    // `requested` when userId sent the request, and `received` when friendId did
    status: v.union(v.literal('requested'), v.literal('received'), v.literal('friends'))
  })
    .index('by_user_and_friend', ['userId', 'friendId'])
    .index('by_user_and_status', ['userId', 'status']),

  // Private chats between two people. Created with the first message
  conversations: defineTable({
    // Better Auth user ID (identity.subject) of the person who wrote first. The other one accepts or declines
    starterId: v.string(),
    // Starts as `accepted` between friends
    status: v.union(v.literal('waiting'), v.literal('accepted'), v.literal('declined'))
  }),

  // The two people in a conversation, with a document each
  conversationMembers: defineTable({
    conversationId: v.id('conversations'),
    // Better Auth user ID (identity.subject)
    userId: v.string(),
    // Better Auth user ID of the other person
    otherId: v.string(),
    // Whether the user declined the conversation, which takes it out of their list
    hidden: v.boolean(),
    lastMessageAt: v.number(),
    // How many of the other person's messages the user hasn't read
    unreadCount: v.number()
  })
    .index('by_user_and_other', ['userId', 'otherId'])
    .index('by_conversation_and_user', ['conversationId', 'userId'])
    .index('by_user_and_hidden_and_last_message_at', ['userId', 'hidden', 'lastMessageAt'])
    .index('by_user_and_unread_count', ['userId', 'unreadCount']),

  messages: defineTable({
    conversationId: v.id('conversations'),
    // Better Auth user ID (identity.subject)
    authorId: v.string(),
    // Plain text
    text: v.string()
  })
    .index('by_conversation', ['conversationId']),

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
    // Plain text, shown to people when they ask to join. Unset means none
    joinMessage: v.optional(v.string()),
    // Includes the owner. Unset means DEFAULT_MAX_PARTICIPANTS
    maxParticipants: v.optional(v.number()),
    // The owner plus the pod's podMembers. Unset means only the owner
    participantCount: v.optional(v.number()),
    // Up to MAX_TAGS, normalized with normalizeTag. Unset means none
    tags: v.optional(v.array(v.string())),
    // For search and the Discover page, and unset for drafts. See podSearchFields
    searchTitle: v.optional(v.string()),
    searchText: v.optional(v.string()),
    isFull: v.optional(v.boolean())
  })
    .index('by_owner_and_status', ['ownerId', 'status'])
    .index('by_status', ['status'])
    .index('by_status_and_full', ['status', 'isFull'])
    .searchIndex('search_title', { searchField: 'searchTitle', filterFields: ['status', 'isFull'] })
    .searchIndex('search_text', { searchField: 'searchText', filterFields: ['status', 'isFull'] }),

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

  // People waiting for a pod's owner or moderators to let them in. Deleted when they join, cancel or are declined
  podJoinRequests: defineTable({
    podId: v.id('pods'),
    // Better Auth user ID (identity.subject)
    userId: v.string(),
    // Plain text for those who can accept them. Unset when they wrote nothing
    message: v.optional(v.string())
  })
    // In the order they asked
    .index('by_pod', ['podId'])
    .index('by_pod_and_user', ['podId', 'userId']),

  // Links that let people join a pod without asking. Most are for one person, even in a full pod, and
  // are deleted when used. A pod can also have a reusable one, which works while the pod has room
  podInvites: defineTable({
    podId: v.id('pods'),
    // Better Auth user ID (identity.subject). The link only works while they can invite people
    creatorId: v.string(),
    // The secret part of the link
    code: v.string(),
    // Unset means false
    reusable: v.optional(v.boolean())
  })
    .index('by_code', ['code'])
    .index('by_pod_and_reusable', ['podId', 'reusable'])
    .index('by_pod_and_creator', ['podId', 'creatorId']),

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
    .index('by_pod', ['podId'])
    .index('by_author', ['authorId']),

  // What participants write under a post
  comments: defineTable({
    // The post's pod
    podId: v.id('pods'),
    postId: v.id('posts'),
    // Better Auth user ID (identity.subject)
    authorId: v.string(),
    // Markdown
    text: v.string()
  })
    .index('by_pod', ['podId'])
    .index('by_post', ['postId'])
    .index('by_post_and_author', ['postId', 'authorId']),

  // What happened in a user's pods. Each person who is told has their own document
  notifications: defineTable({
    // Better Auth user ID (identity.subject) of the person who is told
    userId: v.string(),
    type: v.union(v.literal('post'), v.literal('comment'), v.literal('join'), v.literal('joinRequest'), v.literal('accepted'), v.literal('moderator'), v.literal('removed'), v.literal('podDeleted')),
    // Better Auth user ID of the person who did it
    actorId: v.string(),
    // Unset for `podDeleted`. The others are deleted with their pod
    podId: v.optional(v.id('pods')),
    // Only for `post` and `comment`. Deleted with its post
    postId: v.optional(v.id('posts')),
    // Only for `comment`. Deleted with its comment
    commentId: v.optional(v.id('comments')),
    // Only for `podDeleted`. The others show the pod's current title
    podTitle: v.optional(v.string()),
    // Unset until the user clicks or taps it
    seenAt: v.optional(v.number())
  })
    .index('by_user', ['userId'])
    .index('by_user_and_seen_at', ['userId', 'seenAt'])
    .index('by_pod', ['podId'])
    .index('by_post', ['postId'])
    .index('by_comment', ['commentId'])
    .index('by_seen_at', ['seenAt']),

  // The phones that get a user's push notifications. Deleted when they log out or uninstall the app
  pushTokens: defineTable({
    // Better Auth user ID (identity.subject)
    userId: v.string(),
    // Given by Expo to the app on one phone. Only one user has it
    token: v.string()
  })
    .index('by_user', ['userId'])
    .index('by_token', ['token']),

  // Images uploaded for a pod: its own image, and those in its description, posts and comments
  podImages: defineTable({
    podId: v.id('pods'),
    storageId: v.id('_storage'),
    // As it appears in the Markdown
    url: v.string(),
    // Set while nothing in the pod uses the image. See deleteUnusedImages
    unusedSince: v.optional(v.number())
  })
    .index('by_pod_and_url', ['podId', 'url'])
    .index('by_storage_id', ['storageId'])
    .index('by_unused_since', ['unusedSince']),

  // Which posts and comments have an image. The pod's own image and description aren't in here
  imageUses: defineTable({
    imageId: v.id('podImages'),
    podId: v.id('pods'),
    postId: v.id('posts'),
    // Unset when the image is in the post itself
    commentId: v.optional(v.id('comments'))
  })
    .index('by_image', ['imageId'])
    .index('by_pod', ['podId'])
    .index('by_post_and_comment', ['postId', 'commentId']),

  // The correctly spelled words, in order and packed together. See scripts/loadDictionary.ts,
  // which fills this table and the next one
  dictionaryWords: defineTable({
    // The first word, without accents
    start: v.string(),
    // See packWords
    words: v.string()
  })
    .index('by_start', ['start']),

  // Words to suggest, the most common ones first
  dictionarySuggestions: defineTable({
    // What the words start with, without accents. It is as short as it can be while having all of
    // the words that start with it. Shorter ones have documents too, with only the most common words
    prefix: v.string(),
    words: v.array(v.object({
      word: v.string(),
      languages: v.array(v.union(v.literal('en'), v.literal('pt')))
    }))
  })
    .index('by_prefix', ['prefix'])
})
