// How each habit icon looks: a line icon (lucide-react) and the color of its
// circle. The names come from ICONS in backend/src/habits/habitOptions.mjs,
// which the backend checks; add a name there and here together.

import {
  Apple, Bike, BookOpen, Brain, Check, CigaretteOff, Code, Coffee, Drum, Dumbbell, Flower2,
  Footprints, Guitar, Headphones, Heart, Moon, Mountain, Music, Palette, PawPrint, PenLine,
  Phone, PhoneOff, PiggyBank, Pill, Salad, Sparkles, Sprout, Star, Sunrise, Droplet, Waves,
} from 'lucide-react'

// Soft circle color + icon color, light mode.
const HUES = {
  blue: ['#e3efff', '#2f6fdf'],
  teal: ['#ddf5f1', '#11897a'],
  green: ['#e2f6e7', '#22964a'],
  yellow: ['#fff4d6', '#c28a00'],
  orange: ['#ffeadb', '#e0661d'],
  red: ['#ffe4e4', '#d93f3f'],
  pink: ['#ffe5f1', '#d0407e'],
  purple: ['#efe8ff', '#7148d6'],
}

const ICONS = {
  check: [Check, 'green'],
  water: [Droplet, 'blue'],
  run: [Footprints, 'orange'],
  bike: [Bike, 'teal'],
  swim: [Waves, 'blue'],
  meditate: [Flower2, 'purple'],
  strength: [Dumbbell, 'red'],
  sleep: [Moon, 'purple'],
  read: [BookOpen, 'orange'],
  write: [PenLine, 'blue'],
  learn: [Brain, 'pink'],
  code: [Code, 'teal'],
  music: [Music, 'pink'],
  guitar: [Guitar, 'orange'],
  drums: [Drum, 'red'],
  listen: [Headphones, 'purple'],
  'eat-well': [Salad, 'green'],
  fruit: [Apple, 'red'],
  coffee: [Coffee, 'orange'],
  'no-smoking': [CigaretteOff, 'teal'],
  meds: [Pill, 'blue'],
  tidy: [Sparkles, 'yellow'],
  grow: [Sprout, 'green'],
  outdoors: [Mountain, 'teal'],
  save: [PiggyBank, 'pink'],
  call: [Phone, 'green'],
  'no-phone': [PhoneOff, 'red'],
  morning: [Sunrise, 'yellow'],
  love: [Heart, 'red'],
  pet: [PawPrint, 'orange'],
  create: [Palette, 'purple'],
  star: [Star, 'yellow'],
}

// { Icon, background, color } for a name. Unknown names (habits saved
// before this icon set) get the check icon.
export function habitIcon(name) {
  const [Icon, hue] = ICONS[name] ?? ICONS.check
  const [background, color] = HUES[hue]
  return { Icon, background, color }
}
