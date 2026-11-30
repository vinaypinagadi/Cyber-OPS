'use client';

import { useEffect, useState } from 'react';
import {
  Captions,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Settings2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getVoicesForLanguage } from '@/lib/audio/speech';
import type { LanguageCode } from '@/lib/schema/lesson';
import { usePlayerStore, type PlaybackSpeed } from '@/lib/store/playerStore';

const SPEEDS: PlaybackSpeed[] = [0.75, 1, 1.25, 1.5];

export interface PlayerControlsProps {
  sceneTitles: string[];
  currentSceneIndex: number;
  isPlaying: boolean;
  elapsedTime: number;
  sceneDuration: number;
  isFullscreen: boolean;
  onPlayPause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSelectScene: (index: number) => void;
  onScrub: (time: number) => void;
  onToggleFullscreen: () => void;
}

export function PlayerControls({
  sceneTitles,
  currentSceneIndex,
  isPlaying,
  elapsedTime,
  sceneDuration,
  isFullscreen,
  onPlayPause,
  onPrev,
  onNext,
  onSelectScene,
  onScrub,
  onToggleFullscreen,
}: PlayerControlsProps) {
  const speed = usePlayerStore((s) => s.speed);
  const setSpeed = usePlayerStore((s) => s.setSpeed);
  const captionsEnabled = usePlayerStore((s) => s.captionsEnabled);
  const toggleCaptions = usePlayerStore((s) => s.toggleCaptions);
  const voiceEnabled = usePlayerStore((s) => s.voiceEnabled);
  const toggleVoice = usePlayerStore((s) => s.toggleVoice);
  const volume = usePlayerStore((s) => s.volume);
  const setVolume = usePlayerStore((s) => s.setVolume);
  const language = usePlayerStore((s) => s.language);
  const setLanguage = usePlayerStore((s) => s.setLanguage);
  const selectedVoiceURI = usePlayerStore((s) => s.selectedVoiceURI);
  const setSelectedVoiceURI = usePlayerStore((s) => s.setSelectedVoiceURI);

  const [audioMenuOpen, setAudioMenuOpen] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const update = () => setVoices(getVoicesForLanguage(language));
    window.speechSynthesis.addEventListener('voiceschanged', update);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', update);
    };
  }, [language]);

  const cycleSpeed = () => {
    const idx = SPEEDS.indexOf(speed);
    const next = SPEEDS[(idx + 1) % SPEEDS.length];
    setSpeed(next);
  };

  const openAudioMenu = () => {
    if (!audioMenuOpen) {
      setVoices(getVoicesForLanguage(language));
    }
    setAudioMenuOpen((o) => !o);
  };

  return (
    <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
      {/* Subtle scene timeline scrubber */}
      <div className="flex items-center gap-3">
        <span className="w-10 font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
          {elapsedTime.toFixed(1)}s
        </span>
        <input
          type="range"
          min={0}
          max={sceneDuration}
          step={0.1}
          value={Math.min(elapsedTime, sceneDuration)}
          onChange={(e) => onScrub(Number(e.target.value))}
          aria-label="Scene timeline scrubber"
          className="h-1.5 flex-1 cursor-pointer accent-[var(--accent-primary)]"
        />
        <span className="w-10 text-right font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
          {sceneDuration.toFixed(1)}s
        </span>
      </div>

      {/* Main controls row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Play/Pause, Prev, Next */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPrev}
            disabled={currentSceneIndex === 0}
            aria-label="Previous scene"
            className="inline-flex h-9 items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Prev</span>
          </button>

          <button
            type="button"
            onClick={onPlayPause}
            aria-label={isPlaying ? 'Pause scene' : 'Play scene'}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[var(--accent-primary-hover)]"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Play</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={currentSceneIndex >= sceneTitles.length - 1}
            aria-label="Next scene"
            className="inline-flex h-9 items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Center: Scene navigation dots */}
        <nav aria-label="Scene navigation dots" className="flex items-center gap-1.5">
          {sceneTitles.map((title, idx) => {
            const active = idx === currentSceneIndex;
            return (
              <button
                key={`${idx}-${title}`}
                type="button"
                onClick={() => onSelectScene(idx)}
                aria-label={`Scene ${idx + 1}: ${title}`}
                aria-current={active ? 'step' : undefined}
                title={`Scene ${idx + 1}: ${title}`}
                className={`h-2.5 rounded-full transition-all ${
                  active
                    ? 'w-6 bg-[var(--accent-primary)]'
                    : 'w-2.5 bg-[var(--border-strong)] hover:bg-[var(--text-muted)]'
                }`}
              />
            );
          })}
        </nav>

        {/* Right: Speed, Captions, Voice, Audio Settings, Fullscreen */}
        <div className="relative flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={cycleSpeed}
            aria-label={`Playback speed ${speed}x. Click to cycle speed.`}
            className="inline-flex h-9 items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 font-mono text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
          >
            {speed}x
          </button>

          <button
            type="button"
            onClick={toggleCaptions}
            aria-pressed={captionsEnabled}
            aria-label={captionsEnabled ? 'Hide captions' : 'Show captions'}
            className={`inline-flex h-9 items-center gap-1 rounded-xl border px-2.5 text-xs font-semibold transition-colors ${
              captionsEnabled
                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
            }`}
          >
            <Captions className="h-4 w-4" aria-hidden="true" />
            <span className="hidden md:inline">Captions</span>
          </button>

          <button
            type="button"
            onClick={toggleVoice}
            aria-pressed={voiceEnabled}
            aria-label={voiceEnabled ? 'Mute voice narration' : 'Enable voice narration'}
            className={`inline-flex h-9 items-center gap-1 rounded-xl border px-2.5 text-xs font-semibold transition-colors ${
              voiceEnabled
                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
            }`}
          >
            {voiceEnabled ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            )}
            <span className="hidden md:inline">Voice</span>
          </button>

          <button
            type="button"
            onClick={openAudioMenu}
            aria-expanded={audioMenuOpen}
            aria-label="Voice and language settings"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          >
            <Settings2 className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {/* Voice / Language / Volume Popover */}
          {audioMenuOpen && (
            <div
              role="dialog"
              aria-label="Narration settings"
              className="absolute right-0 bottom-11 z-30 w-72 space-y-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-4 shadow-xl"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--text-primary)]">
                  Narration Settings
                </span>
                <button
                  type="button"
                  onClick={() => setAudioMenuOpen(false)}
                  className="text-xs font-medium text-[var(--accent-primary)]"
                >
                  Done
                </button>
              </div>

              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                  Volume ({Math.round(volume * 100)}%)
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  className="w-full accent-[var(--accent-primary)]"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[var(--text-muted)]">Language</span>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                >
                  <option value="en">English (en)</option>
                  <option value="te">Telugu (te — fallback EN)</option>
                  <option value="hi">Hindi (hi — fallback EN)</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                  Browser Voice
                </span>
                <select
                  value={selectedVoiceURI ?? ''}
                  onChange={(e) => setSelectedVoiceURI(e.target.value || null)}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                >
                  <option value="">System Default</option>
                  {voices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
