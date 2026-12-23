import { useState } from 'react';
import { searchSongs } from '../lib/itunes';
import type { Song } from '../types';

interface Props {
  addedBy: string;
  onAdd: (song: Song) => void;
}

/** Buscar por nombre (avance de 30 s) o subir un MP3 propio (canción entera). */
export function SearchPanel({ addedBy, onAdd }: Props) {
  const [term, setTerm] = useState('');
  const [results, setResults] = useState<Song[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [notice, setNotice] = useState('');

  async function runSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!term.trim()) return;
    setStatus('loading');
    setNotice('');
    try {
      setResults(await searchSongs(term.trim(), addedBy));
      setStatus('idle');
    } catch {
      setStatus('error');
    }
  }

  function add(song: Song) {
    onAdd({ ...song, createdAt: Date.now() });
    setNotice(`«${song.title}» entró en la órbita.`);
  }

  function upload(file: File | undefined) {
    if (!file) return;
    const title = file.name.replace(/\.[^.]+$/, '');
    onAdd({
      id: `upload-${Date.now()}`,
      title,
      artist: 'Tu archivo',
      audioUrl: URL.createObjectURL(file),
      addedBy,
      votes: 0,
      source: 'upload',
      createdAt: Date.now(),
    });
    setNotice(`«${title}» entró en la órbita, entera.`);
  }

  return (
    <section className="card" aria-label="Añadir canciones">
      <h2>Añade una canción</h2>
      <form className="search-row" onSubmit={runSearch}>
        <input
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="Busca por nombre o artista"
          aria-label="Buscar canción"
        />
        <button type="submit" className="btn btn-primary" disabled={status === 'loading'}>
          {status === 'loading' ? 'Buscando…' : 'Buscar'}
        </button>
      </form>
      <p className="hint">
        La búsqueda pone el avance legal de 30 segundos, que sí suena y se mezcla aquí dentro.
      </p>
      <label className="btn btn-ghost upload">
        Sube tu MP3 · canción entera
        <input
          type="file"
          accept="audio/*"
          hidden
          onChange={(e) => upload(e.target.files?.[0])}
        />
      </label>
      {status === 'error' && <p className="error">La búsqueda falló. Prueba otra vez.</p>}
      {notice && <p className="notice" role="status">{notice}</p>}
      <ul className="results">
        {results.map((song) => (
          <li key={song.id}>
            {song.artworkUrl && <img src={song.artworkUrl} alt="" width={44} height={44} />}
            <div className="song-meta">
              <strong>{song.title}</strong>
              <span>{song.artist}</span>
            </div>
            <button type="button" className="btn btn-small" onClick={() => add(song)}>
              Añadir
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
