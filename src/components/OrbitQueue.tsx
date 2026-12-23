import { sortByGravity } from '../lib/queue';
import type { DeckId, Song } from '../types';

interface Props {
  queue: Song[];
  votedIds: ReadonlySet<string>;
  onVote: (id: string) => void;
  onLoadDeck: (deck: DeckId, song: Song) => void;
  onRemove: (id: string) => void;
}

/**
 * La órbita: los votos son gravedad. La más votada se ve en el centro
 * y suena antes. Tocar una canción es votar.
 */
export function OrbitQueue({ queue, votedIds, onVote, onLoadDeck, onRemove }: Props) {
  const ordered = sortByGravity(queue);
  const [center, ...orbit] = ordered;

  if (!center) {
    return (
      <section className="card" aria-label="Cola compartida">
        <h2>La órbita está vacía</h2>
        <p className="hint">Busca una canción arriba y que empiece la gravedad.</p>
      </section>
    );
  }

  return (
    <section className="card" aria-label="Cola compartida">
      <h2>En el centro · suena antes</h2>
      <div className="center-song">
        {center.artworkUrl && <img src={center.artworkUrl} alt="" width={64} height={64} />}
        <div className="song-meta">
          <strong>{center.title}</strong>
          <span>
            {center.artist} · puesta por {center.addedBy} · {center.votes} votos
          </span>
        </div>
      </div>
      <div className="row-actions">
        <button type="button" className="btn btn-small" onClick={() => onVote(center.id)}>
          {votedIds.has(center.id) ? 'Quitar voto' : 'Votar'}
        </button>
        <button type="button" className="btn btn-small" onClick={() => onLoadDeck('A', center)}>
          Al plato A
        </button>
        <button type="button" className="btn btn-small" onClick={() => onLoadDeck('B', center)}>
          Al plato B
        </button>
      </div>

      {orbit.length > 0 && <h3>En órbita</h3>}
      <ul className="queue">
        {orbit.map((song, i) => (
          <li key={song.id}>
            <span className="position">{i + 2}</span>
            {song.artworkUrl && <img src={song.artworkUrl} alt="" width={40} height={40} />}
            <div className="song-meta">
              <strong>{song.title}</strong>
              <span>
                {song.artist} · {song.addedBy}
              </span>
            </div>
            <button
              type="button"
              className={votedIds.has(song.id) ? 'vote voted' : 'vote'}
              onClick={() => onVote(song.id)}
              aria-label={`Votar ${song.title}`}
            >
              ▲ {song.votes}
            </button>
            <button type="button" className="btn btn-small" onClick={() => onLoadDeck('A', song)}>
              A
            </button>
            <button type="button" className="btn btn-small" onClick={() => onLoadDeck('B', song)}>
              B
            </button>
            <button
              type="button"
              className="btn btn-small btn-danger"
              onClick={() => onRemove(song.id)}
              aria-label={`Quitar ${song.title}`}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
