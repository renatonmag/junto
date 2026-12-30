import { type ClassValue, clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// The weight classes set the font family (see global.css), so they replace
// font-sans and font-mono, and the other way around
const twMerge = extendTailwindMerge({
  extend: {
    conflictingClassGroups: {
      'font-weight': ['font-family'],
      'font-family': ['font-weight'],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
