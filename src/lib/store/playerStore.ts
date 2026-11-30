'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { LanguageCode } from '@/lib/schema/lesson';
import type { PlayerViewMode } from '@/lib/engine/timeline';
import { indexedDbStateStorage } from '@/lib/storage/indexedDb';

export type PlaybackSpeed = 0.75 | 1 | 1.25 | 1.5;

export interface LessonProgressEntry {
  visitedScenes: number[];
  completed: boolean;
  quizScore?: number;
  quizTotal?: number;
  updatedAt: string;
}

export interface BookmarkItem {
  itemType: 'lesson' | 'cheatsheet';
  itemId: string;
}

interface PlayerStoreState {
  // Ephemeral playback state
  currentSceneIndex: number;
  isPlaying: boolean;
  elapsedTime: number;
  activeWordIndex: number;
  hasHydrated: boolean;

  // IndexedDB-persisted player preferences & progress (no login required)
  speed: PlaybackSpeed;
  captionsEnabled: boolean;
  voiceEnabled: boolean;
  volume: number;
  language: LanguageCode;
  selectedVoiceURI: string | null;
  viewMode: PlayerViewMode;
  logsOpen: boolean;
  authorisedNoticeAccepted: boolean;
  lastLesson: { id: string; route: string; title: string } | null;
  progressByLesson: Record<string, LessonProgressEntry>;
  bookmarks: BookmarkItem[];

  // Actions
  setHasHydrated: (hydrated: boolean) => void;
  setSceneIndex: (index: number) => void;
  setIsPlaying: (playing: boolean) => void;
  togglePlaying: () => void;
  setElapsedTime: (time: number) => void;
  setActiveWordIndex: (index: number) => void;
  setSpeed: (speed: PlaybackSpeed) => void;
  toggleCaptions: () => void;
  toggleVoice: () => void;
  setVolume: (volume: number) => void;
  setLanguage: (lang: LanguageCode) => void;
  setSelectedVoiceURI: (uri: string | null) => void;
  setViewMode: (mode: PlayerViewMode) => void;
  toggleLogsOpen: () => void;
  setLogsOpen: (open: boolean) => void;
  acceptAuthorisedNotice: () => void;
  setLastLesson: (lesson: { id: string; route: string; title: string }) => void;
  markSceneVisited: (lessonId: string, sceneIndex: number, totalScenes: number) => void;
  saveQuizResult: (lessonId: string, score: number, total: number) => void;
  toggleBookmark: (itemType: 'lesson' | 'cheatsheet', itemId: string) => void;
  importProgressSnapshot: (snapshot: {
    progressByLesson: Record<string, LessonProgressEntry>;
    bookmarks: BookmarkItem[];
    lastLesson?: { id: string; route: string; title: string } | null;
  }) => void;
  clearAllProgress: () => void;
  resetPlaybackForLesson: () => void;
}

