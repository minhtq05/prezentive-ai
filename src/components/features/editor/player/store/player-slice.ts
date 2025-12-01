import type { EditorStore } from "@/stores/editor-store";
import type { PlayerRef } from "@remotion/player";
import type { RefObject } from "react";
import { createRef } from "react";
import type { StateCreator } from "zustand";

export interface PlayerSlice {
  playerRef: RefObject<PlayerRef>;
  frame: number;
  playing: boolean;

  setPlayerRefElement: (playerRef: PlayerRef | null) => void;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  seekTo: (frame: number) => void;
  seekToScene: (sceneNumber: number) => void;
}

export const createPlayerSlice: StateCreator<
  EditorStore,
  [],
  [],
  PlayerSlice
> = (set, get) => ({
  playerRef: createRef<PlayerRef>() as RefObject<PlayerRef>,
  frame: 0,
  playing: false,

  setPlayerRefElement: (playerRef) => {
    if (!playerRef) {
      return;
    }
    const newRef = createRef<PlayerRef>() as RefObject<PlayerRef>;
    newRef.current = playerRef;
    set({ playerRef: newRef, frame: 0 });
  },

  play: () => {
    get().selectObject(null);
    get().playerRef.current.play();
  },

  pause: () => {
    get().selectObject(null);
    get().playerRef.current.pause();
  },

  toggle: () => {
    get().selectObject(null);
    set({ enableAnimations: true });
    get().playerRef.current.toggle();
  },

  seekTo: (frame) => {
    get().selectObject(null);
    set({ enableAnimations: true });
    get().playerRef.current.seekTo(frame);
  },

  // Seek to the start frame of the given scene number
  seekToScene: (sceneNumber) => {
    const state = get();
    const { scenes, orientation } = state;

    if (!orientation) {
      return;
    }

    sceneNumber = Math.max(0, Math.min(sceneNumber, scenes.length - 1));

    // Sum durations from scenes[0] to scenes[sceneNumber - 1]
    let totalDuration = 0;
    for (let i = 0; i < sceneNumber; i++) {
      totalDuration += scenes[i].durationInSeconds;
    }

    // Calculate frame = totalDuration * fps
    const targetFrame = totalDuration * orientation.fps;

    // Update frame state and seek player
    get().seekTo(targetFrame);
  },
});
