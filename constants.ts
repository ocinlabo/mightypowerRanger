
import { CharacterRole, CharacterOption } from './types';

export const CHARACTER_OPTIONS: CharacterOption[] = [
  // Rangers
  { id: 'red_ranger', name: 'Red Ranger (Jason Lee Scott)', role: CharacterRole.RANGER, description: 'The leader with Tyrannosaurus power.' },
  { id: 'pink_ranger', name: 'Pink Ranger (Kimberly Hart)', role: CharacterRole.RANGER, description: 'The graceful Pterodactyl warrior.' },
  { id: 'blue_ranger', name: 'Blue Ranger (Billy Cranston)', role: CharacterRole.RANGER, description: 'The brilliant Triceratops mind.' },
  { id: 'black_ranger', name: 'Black Ranger (Zack Taylor)', role: CharacterRole.RANGER, description: 'The rhythmic Mastodon fighter.' },
  { id: 'yellow_ranger', name: 'Yellow Ranger (Trini Kwan)', role: CharacterRole.RANGER, description: 'The agile Sabertooth Tiger expert.' },
  { id: 'white_ranger', name: 'White Ranger (Tommy Oliver)', role: CharacterRole.RANGER, description: 'The legendary Tigerzord master.' },
  
  // Villains
  { id: 'lord_zedd', name: 'Lord Zedd', role: CharacterRole.VILLAIN, description: 'The Emperor of Evil.' },
  { id: 'rita_repulsa', name: 'Rita Repulsa', role: CharacterRole.VILLAIN, description: 'The Empress of Evil.' },
  { id: 'goldar', name: 'Goldar', role: CharacterRole.VILLAIN, description: 'The ruthless golden warrior.' },
  { id: 'scorpina', name: 'Scorpina', role: CharacterRole.VILLAIN, description: 'The stinging assassin.' },
  { id: 'putty_patrol', name: 'Putty Patrol', role: CharacterRole.VILLAIN, description: 'The expandable clay soldiers.' },
];
