export interface Pod {
  title: string
  description: string
  // Including the owner
  members: number
  // From 2 to 10, as in the web app
  maxMembers: number
}

// The first ones are on the page from the start. Each click on "Create a pod" adds the next one
export const INITIAL_PODS = 3

export const pods: Pod[] = [
  { title: 'Holy grounds', description: 'Bible study over good coffee, one chapter a week.', members: 5, maxMembers: 8 },
  { title: 'Plot twisters', description: 'Creative writing prompts, drafts and kind feedback.', members: 4, maxMembers: 6 },
  { title: 'The hive mind', description: 'Apiculture for beginners and seasoned beekeepers.', members: 3, maxMembers: 5 },
  { title: 'Sore winners', description: 'Fitness buddies who notice when you skip leg day.', members: 6, maxMembers: 10 },
  { title: 'One more level', description: 'Gaming nights that were meant to end an hour ago.', members: 4, maxMembers: 5 },
  { title: 'Space cadets', description: 'Astronomy geeks with telescopes and no bedtime.', members: 3, maxMembers: 7 },
  { title: 'Smash that subscribe', description: 'YouTube creators swapping ideas, edits and thumbnails.', members: 2, maxMembers: 4 },
  { title: 'Sunday sourdough', description: 'Swap starters, compare crumbs and eat the failures.', members: 4, maxMembers: 6 },
  { title: 'Slow readers', description: 'One novel a month, no guilt about the last chapter.', members: 5, maxMembers: 8 },
  { title: 'First 5K', description: 'Learning to run together, at the pace of the slowest.', members: 6, maxMembers: 10 },
  { title: 'Film camera club', description: 'One roll a month, then we share every frame.', members: 2, maxMembers: 4 },
  { title: 'Balcony gardeners', description: 'Tomatoes, herbs and very small spaces.', members: 5, maxMembers: 7 },
  { title: 'Portuguese over coffee', description: 'Relaxed conversation practice for all levels.', members: 3, maxMembers: 6 },
  { title: 'Bedroom producers', description: 'Trade unfinished tracks and finally finish them.', members: 4, maxMembers: 5 }
]
