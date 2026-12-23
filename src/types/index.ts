/** Una canción dentro de la sala. */
export interface Song {
  id: string;
  title: string;
  artist: string;
  /** URL de audio que suena dentro de la app (avance legal de 30 s o MP3 propio). */
  audioUrl: string;
  artworkUrl?: string;
  /** Quién la puso en la cola. */
  addedBy: string;
  votes: number;
  /** Origen: búsqueda (avance) o archivo propio (canción entera). */
  source: 'search' | 'upload';
  /** Duración en segundos, si se conoce. */
  durationSec?: number;
  createdAt: number;
}

export type View = 'fiesta' | 'dj' | 'sinte' | 'presentacion';

export type DeckId = 'A' | 'B';
