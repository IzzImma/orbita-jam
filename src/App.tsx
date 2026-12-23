import { useEffect, useMemo, useRef, useState } from 'react';
import { Deck, type DeckHandle } from './components/Deck';
import { OrbitQueue } from './components/OrbitQueue';
import { Presentation } from './components/Presentation';
import { SearchPanel } from './components/SearchPanel';
import { SynthPads } from './components/SynthPads';
import { addSong, makeRoomCode, nextSong, removeSong, toggleVote, totalVotes } from './lib/queue';
import { loadQueue, roomFromUrl, saveQueue } from './lib/storage';
import type { DeckId, Song, View } from './types';

const NAV: { id: View; label: string }[] = [
  { id: 'fiesta', label: 'Fiesta' },
  { id: 'dj', label: 'Mezcla DJ' },
  { id: 'sinte', label: 'Sintetizador' },
  { id: 'presentacion', label: 'Presentación' },
];

/**
 * órbita☾ by imma.
 * Cola compartida con votos (gravedad), platos A/B con las canciones
 * que pone la sala y sintetizador encima. Todo desde el móvil.
 */
export default function App() {
  const [view, setView] = useState<View>('fiesta');
  const [room] = useState(() => roomFromUrl() ?? makeRoomCode());
  const [queue, setQueue] = useState<Song[]>(() => loadQueue(room));
  const [votedIds, setVotedIds] = useState<ReadonlySet<string>>(new Set());
  const [deckA, setDeckA] = useState<Song | null>(null);
  const [deckB, setDeckB] = useState<Song | null>(null);
  const [crossfader, setCrossfader] = useState(0); // 0 = A, 1 = B
  const [notice, setNotice] = useState('');
  const deckARef = useRef<DeckHandle>(null);
  const deckBRef = useRef<DeckHandle>(null);
  const fadeRef = useRef<number | null>(null);

  useEffect(() => saveQueue(room, queue), [room, queue]);

  const metrics = useMemo(
    () => ({ songs: queue.length, votes: totalVotes(queue) }),
    [queue],
  );

  function handleAdd(song: Song) {
    setQueue((current) => addSong(current, { ...song, votes: Math.max(1, song.votes) }));
    setVotedIds((current) => new Set(current).add(song.id));
  }

  function handleVote(id: string) {
    setQueue((current) => {
      const result = toggleVote(current, votedIds, id);
      setVotedIds(result.votedIds);
      return result.queue;
    });
  }

  function loadDeck(deck: DeckId, song: Song) {
    if (deck === 'A') setDeckA(song);
    else setDeckB(song);
    setView('dj');
  }

  /** Fundido automático de 4 segundos hacia el otro plato. */
  function autoMix() {
    const toB = crossfader < 0.5;
    const targetSong = toB ? deckB : deckA;
    if (!targetSong) {
      const suggestion = nextSong(
        queue,
        new Set([deckA?.id, deckB?.id].filter(Boolean) as string[]),
      );
      if (suggestion) {
        if (toB) setDeckB(suggestion);
        else setDeckA(suggestion);
        setNotice(`Cargué «${suggestion.title}» en el plato ${toB ? 'B' : 'A'}. Dale otra vez.`);
      } else {
        setNotice('Añade canciones a la órbita primero.');
      }
      return;
    }
    (toB ? deckBRef : deckARef).current?.play();
    const from = crossfader;
    const to = toB ? 1 : 0;
    const start = performance.now();
    if (fadeRef.current) cancelAnimationFrame(fadeRef.current);
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 4000);
      setCrossfader(from + (to - from) * t);
      if (t < 1) fadeRef.current = requestAnimationFrame(step);
      else (toB ? deckARef : deckBRef).current?.pause();
    };
    fadeRef.current = requestAnimationFrame(step);
  }

  async function shareRoom() {
    const url = `${window.location.origin}${window.location.pathname}?sala=${room}`;
    try {
      await navigator.clipboard.writeText(url);
      setNotice(`Enlace de la sala ${room} copiado. Pásalo a tus amigos.`);
    } catch {
      setNotice(`Tu sala es ${room}. Comparte el enlace con ?sala=${room}`);
    }
  }

  function copySetlist() {
    const text = queue
      .map((s, i) => `${i + 1}. ${s.title} — ${s.artist} (${s.votes} votos)`)
      .join('\n');
    void navigator.clipboard
      .writeText(`órbita☾ · sala ${room}\n${text}`)
      .then(() => setNotice('Lista de la noche copiada.'))
      .catch(() => setNotice('No se pudo copiar la lista.'));
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>órbita☾</h1>
          <p>by imma · la jam que pincha la sala entera</p>
        </div>
        <div className="room-box">
          <span>Sala {room}</span>
          <span>
            {metrics.songs} canciones · {metrics.votes} votos
          </span>
        </div>
      </header>

      <main>
        {view === 'fiesta' && (
          <>
            <SearchPanel addedBy="imma" onAdd={handleAdd} />
            <OrbitQueue
              queue={queue}
              votedIds={votedIds}
              onVote={handleVote}
              onLoadDeck={loadDeck}
              onRemove={(id) => setQueue((current) => removeSong(current, id))}
            />
            <section className="card">
              <h2>Tu sala</h2>
              <p className="hint">
                Comparte el enlace y que cada amigo añada y vote. Sin registro.
              </p>
              <div className="row-actions">
                <button type="button" className="btn btn-primary" onClick={() => void shareRoom()}>
                  Compartir sala
                </button>
                <button type="button" className="btn" onClick={copySetlist} disabled={!queue.length}>
                  Copiar lista de la noche
                </button>
              </div>
            </section>
          </>
        )}

        {/* Los platos quedan montados para que la música no se pare al cambiar de vista. */}
        <div hidden={view !== 'dj'}>
          <Deck
            ref={deckARef}
            deck="A"
            song={deckA}
            queue={queue}
            volume={1 - crossfader}
            onSelect={setDeckA}
          />
          <section className="card crossfader" aria-label="Crossfader">
            <div className="cross-labels">
              <span>Plato A</span>
              <span>Plato B</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={crossfader}
              aria-label="Crossfader entre plato A y plato B"
              onChange={(e) => setCrossfader(Number(e.target.value))}
            />
            <button type="button" className="btn btn-primary btn-big" onClick={autoMix}>
              Mezclar ahora · fundido de 4 s
            </button>
          </section>
          <Deck
            ref={deckBRef}
            deck="B"
            song={deckB}
            queue={queue}
            volume={crossfader}
            onSelect={setDeckB}
          />
        </div>

        {view === 'sinte' && <SynthPads />}
        {view === 'presentacion' && <Presentation />}

        {notice && (
          <p className="notice floating" role="status">
            {notice}
          </p>
        )}
      </main>

      <nav className="nav" aria-label="Secciones">
        {NAV.map((item) => (
          <button
            key={item.id}
            type="button"
            className={view === item.id ? 'nav-btn nav-active' : 'nav-btn'}
            onClick={() => setView(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
