import type { Song } from '../types';

/**
 * Persistencia local por sala.
 *
 * Hoy la sala vive en el navegador (localStorage) para que el prototipo
 * funcione sin servidor. La arquitectura está preparada para tiempo real:
 * ver `realtime.ts` y el README. Los MP3 subidos usan URLs `blob:` que
 * mueren al recargar, así que no se persisten.
 */

const key = (room: string) => `orbita:${room}:queue`;

export function loadQueue(room: string): Song[] {
  try {
    const raw = localStorage.getItem(key(room));
    if (!raw) return [];
    const songs = JSON.parse(raw) as Song[];
    return songs.filter((s) => s.audioUrl && !s.audioUrl.startsWith('blob:'));
  } catch {
    return [];
  }
}

export function saveQueue(room: string, queue: Song[]): void {
  try {
    localStorage.setItem(
      key(room),
      JSON.stringify(queue.filter((s) => !s.audioUrl.startsWith('blob:'))),
    );
  } catch {
    // Almacenamiento lleno o bloqueado: la fiesta sigue en memoria.
  }
}

export function roomFromUrl(): string | null {
  const room = new URLSearchParams(window.location.search).get('sala');
  return room ? room.toUpperCase().slice(0, 8) : null;
}
