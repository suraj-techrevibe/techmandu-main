import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Teach tailwind-merge our design tokens (tailwind.config.ts), otherwise it
// mistakes `text-display-lg` for a colour and drops it next to `text-ink-900`.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: ['display-2xl', 'display-xl', 'display-lg', 'title-lg', 'title', 'body-lg', 'body', 'small', 'micro'] }],
      shadow: [{ shadow: ['e1', 'e2', 'e3', 'e4', 'focus', 'focus-danger', 'glow-flame', 'glow-brand'] }],
      rounded: [{ rounded: ['control', 'card', 'sheet'] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
