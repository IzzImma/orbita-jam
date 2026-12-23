import * as Tone from 'tone';

/**
 * Sintetizador de órbita☾ (Tone.js sobre WebAudio).
 *
 * Ocho pads en escala pentatónica: cualquier combinación suena bien,
 * para tocar encima de la mezcla sin saber música. Cuatro timbres y
 * un eco suave. El audio arranca con el primer toque (regla del navegador).
 */

export const PAD_NOTES = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5'] as const;

export type SynthPreset = 'suave' | 'brillo' | 'onda' | 'cristal';

interface PresetConfig {
  oscillator: { type: 'sine' | 'triangle' | 'sawtooth' | 'square' };
  envelope: { attack: number; decay: number; sustain: number; release: number };
}

export const PRESETS: Record<SynthPreset, PresetConfig> = {
  suave: { oscillator: { type: 'sine' }, envelope: { attack: 0.02, decay: 0.3, sustain: 0.4, release: 1.2 } },
  brillo: { oscillator: { type: 'triangle' }, envelope: { attack: 0.01, decay: 0.2, sustain: 0.3, release: 0.9 } },
  onda: { oscillator: { type: 'sawtooth' }, envelope: { attack: 0.03, decay: 0.4, sustain: 0.5, release: 1.4 } },
  cristal: { oscillator: { type: 'square' }, envelope: { attack: 0.005, decay: 0.15, sustain: 0.1, release: 0.6 } },
};

class OrbitaSynth {
  private synth: Tone.PolySynth<Tone.Synth> | null = null;
  private echo: Tone.FeedbackDelay | null = null;
  private preset: SynthPreset = 'suave';

  private async ensure(): Promise<Tone.PolySynth<Tone.Synth>> {
    await Tone.start();
    if (!this.synth) {
      this.echo = new Tone.FeedbackDelay('8n.', 0.35);
      this.echo.wet.value = 0.25;
      this.synth = new Tone.PolySynth(Tone.Synth, PRESETS[this.preset] as Tone.SynthOptions);
      this.synth.volume.value = -8;
      this.synth.chain(this.echo, Tone.getDestination());
    }
    return this.synth;
  }

  async setPreset(preset: SynthPreset): Promise<void> {
    this.preset = preset;
    const synth = await this.ensure();
    synth.set(PRESETS[preset] as Tone.SynthOptions);
  }

  async play(note: string): Promise<void> {
    const synth = await this.ensure();
    synth.triggerAttackRelease(note, '4n');
  }
}

export const synth = new OrbitaSynth();
