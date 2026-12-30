import { DarkTheme, type Theme } from 'expo-router/react-navigation'

// Same values as global.css, as hex because React Native doesn't support oklch.
// Only for places that can't use class names
export const colors = {
  background: '#090b0c',
  foreground: '#f9fbfb',
  card: '#161b1d',
  cardForeground: '#f9fbfb',
  popover: '#161b1d',
  popoverForeground: '#f9fbfb',
  primary: '#e3e7e8',
  primaryForeground: '#161b1d',
  secondary: '#22292b',
  secondaryForeground: '#f9fbfb',
  muted: '#22292b',
  mutedForeground: '#9ca8ab',
  accent: '#22292b',
  accentForeground: '#f9fbfb',
  destructive: '#ff6467',
  border: 'rgba(255, 255, 255, 0.1)',
  input: 'rgba(255, 255, 255, 0.15)',
  ring: '#67787c',
} as const

export const navigationTheme: Theme = {
  ...DarkTheme,
  colors: {
    background: colors.background,
    border: colors.border,
    card: colors.card,
    notification: colors.destructive,
    primary: colors.primary,
    text: colors.foreground,
  },
}
