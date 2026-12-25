import { z } from 'zod'

const email = z.email('Enter a valid email address.')

// Same limits as Better Auth's defaults
const newPassword = z.string()
  .min(8, 'Use at least 8 characters.')
  .max(128, 'Use at most 128 characters.')

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password.')
})

export const signUpSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name.'),
  email,
  password: newPassword,
  confirmPassword: z.string()
}).refine(form => form.password === form.confirmPassword, {
  path: ['confirmPassword'],
  message: 'Passwords do not match.'
})

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password.'),
  newPassword,
  confirmPassword: z.string()
}).refine(form => form.newPassword === form.confirmPassword, {
  path: ['confirmPassword'],
  message: 'Passwords do not match.'
})
