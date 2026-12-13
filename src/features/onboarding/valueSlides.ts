export interface ValueSlide {
  key: string;
  eyebrow: string;
  title: string;
  body: string;
}

export const VALUE_SLIDES: ValueSlide[] = [
  {
    key: 'speak',
    eyebrow: 'Log in 5 seconds',
    title: 'Just say what you ate',
    body: 'Hold the mic, say “two eggs, toast and a coffee”, and VoiceMacros works out the calories, protein, carbs and fat.',
  },
  {
    key: 'confirm',
    eyebrow: 'You stay in control',
    title: 'Check it, tweak it, save it',
    body: 'Every meal lands on an editable card first, so the numbers in your log are always the ones you agreed to.',
  },
  {
    key: 'protein',
    eyebrow: 'Hit your numbers',
    title: 'Protein and calories at a glance',
    body: 'Two rings show exactly how much is left today. Re-log your usual meals with one tap from Saved Staples.',
  },
];
