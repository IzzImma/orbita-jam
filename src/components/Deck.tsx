import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { formatTime } from '../lib/format';
import type { DeckId, Song } from '../types';

export interface DeckHandle {
  play: () => void;
  pause: () => void;
}

interface Props {
  deck: DeckId;
  song: Song | null;
  queue: Song[];
  /** Volumen 0–1 que manda el crossfader. */
  volume: number;
  onSelect: (song: Song | null) => void;
}

/**
 * Un plato de verdad: eliges qué canción de la cola cargar,
 * play/pausa, avance, tempo y punto cue.
 */
export const Deck = forwardRef<DeckHandle, Props>(function Deck(
  { deck, song, queue, volume, onSelect },
  ref,
) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [tempo, setTempo] = useState(1);
  const [cue, setCue] = useState(0);

  useImperativeHandle(ref, () => ({
    play: () => void audioRef.current?.play().catch(() => undefined),
    pause: () => audioRef.current?.pause(),
  }));

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume, song]);

  useEffect(() => {
    setPlaying(false);
    setTime(0);
    setCue(0);
  }, [song?.id]);

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) void audio.play().catch(() => undefined);
    else audio.pause();
  }

  return (
    <section className="card deck" aria-label={`Plato ${deck}`}>
      <h2>Plato {deck}</h2>
      <label className="deck-select">
        Canción del plato {deck}
        <select
          value={song?.id ?? ''}
          onChange={(e) => onSelect(queue.find((s) => s.id === e.target.value) ?? null)}
        >
          <option value="">Elige una canción de la cola</option>
          {queue.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title} — {s.artist}
            </option>
          ))}
        </select>
      </label>

      {song ? (
        <>
          <div className="center-song">
            {song.artworkUrl && <img src={song.artworkUrl} alt="" width={52} height={52} />}
            <div className="song-meta">
              <strong>{song.title}</strong>
              <span>
                {song.artist} · {song.source === 'upload' ? 'entera, tu MP3' : 'avance de 30 s'}
              </span>
            </div>
          </div>
          <audio
            ref={audioRef}
            src={song.audioUrl}
            preload="metadata"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onEnded={() => setPlaying(false)}
          />
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={time}
            aria-label={`Avance del plato ${deck}`}
            onChange={(e) => {
              const value = Number(e.target.value);
              if (audioRef.current) audioRef.current.currentTime = value;
              setTime(value);
            }}
          />
          <div className="deck-times">
            <span>{formatTime(time)}</span>
            <span>{formatTime(duration)}</span>
          </div>
          <div className="row-actions">
            <button type="button" className="btn btn-primary btn-big" onClick={toggle}>
              {playing ? 'Pausa' : 'Play'}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                if (audioRef.current) audioRef.current.currentTime = cue;
              }}
            >
              Cue {formatTime(cue)}
            </button>
            <button type="button" className="btn" onClick={() => setCue(time)}>
              Marcar cue
            </button>
          </div>
          <label className="slider-label">
            Tempo {Math.round(tempo * 100)}%
            <input
              type="range"
              min={0.8}
              max={1.2}
              step={0.01}
              value={tempo}
              onChange={(e) => {
                const value = Number(e.target.value);
                setTempo(value);
                if (audioRef.current) audioRef.current.playbackRate = value;
              }}
            />
          </label>
        </>
      ) : (
        <p className="hint">Sin canción. Elige una de la cola y a pinchar.</p>
      )}
    </section>
  );
});
