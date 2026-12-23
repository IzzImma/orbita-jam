import { describe, expect, it } from 'vitest';
import { addSong, makeRoomCode, nextSong, sortByGravity, toggleVote } from './queue';
import type { Song } from '../types';

function song(id: string, votes: number, createdAt: number): Song {
  return {
    id,
    title: `Canción ${id}`,
    artist: 'Artista',
    audioUrl: `https://example.com/${id}.m4a`,
    addedBy: 'imma',
    votes,
    source: 'search',
    createdAt,
  };
}

describe('cola con gravedad', () => {
  it('la más votada suena antes', () => {
    const queue = [song('a', 1, 1), song('b', 5, 2), song('c', 3, 3)];
    expect(sortByGravity(queue).map((s) => s.id)).toEqual(['b', 'c', 'a']);
  });

  it('a igualdad de votos manda la que entró primero', () => {
    const queue = [song('b', 2, 20), song('a', 2, 10)];
    expect(sortByGravity(queue).map((s) => s.id)).toEqual(['a', 'b']);
  });

  it('no añade duplicados', () => {
    const queue = [song('a', 0, 1)];
    expect(addSong(queue, song('a', 0, 2))).toHaveLength(1);
  });

  it('votar suma y volver a tocar retira el voto', () => {
    const queue = [song('a', 0, 1)];
    const voted = toggleVote(queue, new Set(), 'a');
    expect(voted.queue[0].votes).toBe(1);
    expect(voted.votedIds.has('a')).toBe(true);
    const unvoted = toggleVote(voted.queue, voted.votedIds, 'a');
    expect(unvoted.queue[0].votes).toBe(0);
    expect(unvoted.votedIds.has('a')).toBe(false);
  });

  it('la siguiente excluye las que ya están en los platos', () => {
    const queue = [song('a', 9, 1), song('b', 1, 2)];
    expect(nextSong(queue, new Set(['a']))?.id).toBe('b');
    expect(nextSong([], new Set())).toBeNull();
  });

  it('el código de sala tiene 4 caracteres sin confusión', () => {
    const code = makeRoomCode(() => 0);
    expect(code).toHaveLength(4);
    expect(code).not.toMatch(/[01OIL]/);
  });
});
