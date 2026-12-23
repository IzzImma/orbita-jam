import type { Song } from '../types';

/**
 * Contrato de tiempo real (siguiente paso, documentado en el README).
 *
 * La cola y los votos ya son funciones puras (`queue.ts`), así que pasar
 * a sala compartida de verdad es conectar esta interfaz a un backend con
 * WebSockets (p. ej. Supabase Realtime, PartyKit o un servidor propio):
 * cada cliente emite eventos y todos aplican la misma lógica pura.
 */
export type RoomEvent =
  | { type: 'song:add'; song: Song }
  | { type: 'song:vote'; id: string; delta: 1 | -1 }
  | { type: 'song:remove'; id: string }
  | { type: 'deck:load'; deck: 'A' | 'B'; songId: string };

export interface RoomTransport {
  join(roomCode: string, onEvent: (event: RoomEvent) => void): () => void;
  send(roomCode: string, event: RoomEvent): void;
}
