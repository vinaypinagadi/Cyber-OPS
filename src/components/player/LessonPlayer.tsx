'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { IsometricStage } from '@/components/isometric/IsometricStage';
import { AuthorisedNotice } from '@/components/safety/AuthorisedNotice';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { NarrationSession } from '@/lib/audio/speech';
import type { GlossaryEntry } from '@/lib/content/loader';
import { evaluateSceneAt, getSceneTimelineDuration } from '@/lib/engine/timeline';
import type { Lesson } from '@/lib/schema/lesson';
import { usePlayerStore } from '@/lib/store/playerStore';
import { CaptionBar } from './CaptionBar';
import { LogsPanel } from './LogsPanel';
import { PlayerControls } from './PlayerControls';
import { QuizSection } from './QuizSection';
import { SceneHeader } from './SceneHeader';
import { TranscriptSection } from './TranscriptSection';
import { ViewToggle } from './ViewToggle';

export interface LessonPlayerProps {
  lesson: Lesson;
  glossaryMap: Record<string, GlossaryEntry>;
  nextLesson?: { route: string; title: string } | null;
}

export function LessonPlayer({ lesson, glossaryMap, nextLesson }: LessonPlayerProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const narrationRef = useRef<NarrationSession | null>(null);

  const currentSceneIndex = usePlayerStore((s) => s.currentSceneIndex);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const elapsedTime = usePlayerStore((s) => s.elapsedTime);
  const activeWordIndex = usePlayerStore((s) => s.activeWordIndex);
  const speed = usePlayerStore((s) => s.speed);
  const captionsEnabled = usePlayerStore((s) => s.captionsEnabled);
  const voiceEnabled = usePlayerStore((s) => s.voiceEnabled);
  const volume = usePlayerStore((s) => s.volume);
  const language = usePlayerStore((s) => s.language);
  const selectedVoiceURI = usePlayerStore((s) => s.selectedVoiceURI);
  const viewMode = usePlayerStore((s) => s.viewMode);
  const logsOpen = usePlayerStore((s) => s.logsOpen);

  const setSceneIndex = usePlayerStore((s) => s.setSceneIndex);
  const setIsPlaying = usePlayerStore((s) => s.setIsPlaying);
  const setElapsedTime = usePlayerStore((s) => s.setElapsedTime);
  const setActiveWordIndex = usePlayerStore((s) => s.setActiveWordIndex);
  const setViewMode = usePlayerStore((s) => s.setViewMode);
  const toggleLogsOpen = usePlayerStore((s) => s.toggleLogsOpen);
  const toggleCaptions = usePlayerStore((s) => s.toggleCaptions);
  const toggleVoice = usePlayerStore((s) => s.toggleVoice);
  const markSceneVisited = usePlayerStore((s) => s.markSceneVisited);
  const setLastLesson = usePlayerStore((s) => s.setLastLesson);
  const resetPlaybackForLesson = usePlayerStore((s) => s.resetPlaybackForLesson);

  const [isFullscreen, setIsFullscreen] = useState(false);

  // Reset scene index cleanly whenever navigating to a different lesson
  useEffect(() => {
    resetPlaybackForLesson();
    setLastLesson({ id: lesson.id, route: lesson.route, title: lesson.title });
    return () => {
      narrationRef.current?.stop();
    };
  }, [lesson.id, lesson.route, lesson.title, resetPlaybackForLesson, setLastLesson]);

  const safeSceneIndex = Math.min(currentSceneIndex, lesson.scenes.length - 1);
  const scene = lesson.scenes[safeSceneIndex];
  const supportsViewToggle = lesson.supportsViewToggle ?? lesson.module === 'tools';
  const showAuthorisedBanner = lesson.authorisedNotice ?? lesson.module === 'tools';

  // Record scene visit in localStorage progress
  useEffect(() => {
    markSceneVisited(lesson.id, safeSceneIndex, lesson.scenes.length);
  }, [lesson.id, lesson.scenes.length, markSceneVisited, safeSceneIndex]);

  const timelineDurationSec = useMemo(
    () => getSceneTimelineDuration(scene, viewMode),
    [scene, viewMode],
  );

  // When paused at 0s, preview the full scene state cleanly so static/step viewing is rich.
  const effectiveElapsed = !isPlaying && elapsedTime === 0 ? timelineDurationSec : elapsedTime;

  const evaluated = useMemo(
    () =>
      evaluateSceneAt(
        scene,
        effectiveElapsed,
        supportsViewToggle ? viewMode : 'attacker',
        language,
        !isPlaying,
      ),
    [scene, effectiveElapsed, supportsViewToggle, viewMode, language, isPlaying],
  );

  const handleSelectScene = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(lesson.scenes.length - 1, index));
      setSceneIndex(clamped);
    },
    [lesson.scenes.length, setSceneIndex],
  );

  const handlePlayPause = useCallback(() => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (elapsedTime >= timelineDurationSec - 0.05) {
        setElapsedTime(0);
      }
      setIsPlaying(true);
    }
  }, [elapsedTime, isPlaying, setElapsedTime, setIsPlaying, timelineDurationSec]);

  const handleToggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement && cardRef.current) {
        await cardRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial in headless or restricted iframes.
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Animation loop for scene timeline
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const current = usePlayerStore.getState().elapsedTime;
      const next = Math.min(timelineDurationSec, current + dt * speed);
      setElapsedTime(next);
      if (next < timelineDurationSec) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, speed, timelineDurationSec, setElapsedTime]);

  // Voice narration & auto-advance on scene finish
  useEffect(() => {
    if (!narrationRef.current) {
      narrationRef.current = new NarrationSession();
    }
    const session = narrationRef.current;

    if (!isPlaying) {
      session.stop();
      return;
    }

    session.start(
      evaluated.narrationText,
      {
        voiceEnabled,
        speed,
        volume,
        language,
        voiceURI: selectedVoiceURI,
        minDurationMs: timelineDurationSec * 1000,
      },
      {
        onWordIndex: (wordIdx) => setActiveWordIndex(wordIdx),
        onComplete: () => {
          const state = usePlayerStore.getState();
          if (!state.isPlaying) return;
          if (safeSceneIndex < lesson.scenes.length - 1) {
            setSceneIndex(safeSceneIndex + 1);
          } else {
            setIsPlaying(false);
          }
        },
      },
    );

    return () => {
      session.stop();
    };
  }, [
    isPlaying,
    safeSceneIndex,
    lesson.scenes.length,
    evaluated.narrationText,
    voiceEnabled,
    speed,
    volume,
    language,
    selectedVoiceURI,
    timelineDurationSec,
    setActiveWordIndex,
    setSceneIndex,
    setIsPlaying,
  ]);

  // Keyboard shortcuts when focus is not inside inputs
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.code === 'Space') {
        e.preventDefault();
        handlePlayPause();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (safeSceneIndex < lesson.scenes.length - 1) {
          handleSelectScene(safeSceneIndex + 1);
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (safeSceneIndex > 0) {
          handleSelectScene(safeSceneIndex - 1);
        }
      } else if (e.key.toLowerCase() === 'c') {
        toggleCaptions();
      } else if (e.key.toLowerCase() === 'm') {
        toggleVoice();
      } else if (e.key.toLowerCase() === 'f') {
        void handleToggleFullscreen();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handlePlayPause,
    handleSelectScene,
    handleToggleFullscreen,
    lesson.scenes.length,
    safeSceneIndex,
    toggleCaptions,
    toggleVoice,
  ]);

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Lesson Meta */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5">
          <Link href="/" className="font-medium hover:text-[var(--text-primary)]">
            CyberOPS
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
          <span className="capitalize">{lesson.module.replace('-', ' ')}</span>
          <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
          <span className="font-semibold text-[var(--text-primary)]">{lesson.title}</span>
        </nav>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-0.5 capitalize">
            {lesson.level}
          </span>
          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-0.5">
            {lesson.scenario}
          </span>
          <BookmarkButton itemType="lesson" itemId={lesson.id} label={lesson.title} />
        </div>
      </div>

      <AuthorisedNotice showBanner={showAuthorisedBanner} />

      {/* Main Lesson Card */}
      <div
        ref={cardRef}
        className="space-y-4 rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 shadow-sm sm:p-6"
      >
        <SceneHeader
          sceneIndex={safeSceneIndex}
          totalScenes={lesson.scenes.length}
          type={scene.type}
          stageLabel={scene.stageLabel}
          title={scene.title}
          metrics={evaluated.metrics}
          mitre={scene.mitre}
        />

        {supportsViewToggle && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <ViewToggle viewMode={viewMode} onChange={setViewMode} />
            <span className="text-xs text-[var(--text-muted)]">
              {viewMode === 'defender'
                ? 'Showing defender telemetry, IDS rules & containment actions'
                : 'Showing authorised tester actions & network traffic'}
            </span>
          </div>
        )}

        <IsometricStage
          zones={scene.zones}
          nodes={evaluated.nodes}
          edges={evaluated.edges}
          flows={evaluated.flows}
          codeCards={evaluated.codeCards}
          ariaLabel={`${lesson.title} — Scene ${safeSceneIndex + 1}: ${scene.title}`}
        />

        <CaptionBar
          text={evaluated.narrationText}
          activeWordIndex={activeWordIndex}
          isPlaying={isPlaying}
          visible={captionsEnabled}
        />

        <LogsPanel logs={evaluated.logs} open={logsOpen} onToggle={toggleLogsOpen} />

        <PlayerControls
          sceneTitles={lesson.scenes.map((s) => s.title)}
          currentSceneIndex={safeSceneIndex}
          isPlaying={isPlaying}
          elapsedTime={effectiveElapsed}
          sceneDuration={timelineDurationSec}
          isFullscreen={isFullscreen}
          onPlayPause={handlePlayPause}
          onPrev={() => handleSelectScene(safeSceneIndex - 1)}
          onNext={() => handleSelectScene(safeSceneIndex + 1)}
          onSelectScene={handleSelectScene}
          onScrub={(t) => {
            setIsPlaying(false);
            setElapsedTime(t);
          }}
          onToggleFullscreen={() => void handleToggleFullscreen()}
        />
      </div>

      {/* Written Transcript, Glossary & References */}
      <TranscriptSection
        lesson={lesson}
        currentSceneIndex={safeSceneIndex}
        language={language}
        glossaryMap={glossaryMap}
        onSelectScene={handleSelectScene}
      />

      {/* End-of-lesson Quiz */}
      <QuizSection lessonId={lesson.id} questions={lesson.quiz} nextLesson={nextLesson} />
    </div>
  );
}
