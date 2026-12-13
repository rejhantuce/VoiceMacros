import type { Href } from 'expo-router';

export interface MenuItem {
  key: string;
  label: string;
  description: string;
  /** Short glyph shown in the item's badge. Text only, so no icon font is needed. */
  glyph: string;
  href: Href;
}

export const MENU_SECTIONS: readonly { title: string; items: readonly MenuItem[] }[] = [
  {
    title: 'Meals',
    items: [
      { key: 'today', label: 'Today', description: 'Rings and today’s log', glyph: '◎', href: '/' },
      { key: 'saved', label: 'Saved meals', description: 'One-tap re-log', glyph: '↻', href: '/saved-meals' },
      { key: 'favourites', label: 'Favourite meals', description: 'Your starred meals', glyph: '★', href: '/favourites' },
      {
        key: 'efficient',
        label: 'Most efficient meals',
        description: 'Most protein per calorie',
        glyph: '⚡',
        href: '/efficient-meals',
      },
    ],
  },
  {
    title: 'Settings',
    items: [{ key: 'goals', label: 'Goals & targets', description: 'Bulk, cut, maintain', glyph: '◆', href: '/goals' }],
  },
];
