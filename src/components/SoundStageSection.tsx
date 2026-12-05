'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, Volume2 } from 'lucide-react';
import { peekAudioAnalyser, playStudioNote } from '@/lib/soundEngine';

const TIMBRES = [
  { id: 'acoustic', label: 'Guitarra Clásica' },
  { id: 'piano', label: 'Piano de Cola' },
  { id: 'violin', label: 'Violín Cremona' },
  { id: 'electric', label: 'Eléctrica Tubos' },
] as const;

const STUDIO_PADS = [
  { note: 'Mi3', keyHint: 'A', freq: 164.81 },
  { note: 'Sol3', keyHint: 'S', freq: 196.0 },
  { note: 'La3', keyHint: 'D', freq: 220.0 },
  { note: 'Si3', keyHint: 'F', freq: 246.94 },
  { note: 'Re4', keyHint: 'G', freq: 293.66 },
  { note: 'Mi4', keyHint: 'H', freq: 329.63 },
  { note: 'Fa#4', keyHint: 'J', freq: 369.99 },
  { note: 'Si4', keyHint: 'K', freq: 493.88 },
];

export function SoundStageSection() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [timbre, setTimbre] = useState<'acoustic' | 'piano' | 'violin' | 'electric'>('acoustic');
  const [reverbOn, setReverbOn] = useState(true);
  const [activePad, setActivePad] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;

    let rafId = 0;
    let phase = 0;
    const timeData = new Uint8Array(256);

    const renderLoop = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== Math.floor(rect.width * dpr) || canvas.height !== Math.floor(rect.height * dpr)) {
        canvas.width = Math.floor(rect.width * dpr);
        canvas.height = Math.floor(rect.height * dpr);
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx2d.clearRect(0, 0, w, h);

      // Subtle grid lines
      ctx2d.strokeStyle = 'rgba(218, 174, 109, 0.12)';
      ctx2d.lineWidth = 1 * dpr;
      ctx2d.beginPath();
      ctx2d.moveTo(0, h / 2);
      ctx2d.lineTo(w, h / 2);
      ctx2d.stroke();

      const analyser = peekAudioAnalyser();
      let hasSignal = false;

      if (analyser) {
        analyser.getByteTimeDomainData(timeData);
        for (let i = 0; i < timeData.length; i++) {
          if (Math.abs(timeData[i] - 128) > 2) {
            hasSignal = true;
            break;
          }
        }
      }

      phase += 0.045;

      // Glow gradient stroke
      const grad = ctx2d.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, 'rgba(218, 174, 109, 0.25)');
      grad.addColorStop(0.5, 'rgba(245, 200, 125, 0.98)');
      grad.addColorStop(1, 'rgba(218, 174, 109, 0.25)');

      ctx2d.strokeStyle = grad;
      ctx2d.lineWidth = 2.6 * dpr;
      ctx2d.shadowColor = 'rgba(245, 195, 110, 0.55)';
      ctx2d.shadowBlur = 12 * dpr;
      ctx2d.beginPath();

      const points = 128;
      for (let i = 0; i < points; i++) {
        const x = (i / (points - 1)) * w;
        const env = Math.sin((i / (points - 1)) * Math.PI);
        let y = h / 2;

        if (hasSignal) {
          const sample = (timeData[i * 2] - 128) / 128;
          y = h / 2 + sample * (h * 0.42) * env;
        } else {
          // Idle warm breathing wave
          y =
            h / 2 +
            Math.sin(i * 0.11 + phase) * (h * 0.08) * env +
            Math.sin(i * 0.23 - phase * 1.4) * (h * 0.04) * env;
        }

        if (i === 0) ctx2d.moveTo(x, y);
        else ctx2d.lineTo(x, y);
      }
      ctx2d.stroke();
      ctx2d.shadowBlur = 0;

      rafId = window.requestAnimationFrame(renderLoop);
    };

    rafId = window.requestAnimationFrame(renderLoop);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const triggerPad = (note: string, freq: number) => {
    setActivePad(note);
    playStudioNote(freq, { timbre, useReverb: reverbOn, duration: 1.4 });
    window.setTimeout(() => {
      setActivePad((prev) => (prev === note ? null : prev));
    }, 260);
  };

  const playDemoChord = () => {
    const chord = [164.81, 246.94, 329.63, 369.99, 493.88];
    chord.forEach((f, idx) => {
      window.setTimeout(() => {
        const match = STUDIO_PADS.find((p) => Math.abs(p.freq - f) < 1);
        if (match) setActivePad(match.note);
        playStudioNote(f, { timbre, useReverb: reverbOn, duration: 1.7 });
      }, idx * 110);
    });
    window.setTimeout(() => setActivePad(null), 900);
  };

  return (
    <section className="studio-deck-section">
      <div className="container">
        <div className="studio-deck">
          <div className="studio-deck__header">
            <div>
              <span className="studio-badge">
                <Sparkles size={14} aria-hidden="true" />
                <span>Cabina acústica interactiva en tiempo real</span>
              </span>
              <h2>Toca y escucha la respuesta del taller</h2>
              <p>
                Selecciona un instrumento y pulsa las notas para escuchar la síntesis armónica con reverberación de sala en vivo.
              </p>
            </div>

            <div className="studio-deck__controls">
              <button
                type="button"
                className={`reverb-pill ${reverbOn ? 'is-on' : ''}`}
                onClick={() => setReverbOn((v) => !v)}
              >
                <span>Reverb de Estudio: {reverbOn ? 'Activa' : 'Seca'}</span>
              </button>
              <button type="button" className="gold-btn" onClick={playDemoChord}>
                <Volume2 size={17} aria-hidden="true" />
                <span>Arpegio de muestra</span>
              </button>
            </div>
          </div>

          <div className="studio-timbre-bar" role="tablist" aria-label="Seleccionar timbre">
            {TIMBRES.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={timbre === t.id}
                className={`studio-timbre-chip ${timbre === t.id ? 'is-active' : ''}`}
                onClick={() => {
                  setTimbre(t.id);
                  playStudioNote(220, { timbre: t.id, useReverb: reverbOn, duration: 0.9 });
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="oscilloscope-frame">
            <canvas
              ref={canvasRef}
              className="oscilloscope-canvas"
              aria-label="Osciloscopio de audio en tiempo real"
            />
            <div className="oscilloscope-meta">
              <span>24-bit / 48 kHz Web Audio Synth</span>
              <span>Afinación A4 = 440 Hz</span>
            </div>
          </div>

          <div className="studio-pads-grid">
            {STUDIO_PADS.map((pad) => (
              <button
                key={pad.note}
                type="button"
                className={`studio-pad ${activePad === pad.note ? 'is-hit' : ''}`}
                onPointerDown={() => triggerPad(pad.note, pad.freq)}
              >
                <span className="studio-pad__note">{pad.note}</span>
                <span className="studio-pad__freq">{Math.round(pad.freq)} Hz</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
