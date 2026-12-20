"use client"

/**
 * Lightweight audio helper for the Dognosis Labrador companion.
 *
 * Uses Web Audio API (with preloaded AudioBuffers on hover) so click sounds
 * fire immediately with zero overlap or page-load autoplay, and falls back to
 * HTMLAudioElement when Web Audio decode isn't available.
 */

export type DogSoundKind = "happy" | "play" | "sniff" | "soft"

const SOURCES: Record<DogSoundKind, { src: string; gain: number }> = {
  happy: { src: "/brand/sounds/dog-happy.m4a", gain: 0.55 },
  play: { src: "/brand/sounds/dog-play.m4a", gain: 0.58 },
  sniff: { src: "/brand/sounds/dog-sniff.m4a", gain: 0.5 },
  soft: { src: "/brand/sounds/dog-soft.m4a", gain: 0.45 },
}

let audioCtx: AudioContext | null = null
const bufferCache = new Map<DogSoundKind, AudioBuffer>()
const pendingLoads = new Map<DogSoundKind, Promise<AudioBuffer | null>>()
let activeSource: AudioBufferSourceNode | null = null
let activeHtmlAudio: HTMLAudioElement | null = null

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null
  if (audioCtx) return audioCtx
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext
  if (!Ctor) return null
  audioCtx = new Ctor()
  return audioCtx
}

async function loadBuffer(
  kind: DogSoundKind,
  ctx: AudioContext
): Promise<AudioBuffer | null> {
  const cached = bufferCache.get(kind)
  if (cached) return cached
  const inflight = pendingLoads.get(kind)
  if (inflight) return inflight

  const task = fetch(SOURCES[kind].src)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("fetch"))))
    .then((buf) => ctx.decodeAudioData(buf))
    .then((decoded) => {
      bufferCache.set(kind, decoded)
      return decoded
    })
    .catch(() => null)
    .finally(() => {
      pendingLoads.delete(kind)
    })

  pendingLoads.set(kind, task)
  return task
}

export function warmDogSounds() {
  const ctx = getContext()
  if (!ctx) return
  void loadBuffer("happy", ctx)
  void loadBuffer("play", ctx)
  void loadBuffer("sniff", ctx)
  void loadBuffer("soft", ctx)
}

function stopCurrent() {
  if (activeSource) {
    try {
      activeSource.stop()
    } catch {
      // Ignore already-stopped nodes.
    }
    activeSource = null
  }
  if (activeHtmlAudio) {
    activeHtmlAudio.pause()
    activeHtmlAudio.currentTime = 0
    activeHtmlAudio = null
  }
}

export async function playDogSound(kind: DogSoundKind) {
  if (typeof window === "undefined") return
  stopCurrent()

  const { src, gain } = SOURCES[kind]
  const ctx = getContext()
  if (ctx) {
    try {
      if (ctx.state === "suspended") await ctx.resume()
      const buffer = await loadBuffer(kind, ctx)
      if (buffer) {
        stopCurrent()
        const source = ctx.createBufferSource()
        const gainNode = ctx.createGain()
        gainNode.gain.value = gain
        source.buffer = buffer
        source.connect(gainNode)
        gainNode.connect(ctx.destination)
        source.onended = () => {
          if (activeSource === source) activeSource = null
        }
        activeSource = source
        source.start(0)
        return
      }
    } catch {
      // Fall back to HTMLAudioElement below.
    }
  }

  try {
    const audio = new Audio(src)
    audio.volume = gain
    activeHtmlAudio = audio
    void audio.play().catch(() => {})
  } catch {
    // Ignore hardware or browser audio playback blocks.
  }
}
