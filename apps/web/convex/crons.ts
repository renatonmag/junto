import { cronJobs } from 'convex/server'
import { internal } from './_generated/api'

const crons = cronJobs()
crons.interval('delete unused images', { hours: 24 }, internal.pods.deleteUnusedImages, {})
crons.interval('delete old notifications', { hours: 24 }, internal.notifications.deleteOldNotifications, {})

export default crons