export const usePlayerStore = create<PlayerStoreState>()(
  persist(
    (set, get) => ({
      currentSceneIndex: 0,
      isPlaying: false,
      elapsedTime: 0,
      activeWordIndex: 0,
      hasHydrated: false,

      speed: 1,
      captionsEnabled: true,
      voiceEnabled: true,
      volume: 0.9,
      language: 'en',
      selectedVoiceURI: null,
      viewMode: 'attacker',
      logsOpen: false,
      authorisedNoticeAccepted: false,
      lastLesson: null,
      progressByLesson: {},
      bookmarks: [],

      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      setSceneIndex: (index) =>
        set({
          currentSceneIndex: Math.max(0, index),
          elapsedTime: 0,
          activeWordIndex: 0,
        }),
      setIsPlaying: (playing) => set({ isPlaying: playing }),
      togglePlaying: () => set((s) => ({ isPlaying: !s.isPlaying })),
      setElapsedTime: (time) => set({ elapsedTime: Math.max(0, time) }),
      setActiveWordIndex: (index) => set({ activeWordIndex: Math.max(0, index) }),
      setSpeed: (speed) => set({ speed }),
      toggleCaptions: () => set((s) => ({ captionsEnabled: !s.captionsEnabled })),
      toggleVoice: () => set((s) => ({ voiceEnabled: !s.voiceEnabled })),
      setVolume: (volume) => set({ volume: Math.max(0, Math.min(1, volume)) }),
      setLanguage: (language) => set({ language, selectedVoiceURI: null }),
      setSelectedVoiceURI: (selectedVoiceURI) => set({ selectedVoiceURI }),
      setViewMode: (viewMode) => set({ viewMode }),
      toggleLogsOpen: () => set((s) => ({ logsOpen: !s.logsOpen })),
      setLogsOpen: (logsOpen) => set({ logsOpen }),
      acceptAuthorisedNotice: () => set({ authorisedNoticeAccepted: true }),
      setLastLesson: (lastLesson) => set({ lastLesson }),

      markSceneVisited: (lessonId, sceneIndex, totalScenes) => {
        const state = get();
        const prev = state.progressByLesson[lessonId] ?? {
          visitedScenes: [],
          completed: false,
          updatedAt: new Date().toISOString(),
        };
        const visitedSet = new Set(prev.visitedScenes);
        visitedSet.add(sceneIndex);
        const visitedScenes = Array.from(visitedSet).sort((a, b) => a - b);
        const completed = prev.completed || visitedScenes.length >= totalScenes;
        const nextEntry: LessonProgressEntry = {
          ...prev,
          visitedScenes,
          completed,
          updatedAt: new Date().toISOString(),
        };

        set({
          progressByLesson: {
            ...state.progressByLesson,
            [lessonId]: nextEntry,
          },
        });
      },

      saveQuizResult: (lessonId, score, total) => {
        const state = get();
        const prev = state.progressByLesson[lessonId] ?? {
          visitedScenes: [],
          completed: true,
          updatedAt: new Date().toISOString(),
        };
        const nextEntry: LessonProgressEntry = {
          ...prev,
          completed: true,
          quizScore: Math.max(prev.quizScore ?? 0, score),
          quizTotal: total,
          updatedAt: new Date().toISOString(),
        };
        set({
          progressByLesson: {
            ...state.progressByLesson,
            [lessonId]: nextEntry,
          },
        });
      },

      toggleBookmark: (itemType, itemId) => {
        const state = get();
        const exists = state.bookmarks.some((b) => b.itemType === itemType && b.itemId === itemId);
        const nextBookmarks = exists
          ? state.bookmarks.filter((b) => !(b.itemType === itemType && b.itemId === itemId))
          : [{ itemType, itemId }, ...state.bookmarks];

        set({ bookmarks: nextBookmarks });
      },

      importProgressSnapshot: (snapshot) =>
        set((state) => ({
          progressByLesson: {
            ...state.progressByLesson,
            ...snapshot.progressByLesson,
          },
          bookmarks: snapshot.bookmarks ?? state.bookmarks,
          lastLesson: snapshot.lastLesson ?? state.lastLesson,
        })),

      clearAllProgress: () =>
        set({
          progressByLesson: {},
          bookmarks: [],
          lastLesson: null,
        }),

      resetPlaybackForLesson: () =>
        set({
          currentSceneIndex: 0,
          isPlaying: false,
          elapsedTime: 0,
          activeWordIndex: 0,
          viewMode: 'attacker',
        }),
    }),
    {
      name: 'cyberops:player-storage',
      storage: createJSONStorage(() => indexedDbStateStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
      partialize: (state) => ({
        speed: state.speed,
        captionsEnabled: state.captionsEnabled,
        voiceEnabled: state.voiceEnabled,
        volume: state.volume,
        language: state.language,
        selectedVoiceURI: state.selectedVoiceURI,
        logsOpen: state.logsOpen,
        authorisedNoticeAccepted: state.authorisedNoticeAccepted,
        lastLesson: state.lastLesson,
        progressByLesson: state.progressByLesson,
        bookmarks: state.bookmarks,
      }),
    },
  ),
);
