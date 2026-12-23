import type { Song } from '../types';

/**
 * Lógica pura de la cola compartida.
 *
 * La idea de órbita☾: los votos son gravedad. La canción con más votos
 * cae al centro de la órbita y suena antes. A igualdad de votos manda
 * la que entró primero, para que nadie se cuele.
 */

export function addSong(queue: Song[], song: Song): Song[] {
  if (queue.some((s) => s.id === song.id)) return queue;
  return [...queue, song];
}

export function removeSong(queue: Song[], id: string): Song[] {
  return queue.filter((s) => s.id !== id);
}

/** Vota o retira el voto. Devuelve también si el voto quedó puesto. */
export function toggleVote(
  queue: Song[],
  votedIds: ReadonlySet<string>,
  id: string,
): { queue: Song[]; votedIds: Set<string> } {
  const nextVoted = new Set(votedIds);
  const delta = nextVoted.has(id) ? -1 : 1;
  if (delta === 1) nextVoted.add(id);
  else nextVoted.delete(id);
  return {
    queue: queue.map((s) =>
      s.id === id ? { ...s, votes: Math.max(0, s.votes + delta) } : s,
    ),
    votedIds: nextVoted,
  };
}

/** Orden de gravedad: más votos primero; empate, la más antigua primero. */
export function sortByGravity(queue: Song[]): Song[] {
  return [...queue].sort((a, b) => b.votes - a.votes || a.createdAt - b.createdAt);
}

/** La siguiente en sonar: la de más gravedad que no esté ya en un plato. */
export function nextSong(queue: Song[], excludeIds: ReadonlySet<string> = new Set()): Song | null {
  return sortByGravity(queue).find((s) => !excludeIds.has(s.id)) ?? null;
}

export function totalVotes(queue: Song[]): number {
  return queue.reduce((sum, s) => sum + s.votes, 0);
}

/** Código de sala corto y fácil de dictar, sin caracteres confusos. */
export function makeRoomCode(random: () => number = Math.random): string {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 4 }, () => alphabet[Math.floor(random() * alphabet.length)]).join('');
}
