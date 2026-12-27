export type DialItem = {
  title: string;
  /** Follows the bold title. Around 40 characters keeps it to two or three lines. */
  text: string;
};

/** Edit this list to change the menu. Any length works; numbers are generated. */
export const ITEMS: DialItem[] = [
  { title: 'Dawn', text: 'brightens slowly, before the alarm.' },
  { title: 'Focus', text: 'cool, steady light for close work.' },
  { title: 'Linger', text: 'stays low while you finish the page.' },
  { title: 'Dusk', text: 'follows the sun down on its own.' },
  { title: 'Hush', text: 'one tap and the room rests.' },
  { title: 'Away', text: 'keeps a window lit for you.' },
  { title: 'Night', text: 'just enough to find the door.' },
];

export const INITIAL_INDEX = 2;

export const BRAND = 'NOOK';
export const FOOTER = {
  label: 'Made by',
  name: 'developermill',
  note: 'Seven settings for one quiet lamp.',
};
