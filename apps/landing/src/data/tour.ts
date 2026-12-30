export interface TourStep {
  // On the tab
  label: string
  // Next to the demo
  statement: string
  detail: string
  // The part of the demo that lights up: a `data-target` in TourApp. Without one, the popover is in the middle
  target?: string
  // Same words as the tour in apps/web/app/composables/useTour.ts; keep them in sync
  title: string
  description: string
}

export const tourSteps: TourStep[] = [
  {
    label: 'Welcome',
    statement: 'It\'s free to create and join any pod. Everybody has a voice.',
    detail: 'A pod can have from 2 to 10 people, so everyone gets to know everyone.',
    title: 'Welcome to Juntô',
    description: 'People meet here in groups called pods. A pod can be about anything. Here is a quick look around.'
  },
  {
    label: 'Find a pod',
    statement: 'Search for something you like, and see which pods still have room for you.',
    detail: 'You can add a message when you ask to join. The pod\'s owner or a moderator reads it before accepting you.',
    target: 'discover',
    title: 'Find a pod',
    description: 'Search for a topic you like, and ask to join.'
  },
  {
    label: 'Start your own',
    statement: 'Nobody has a pod about your favourite thing yet? Be the one who starts it.',
    detail: 'Give it a name, a description and a few tags. If you stop halfway, it waits for you in your drafts.',
    target: 'create-pod',
    title: 'Or start your own',
    description: 'Pick a subject, and invite people or let them find you.'
  },
  {
    label: 'Interact',
    statement: 'Ask a question, share a picture, or plan the next time you meet.',
    detail: 'Everyone in the pod can read your post and comment on it.',
    target: 'my-pods',
    title: 'Your pods',
    description: 'The pods you created and joined are here. Open one to read and write posts.'
  },
  {
    label: 'Send a message',
    statement: 'Met someone you get along with? Write to them, just the two of you.',
    detail: 'You don\'t have to be friends first. If someone new writes to you, you choose whether to accept the conversation.',
    target: 'checklist',
    title: 'Your first steps',
    description: 'These tick themselves off as you go. To see this tour again, choose "Show me around" in your account menu.'
  }
]
