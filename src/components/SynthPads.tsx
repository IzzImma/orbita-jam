import { useState } from 'react';
import { PAD_NOTES, PRESETS, synth, type SynthPreset } from '../audio/synth';

/** Pads del sintetizador: suenan encima de la mezcla, siempre pegan entre sí. */
export function SynthPads() {
  const [preset, setPreset] = useState<SynthPreset>('suave');
  const [active, setActive] = useState<string | null>(null);

  async function choose(next: SynthPreset) {
    setPreset(next);
    await synth.setPreset(next);
  }

  async function tap(note: string) {
    setActive(note);
    await synth.play(note);
    window.setTimeout(() => setActive((current) => (current === note ? null : current)), 240);
  }

  return (
    <section className="card" aria-label="Sintetizador">
      <h2>Sintetizador</h2>
      <p className="hint">
        Ocho notas que siempre pegan entre sí. Deja la mezcla sonando y toca encima.
      </p>
      <div className="preset-row" role="group" aria-label="Sonido">
        {(Object.keys(PRESETS) as SynthPreset[]).map((name) => (
          <button
            key={name}
            type="button"
            className={preset === name ? 'chip chip-active' : 'chip'}
            onClick={() => void choose(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="pads">
        {PAD_NOTES.map((note, i) => (
          <button
            key={note}
            type="button"
            className={active === note ? 'pad pad-active' : 'pad'}
            style={{ '--i': i } as React.CSSProperties}
            onPointerDown={() => void tap(note)}
            aria-label={`Nota ${note}`}
          >
            {note}
          </button>
        ))}
      </div>
    </section>
  );
}
