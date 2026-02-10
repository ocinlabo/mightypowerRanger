
export enum CharacterRole {
  RANGER = 'RANGER',
  VILLAIN = 'VILLAIN'
}

export interface CharacterOption {
  id: string;
  name: string;
  role: CharacterRole;
  description: string;
}

export type AppStatus = 'IDLE' | 'GENERATING' | 'EDITING' | 'ERROR';

export interface GeneratedResult {
  imageUrl: string;
  prompt: string;
}
