"use client";

import { CSSProperties } from "react";
import { spring } from "remotion";

// import { Animation, Fade, Scale } from "remotion-animated";

export interface AnimationProps {
  frame: number;
  fps: number;
}

export const defaultEnterAnimations: {
  [key: string]: (props: AnimationProps) => CSSProperties;
} = {
  None: (props) => ({}),
  BounceIn: (props) => ({
    scale: spring({
      frame: props.frame,
      durationInFrames: props.fps,
      fps: props.fps,
    }),
  }),
  RiseIn: (props) => ({
    transform: `translateY(${
      50 -
      spring({
        frame: props.frame,
        durationInFrames: props.fps,
        fps: props.fps,
      }) *
        50
    }px)`,
    opacity: spring({
      frame: props.frame,
      durationInFrames: props.fps,
      fps: props.fps,
    }),
  }),
  PanIn: (props) => ({
    transform: `translateX(${
      spring({
        frame: props.frame,
        durationInFrames: props.fps,
        fps: props.fps,
      }) *
        50 -
      50
    }px)`,
    opacity: spring({
      frame: props.frame,
      durationInFrames: props.fps,
      fps: props.fps,
    }),
  }),
};

export const defaultExitAnimations: {
  [key: string]: (props: AnimationProps) => CSSProperties;
} = {
  None: (props) => ({}),
  BounceOut: (props) => ({
    scale: spring({
      frame: props.frame,
      durationInFrames: props.fps,
      fps: props.fps,
      reverse: true,
    }),
  }),
  RiseOut: (props) => ({
    transform: `translateY(${
      spring({
        frame: props.frame,
        durationInFrames: props.fps,
        fps: props.fps,
        reverse: true,
      }) *
        50 -
      50
    }px)`,
    opacity: spring({
      frame: props.frame,
      durationInFrames: props.fps,
      fps: props.fps,
      reverse: true,
    }),
  }),
  PanOut: (props) => ({
    transform: `translateX(${
      50 -
      spring({
        frame: props.frame,
        durationInFrames: props.fps,
        fps: props.fps,
        reverse: true,
      }) *
        50
    }px)`,
    opacity: spring({
      frame: props.frame,
      durationInFrames: props.fps,
      fps: props.fps,
      reverse: true,
    }),
  }),
};

export const defaultAnimations: {
  [key: string]: (props: AnimationProps) => CSSProperties;
} = {
  ...defaultEnterAnimations,
  ...defaultExitAnimations,
};
