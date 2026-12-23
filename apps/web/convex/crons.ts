import { cronJobs } from 'convex/server'
import { internal } from './_generated/api'

const crons = cronJobs()
crons.interval('delete unused images', { hours: 24 }, internal.pods.deleteUnusedImages, {})

export default crons
