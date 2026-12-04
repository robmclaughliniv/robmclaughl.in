'use client';

import { useRef, useEffect, useCallback } from 'react';

interface UseAudioAnalyserOptions {
  audioRef: React.RefObject<HTMLMediaElement | null>;
  isMuted: boolean;
  volume: number;
}

interface UseAudioAnalyserReturn {
  analyserRef: React.RefObject<AnalyserNode | null>;
  applyOutput: (nextMuted: boolean, nextVolume: number) => boolean;
  fadeGain: (targetVolume: number, durationSec?: number) => Promise<void>;
}

interface AudioGraph {
  context: AudioContext;
  analyser: AnalyserNode;
  gain: GainNode;
}

type MediaElementWithGraph = HTMLMediaElement & {
  __audioGraph?: AudioGraph;
};

const createAudioGraph = (media: HTMLMediaElement): AudioGraph | null => {
  const AudioContextClass =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

  if (!AudioContextClass) return null;

  const ctx = new AudioContextClass();
  const source = ctx.createMediaElementSource(media);
  const analyser = ctx.createAnalyser();
  const gain = ctx.createGain();

  analyser.fftSize = 256;
  analyser.smoothingTimeConstant = 0.65;
  analyser.minDecibels = -80;
  analyser.maxDecibels = -26;

  source.connect(analyser);
  analyser.connect(gain);
  gain.connect(ctx.destination);

  return { context: ctx, analyser, gain };
};

const getOrCreateAudioGraph = (media: HTMLMediaElement): AudioGraph | null => {
  const el = media as MediaElementWithGraph;
  if (el.__audioGraph) return el.__audioGraph;

  const graph = createAudioGraph(media);
  if (graph) el.__audioGraph = graph;
  return graph;
};

export const useAudioAnalyser = ({
  audioRef,
  isMuted,
  volume,
}: UseAudioAnalyserOptions): UseAudioAnalyserReturn => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  const applyOutput = useCallback((nextMuted: boolean, nextVolume: number): boolean => {
    const media = audioRef.current;
    if (!media) return false;

    const graph = getOrCreateAudioGraph(media);
    if (!graph) return false;

    media.muted = nextMuted;
    if (nextMuted) {
      media.setAttribute('muted', '');
    } else {
      media.removeAttribute('muted');
    }

    audioContextRef.current = graph.context;
    analyserRef.current = graph.analyser;
    gainNodeRef.current = graph.gain;
    graph.gain.gain.value = nextMuted ? 0 : nextVolume;

    if (!nextMuted && graph.context.state === 'suspended') {
      void graph.context.resume();
    }

    return true;
  }, [audioRef]);

  const ensureGraphReady = useCallback(
    (): boolean => applyOutput(isMuted, volume),
    [applyOutput, isMuted, volume]
  );

  const fadeGain = useCallback(
    (targetVolume: number, durationSec = 0.3): Promise<void> =>
      new Promise((resolve) => {
        const gain = gainNodeRef.current;
        const ctx = audioContextRef.current;
        if (!gain || !ctx) {
          resolve();
          return;
        }

        const now = ctx.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(gain.gain.value, now);
        gain.gain.linearRampToValueAtTime(targetVolume, now + durationSec);
        window.setTimeout(resolve, durationSec * 1000 + 20);
      }),
    []
  );

  useEffect(() => {
    ensureGraphReady();
  }, [ensureGraphReady]);

  return { analyserRef, applyOutput, fadeGain };
};
