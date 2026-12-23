import type { Song } from '../types';

/**
 * Búsqueda de canciones con la API pública de iTunes Search.
 *
 * Devuelve metadatos y el avance legal de 30 segundos (`previewUrl`),
 * que sí puede sonar y mezclarse dentro de la app. La canción entera
 * solo suena si la persona sube su propio MP3: ninguna plataforma de
 * streaming permite mezclar su audio desde otra app.
 */

interface ItunesTrack {
  trackId: number;
  trackName: string;
  artistName: string;
  previewUrl?: string;
  artworkUrl100?: string;
  trackTimeMillis?: number;
}

export async function searchSongs(term: string, addedBy: string): Promise<Song[]> {
  const url =
    'https://itunes.apple.com/search?' +
    new URLSearchParams({ term, media: 'music', entity: 'song', limit: '12' }).toString();
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Búsqueda fallida (${res.status})`);
  const data = (await res.json()) as { results: ItunesTrack[] };
  return data.results
    .filter((t) => Boolean(t.previewUrl))
    .map((t) => ({
      id: `itunes-${t.trackId}`,
      title: t.trackName,
      artist: t.artistName,
      audioUrl: t.previewUrl as string,
      artworkUrl: t.artworkUrl100,
      addedBy,
      votes: 0,
      source: 'search' as const,
      durationSec: 30,
      createdAt: Date.now(),
    }));
}
