import { Controls } from './input.js';

// Players are a list from day one, so co-op (companion birds) can join later without a rewrite.
// Solo for now: one player, Garuda.
export const players = [
  { id: 0, hero: 'garuda', controls: new Controls(0) },
];
