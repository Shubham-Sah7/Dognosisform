"use client"

/*
 * This file is the imperative Three.js render loop. React Three Fiber's model
 * is to mutate uniforms, buffers and textures in place every frame (inside
 * useFrame) instead of re-rendering React, and to seed particles randomly once.
 * The React Compiler purity/immutability rules don't apply to that model.
 */
/* eslint-disable react-hooks/immutability, react-hooks/purity */

import * as React from "react"
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber"
import * as THREE from "three"

import {
  backdropFragmentShader,
  backdropVertexShader,
  dogFragmentShader,
  dogVertexShader,
  motesFragmentShader,
  motesVertexShader,
} from "./shaders"
import {
  setEyesScreen,
  setNoseScreen,
  triggerDogSniff,
  type DogSignals,
} from "./signals"
import { dogBox, dogEyes, isDesktopWidth, type DogBox } from "./layout"

/* -------------------------------------------------------------------------- */
/* Shared layout (mirrored by the CSS fallback in dog-stage.tsx)               */
/* -------------------------------------------------------------------------- */

const PLANE_W = 1
const PLANE_H = 1322 / 886 // painting aspect

export { isDesktopWidth }

/* Feature positions in texture space (u right, v up). */
const EYE_L = new THREE.Vector4(0.295, 0.855, 0.036, 0.014)
const EYE_R = new THREE.Vector4(0.605, 0.852, 0.032, 0.013)
const NOSE_UV = new THREE.Vector2(0.46, 0.745)
const DEPTH = 0.34
const PIVOT = new THREE.Vector3(
  (0.48 - 0.5) * PLANE_W,
  (0.56 - 0.5) * PLANE_H,
  -0.05
)

/* Environment palettes per stage (sRGB hex, converted to linear by THREE.Color). */
const PALETTES = [
  {
    top: "#F8F2E7",
    bottom: "#E3EBDA",
    glow: "#F7DDAE",
    glowStrength: 0.55,
    blob: "#DCE6CF",
    light: "#FFF3DE",
  },
  {
    top: "#F9EFDD",
    bottom: "#EFDFBF",
    glow: "#F6CB8C",
    glowStrength: 0.72,
    blob: "#E8DBBA",
    light: "#FFEACB",
  },
  {
    top: "#F6ECDF",
    bottom: "#DCE7D7",
    glow: "#F2C29A",
    glowStrength: 0.62,
    blob: "#CDE0D1",
    light: "#FFEEDC",
  },
  {
    top: "#F4F2E8",
    bottom: "#D3E8DD",
    glow: "#F8DDA8",
    glowStrength: 0.85,
    blob: "#BCE1D0",
    light: "#FFF6E6",
  },
].map((p) => ({
  top: new THREE.Color(p.top),
  bottom: new THREE.Color(p.bottom),
  glow: new THREE.Color(p.glow),
  glowStrength: p.glowStrength,
  blob: new THREE.Color(p.blob),
  light: new THREE.Color(p.light),
}))

function paletteFor(stage: number) {
  return PALETTES[Math.min(Math.max(stage, 1), 4) - 1]
}

/** Shared per-frame values between scene parts. */
interface SceneShared {
  noseWorld: THREE.Vector3
  light: THREE.Color
}

/* -------------------------------------------------------------------------- */
/* The painted-relief dog                                                     */
/* -------------------------------------------------------------------------- */

function damp(current: number, target: number, lambda: number, dt: number) {
  return current + (target - current) * (1 - Math.exp(-lambda * dt))
}

function eyeSquintEnvelope(since: number, peak: number) {
  if (since < 0 || since > 1.55) return 0
  if (since < 0.14) return (since / 0.14) * peak
  if (since < 0.95) return peak
  const t = 1 - (since - 0.95) / 0.6
  return peak * t * t * (3 - 2 * t)
}

function naturalBreath(t: number, period: number) {
  const phase = (t % period) / period
  if (phase < 0.38) {
    const u = phase / 0.38
    return Math.sin(u * Math.PI - Math.PI * 0.5)
  }
  if (phase < 0.9) {
    const u = (phase - 0.38) / 0.52
    const ease = u * u * (3 - 2 * u)
    return 1 - 2 * ease
  }
  return -1
}

function projectFeatureScreen(
  uv: THREE.Vector2 | THREE.Vector4,
  z: number,
  headRot: THREE.Matrix3,
  group: THREE.Group,
  camera: THREE.Camera,
  width: number,
  height: number,
  out: THREE.Vector3
) {
  out
    .set((uv.x - 0.5) * PLANE_W, (uv.y - 0.5) * PLANE_H, z)
    .sub(PIVOT)
    .applyMatrix3(headRot)
    .add(PIVOT)
  group.localToWorld(out).project(camera)
  out.x = (out.x * 0.5 + 0.5) * width
  out.y = (-out.y * 0.5 + 0.5) * height
  return out
}

function ReliefDog({
  signals,
  shared,
  onReady,
}: {
  signals: DogSignals
  shared: SceneShared
  onReady: () => void
}) {
  const [map, rig] = useLoader(THREE.TextureLoader, [
    "/brand/dog-relief.webp",
    "/brand/dog-rig.png",
  ])
  const group = React.useRef<THREE.Group>(null)
  const { camera, viewport, size } = useThree()
  const desktop = isDesktopWidth(size.width)

  React.useMemo(() => {
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 4
    rig.colorSpace = THREE.NoColorSpace
    rig.minFilter = THREE.LinearFilter
    rig.generateMipmaps = false
    map.needsUpdate = true
    rig.needsUpdate = true
  }, [map, rig])

  const geometry = React.useMemo(
    () =>
      desktop
        ? new THREE.PlaneGeometry(PLANE_W, PLANE_H, 200, 298)
        : new THREE.PlaneGeometry(PLANE_W, PLANE_H, 120, 179),
    [desktop]
  )

  const uniforms = React.useMemo(
    () => ({
      uMap: { value: map },
      uRig: { value: rig },
      uDepth: { value: DEPTH },
      uPlane: { value: new THREE.Vector2(PLANE_W, PLANE_H) },
      uTexel: { value: new THREE.Vector2(1 / 320, 1 / 477) },
      uHeadRot: { value: new THREE.Matrix3() },
      uPivot: { value: PIVOT.clone() },
      uBreath: { value: 0 },
      uSniff: { value: 0 },
      uEarPerk: { value: 0 },
      uSway: { value: 0 },
      uWarmth: { value: 0 },
      uEyeGaze: { value: new THREE.Vector2() },
      uNoseUv: { value: NOSE_UV },
      uBlink: { value: 0 },
      uSquintL: { value: 0 },
      uSquintR: { value: 0 },
      uEyeL: { value: EYE_L },
      uEyeR: { value: EYE_R },
      uLightDir: { value: new THREE.Vector3(0.45, 0.6, 0.85) },
      uLightCol: { value: new THREE.Color("#FFF3DE") },
      uAmbient: { value: new THREE.Color(0.52, 0.5, 0.47) },
      uRimCol: { value: new THREE.Color("#F6D9A6") },
      uOpacity: { value: 0 },
    }),
    [map, rig]
  )

  const material = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: dogVertexShader,
        fragmentShader: dogFragmentShader,
        transparent: true,
      }),
    [uniforms]
  )
  React.useEffect(() => () => material.dispose(), [material])

  const anim = React.useRef({
    yaw: 0,
    pitch: 0,
    roll: 0,
    squint: 0,
    squintL: 0,
    squintR: 0,
    earPerk: 0,
    sniff: 0,
    sway: 0,
    warmth: 0,
    gazeX: 0,
    gazeY: 0,
    nextBlink: 1.4,
    nextIdleSniff: 3.8,
    blinkStart: -10,
    blinkLen: 0.26,
    slowBlinkFor: -1,
    readyAt: -1,
    reported: false,
  })
  const tmp = React.useMemo(
    () => ({
      m4: new THREE.Matrix4(),
      euler: new THREE.Euler(),
      nose: new THREE.Vector3(),
      nosePt: new THREE.Vector3(),
      eyeL: new THREE.Vector3(),
      eyeR: new THREE.Vector3(),
      box: { left: 0, top: 0, width: 0, height: 0 } as DogBox,
      boxAt: -1,
      boxW: 0,
      boxH: 0,
    }),
    []
  )

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05)
    const t = state.clock.elapsedTime
    const a = anim.current
    const reduced = signals.reducedMotion
    const now = performance.now() / 1000
    const sinceMood = now - signals.moodAt
    const sinceSniff = now - signals.sniffAt
    const sinceBoop = now - signals.boopAt
    const sincePet = now - signals.petAt

    if (a.readyAt < 0) a.readyAt = t
    uniforms.uOpacity.value = Math.min(1, (t - a.readyAt) / 0.8)
    if (!a.reported && uniforms.uOpacity.value > 0.2) {
      a.reported = true
      onReady()
    }

    // Mood timeouts.
    if (signals.mood === "acknowledge" && sinceMood > 1.2) signals.mood = "idle"
    if (signals.mood === "happy" && sinceMood > 2.6) signals.mood = "idle"
    if (signals.mood === "petted" && sinceMood > 2.4) {
      signals.mood = signals.hoveringDog ? "listening" : "idle"
    }

    // Periodic subtle idle curiosity sniff so the dog feels alive at rest.
    if (!reduced && t > a.nextIdleSniff && signals.mood === "idle") {
      signals.sniffAt = now
      a.nextIdleSniff = t + 4.2 + Math.random() * 3.2
    }

    // --- Gaze & expressive head pose ---
    let yaw = 0
    let pitch = 0
    let roll = 0
    let gazeTargetX = 0
    let gazeTargetY = 0
    if (!reduced) {
      const p = signals.pointer
      // Mouse movement (touch is ignored upstream) or an answer being hovered/focused.
      const pointerFresh = now - p.at < 4.5
      if (pointerFresh) {
        yaw = THREE.MathUtils.clamp(p.x * 0.32, -0.28, 0.36)
        pitch = THREE.MathUtils.clamp(-p.y * 0.15, -0.13, 0.13)
        gazeTargetX = THREE.MathUtils.clamp(p.x, -1, 1)
        gazeTargetY = THREE.MathUtils.clamp(-p.y, -1, 1)
      } else {
        // Gentle, attentive idle glance towards the questionnaire and back to eye contact.
        const idleGlance =
          Math.max(0, Math.sin(t * 0.38)) * (desktop ? 0.32 : 0.08)
        gazeTargetX = idleGlance + Math.sin(t * 0.27) * 0.08
        gazeTargetY = Math.cos(t * 0.31) * 0.06
        yaw += idleGlance * 0.14
      }
      // Gentle, living idle movement.
      yaw += Math.sin(t * 0.34) * 0.04 + Math.sin(t * 0.15) * 0.025
      pitch += Math.sin(t * 0.25 + 1.3) * 0.024
      roll += Math.sin(t * 0.21) * 0.016
    }

    let squintTarget = 0
    let earTarget =
      (signals.hoveringDog ? 0.85 : 0.12) +
      (reduced
        ? 0
        : Math.sin(t * 0.52) * 0.07 + (Math.sin(t * 1.9) > 0.92 ? 0.14 : 0))
    let swayTarget = 0
    let warmthTarget = signals.hoveringDog ? 0.72 : 0

    if (!reduced && sinceBoop >= 0 && sinceBoop < 0.9) {
      const bEnv = 1 - sinceBoop / 0.9
      pitch += Math.sin(sinceBoop * 10.0) * 0.065 * bEnv
      roll += Math.sin(sinceBoop * 8.2) * 0.06 * bEnv
      earTarget += 0.45 * bEnv
      warmthTarget = Math.max(warmthTarget, 0.85 * bEnv)
    }

    switch (signals.mood) {
      case "listening":
        roll += 0.135
        pitch -= 0.03
        earTarget = 0.95
        break
      case "acknowledge": {
        const k = Math.min(sinceMood / 0.75, 1)
        pitch -= reduced ? 0 : Math.sin(k * Math.PI) * 0.095
        earTarget = 0.7
        warmthTarget = 0.55
        if (a.slowBlinkFor !== signals.moodAt) {
          a.slowBlinkFor = signals.moodAt
          a.blinkStart = t
          a.blinkLen = 0.7
        }
        break
      }
      case "happy": {
        const env = Math.max(0, 1 - sinceMood / 2.6)
        squintTarget =
          0.44 * Math.min(1, sinceMood * 3) * Math.min(1, env * 2.5)
        earTarget = 1.0 * env
        warmthTarget = 0.9 * env
        if (!reduced) {
          roll += Math.sin(sinceMood * 4.6) * 0.08 * env
          pitch += 0.045 * env
          swayTarget = Math.sin(sinceMood * 7.2) * 0.85 * env
        }
        break
      }
      case "petted": {
        const env = Math.max(0, 1 - sincePet / 2.3)
        squintTarget = 0.52 * Math.min(1, sincePet * 4) * Math.min(1, env * 2.2)
        earTarget = 1.05 * env + (signals.hoveringDog ? 0.35 : 0)
        warmthTarget = 1.0 * env
        if (!reduced) {
          roll += Math.sin(sincePet * 5.2) * 0.11 * env
          pitch += Math.sin(sincePet * 3.8) * 0.055 * env
          swayTarget = Math.sin(sincePet * 8.4) * 1.15 * env
        }
        if (a.slowBlinkFor !== signals.moodAt) {
          a.slowBlinkFor = signals.moodAt
          a.blinkStart = t
          a.blinkLen = 0.55
        }
        break
      }
    }

    // Sniff double-twitch curve (~0.75s) triggered by arriving scent, click, or idle curiosity.
    let sniffTarget = 0
    if (!reduced && sinceSniff >= 0 && sinceSniff < 0.78) {
      const k = sinceSniff / 0.78
      const burst = Math.pow(Math.sin(k * Math.PI * 2), 2) * (1 - k * 0.35)
      sniffTarget = burst * 1.15
    }

    a.yaw = damp(a.yaw, yaw, 3.8, dt)
    a.pitch = damp(a.pitch, pitch, 4.0, dt)
    a.roll = damp(a.roll, roll, 3.4, dt)
    a.squint = damp(a.squint, squintTarget, 5.5, dt)
    const squintTargetL = Math.max(
      a.squint * 0.85,
      eyeSquintEnvelope(
        now - signals.eyeSquint.leftAt,
        signals.eyeSquint.leftPeak
      )
    )
    const squintTargetR = Math.max(
      a.squint * 0.85,
      eyeSquintEnvelope(
        now - signals.eyeSquint.rightAt,
        signals.eyeSquint.rightPeak
      )
    )
    a.squintL = damp(
      a.squintL,
      squintTargetL,
      squintTargetL > a.squintL ? 16 : 7,
      dt
    )
    a.squintR = damp(
      a.squintR,
      squintTargetR,
      squintTargetR > a.squintR ? 16 : 7,
      dt
    )
    uniforms.uSquintL.value = a.squintL
    uniforms.uSquintR.value = a.squintR
    a.earPerk = damp(a.earPerk, earTarget, 6.0, dt)
    a.sniff = damp(a.sniff, sniffTarget, 14.0, dt)
    a.sway = damp(a.sway, swayTarget, 9.0, dt)
    a.warmth = damp(a.warmth, warmthTarget, 4.5, dt)
    a.gazeX = damp(a.gazeX, gazeTargetX, 6.0, dt)
    a.gazeY = damp(a.gazeY, gazeTargetY, 6.0, dt)

    tmp.euler.set(-a.pitch, a.yaw, -a.roll)
    tmp.m4.makeRotationFromEuler(tmp.euler)
    uniforms.uHeadRot.value.setFromMatrix4(tmp.m4)
    uniforms.uEarPerk.value = reduced ? 0 : a.earPerk
    uniforms.uSniff.value = reduced ? 0 : a.sniff
    uniforms.uSway.value = reduced ? 0 : a.sway
    uniforms.uWarmth.value = a.warmth
    uniforms.uEyeGaze.value.set(reduced ? 0 : a.gazeX, reduced ? 0 : a.gazeY)

    // --- Blinking ---
    if (t > a.nextBlink && t - a.blinkStart > a.blinkLen) {
      a.blinkStart = t
      a.blinkLen = 0.24 + Math.random() * 0.06
      const doubleBlink = Math.random() < 0.22
      a.nextBlink = t + (doubleBlink ? 0.36 : 2.3 + Math.random() * 3.1)
    }
    const bk = (t - a.blinkStart) / a.blinkLen
    let blink = 0
    if (bk >= 0 && bk <= 1) blink = bk < 0.4 ? bk / 0.4 : 1 - (bk - 0.4) / 0.6
    blink = blink * blink * (3 - 2 * blink)
    uniforms.uBlink.value = Math.max(blink * 0.98, a.squint)

    // --- Breathing ---
    const breathSpeed =
      signals.mood === "happy" || signals.mood === "petted" ? 2.8 : 4.2
    const breath = reduced ? 0 : naturalBreath(t, breathSpeed)
    uniforms.uBreath.value = breath

    // --- Light ---
    uniforms.uLightDir.value.set(
      0.45 + Math.sin(t * 0.17) * 0.07 + (reduced ? 0 : a.yaw * 0.18),
      0.62 + (reduced ? 0 : a.pitch * 0.12),
      0.85
    )
    uniforms.uLightCol.value.lerp(shared.light, 1 - Math.exp(-dt * 1.5))

    // --- Placement ---
    // The box is in screen pixels; convert to scene units.
    if (
      now - tmp.boxAt > 0.4 ||
      tmp.boxW !== size.width ||
      tmp.boxH !== size.height
    ) {
      tmp.box = dogBox(size.width, size.height)
      tmp.boxAt = now
      tmp.boxW = size.width
      tmp.boxH = size.height
    }
    const box = tmp.box
    const unit = viewport.height / size.height
    const dogH = box.height * unit
    const scale = dogH / PLANE_H
    if (group.current) {
      group.current.scale.setScalar(scale)
      group.current.position.set(
        (box.left + box.width / 2 - size.width / 2) * unit,
        viewport.height / 2 -
          (box.top + box.height / 2) * unit +
          (reduced ? 0 : breath * 0.006),
        0
      )
      group.current.rotation.y = reduced ? 0 : Math.sin(t * 0.24) * 0.03
      group.current.updateMatrixWorld()

      // Nose position in world space (for scent particles & outward pet bursts).
      tmp.nose.set(
        (NOSE_UV.x - 0.5) * PLANE_W,
        (NOSE_UV.y - 0.5) * PLANE_H,
        0.98 * DEPTH
      )
      tmp.nose.sub(PIVOT).applyMatrix3(uniforms.uHeadRot.value).add(PIVOT)
      shared.noseWorld.copy(group.current.localToWorld(tmp.nose))

      const eyeL = projectFeatureScreen(
        EYE_L,
        0.62 * DEPTH,
        uniforms.uHeadRot.value,
        group.current,
        camera,
        size.width,
        size.height,
        tmp.eyeL
      )
      const eyeR = projectFeatureScreen(
        EYE_R,
        0.62 * DEPTH,
        uniforms.uHeadRot.value,
        group.current,
        camera,
        size.width,
        size.height,
        tmp.eyeR
      )
      const eyeSpan = Math.hypot(eyeR.x - eyeL.x, eyeR.y - eyeL.y)
      setEyesScreen(
        signals,
        eyeL.x,
        eyeL.y,
        eyeR.x,
        eyeR.y,
        Math.max(30, eyeSpan * 0.44)
      )
      const nosePt = projectFeatureScreen(
        NOSE_UV,
        0.98 * DEPTH,
        uniforms.uHeadRot.value,
        group.current,
        camera,
        size.width,
        size.height,
        tmp.nosePt
      )
      setNoseScreen(signals, nosePt.x, nosePt.y, Math.max(26, eyeSpan * 0.34))
    }
  })

  return (
    <group ref={group}>
      <mesh geometry={geometry} material={material} frustumCulled={false} />
    </group>
  )
}

/* -------------------------------------------------------------------------- */
/* Environment                                                                */
/* -------------------------------------------------------------------------- */

function Backdrop({
  signals,
  shared,
}: {
  signals: DogSignals
  shared: SceneShared
}) {
  const { camera, viewport, size } = useThree()
  const z = -2.5
  const vp = viewport.getCurrentViewport(camera, new THREE.Vector3(0, 0, z))
  const desktop = isDesktopWidth(size.width)

  const uniforms = React.useMemo(() => {
    const p = paletteFor(1)
    return {
      uTime: { value: 0 },
      uAspect: { value: 1 },
      uTop: { value: p.top.clone() },
      uBottom: { value: p.bottom.clone() },
      uGlow: { value: p.glow.clone() },
      uBlob: { value: p.blob.clone() },
      uGlowStrength: { value: p.glowStrength },
      uGlowPos: { value: new THREE.Vector2(0.25, 0.5) },
    }
  }, [])

  const material = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: backdropVertexShader,
        fragmentShader: backdropFragmentShader,
        depthWrite: false,
      }),
    [uniforms]
  )
  React.useEffect(() => () => material.dispose(), [material])

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05)
    const p = paletteFor(signals.stage)
    const k = 1 - Math.exp(-dt * 0.9)
    uniforms.uTime.value = signals.reducedMotion ? 0 : state.clock.elapsedTime
    uniforms.uAspect.value = vp.width / vp.height
    uniforms.uTop.value.lerp(p.top, k)
    uniforms.uBottom.value.lerp(p.bottom, k)
    uniforms.uGlow.value.lerp(p.glow, k)
    uniforms.uBlob.value.lerp(p.blob, k)
    uniforms.uGlowStrength.value +=
      (p.glowStrength - uniforms.uGlowStrength.value) * k
    if (desktop) uniforms.uGlowPos.value.set(0.25, 0.5)
    else {
      const eyes = dogEyes(size.width, size.height)
      uniforms.uGlowPos.value.set(eyes.x / size.width, 1 - eyes.y / size.height)
    }
    shared.light.lerp(p.light, k)
  })

  return (
    <mesh
      position={[0, 0, z]}
      scale={[vp.width * 1.02, vp.height * 1.02, 1]}
      material={material}
      frustumCulled={false}
    >
      <planeGeometry args={[1, 1]} />
    </mesh>
  )
}

const AMBIENT_COUNT = 64
const SCENT_COUNT = 72

const MINT = new THREE.Color("#9ED8BE")
const GOLD = new THREE.Color("#E8C07A")
const PALE = new THREE.Color("#DDF1E7")
// Richer tones for answer scent, so the stream reads against the warm cream.
const SCENT_MINT = new THREE.Color("#5FBF98")
const SCENT_GOLD = new THREE.Color("#E0A63F")

function Motes({
  signals,
  shared,
}: {
  signals: DogSignals
  shared: SceneShared
}) {
  const { viewport, camera, size, gl } = useThree()
  const total = AMBIENT_COUNT + SCENT_COUNT

  const { geometry, seeds, scentState, baseSizes } = React.useMemo(() => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(total * 3)
    const sizes = new Float32Array(total)
    const alpha = new Float32Array(total)
    const colors = new Float32Array(total * 3)
    const seedArr: Array<{
      x: number
      y: number
      z: number
      speed: number
      phase: number
    }> = []
    for (let i = 0; i < total; i++) {
      const scentMote = i >= AMBIENT_COUNT
      const c = scentMote
        ? i % 3 === 0
          ? SCENT_GOLD
          : SCENT_MINT
        : i % 3 === 0
          ? GOLD
          : i % 3 === 1
            ? MINT
            : PALE
      colors.set([c.r, c.g, c.b], i * 3)
      sizes[i] =
        i < AMBIENT_COUNT ? 6 + Math.random() * 14 : 9 + Math.random() * 9
      seedArr.push({
        x: Math.random(),
        y: Math.random(),
        z: -1.6 + Math.random() * 2.4,
        speed: 0.01 + Math.random() * 0.025,
        phase: Math.random() * Math.PI * 2,
      })
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3))
    g.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1))
    g.setAttribute("aAlpha", new THREE.BufferAttribute(alpha, 1))
    g.setAttribute("aColor", new THREE.BufferAttribute(colors, 3))
    const scent = Array.from({ length: SCENT_COUNT }, () => ({
      active: false,
      outward: false,
      notifiedArrival: false,
      start: new THREE.Vector3(),
      ctrl: new THREE.Vector3(),
      end: new THREE.Vector3(),
      t0: 0,
      dur: 1,
      // Scent-trail character: a gentle curl around the path, and its own size.
      curl: 0,
      curlFreq: 0,
      curlPhase: 0,
      size: 10,
    }))
    return {
      geometry: g,
      seeds: seedArr,
      scentState: scent,
      baseSizes: sizes.slice(),
    }
  }, [total])

  const uniforms = React.useMemo(() => ({ uPixelRatio: { value: 1 } }), [])
  const tmp = React.useMemo(
    () => ({
      v: new THREE.Vector3(),
      dir: new THREE.Vector3(),
      tangent: new THREE.Vector3(),
      normal: new THREE.Vector3(),
      lastSniff: -10,
    }),
    []
  )
  const material = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: motesVertexShader,
        fragmentShader: motesFragmentShader,
        transparent: true,
        depthWrite: false,
      }),
    [uniforms]
  )
  React.useEffect(() => () => material.dispose(), [material])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    uniforms.uPixelRatio.value = gl.getPixelRatio()
    const pos = geometry.getAttribute("position") as THREE.BufferAttribute
    const alpha = geometry.getAttribute("aAlpha") as THREE.BufferAttribute
    const reduced = signals.reducedMotion

    // Ambient motes drift slowly upward like pollen in warm light.
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      const s = seeds[i]
      const y = reduced ? s.y : (s.y + t * s.speed) % 1
      const x = s.x + (reduced ? 0 : Math.sin(t * 0.3 + s.phase) * 0.012)
      pos.setXYZ(
        i,
        (x - 0.5) * viewport.width * 1.3,
        (y - 0.5) * viewport.height * 1.2,
        s.z
      )
      const edge = Math.sin(y * Math.PI)
      alpha.setX(i, 0.28 * edge * (0.6 + 0.4 * Math.sin(t * 0.8 + s.phase)))
    }

    // Incoming answer scent bursts: travel to the dog's nose and trigger a sniff on arrival.
    while (signals.scent.length) {
      const burst = signals.scent.shift()!
      // The answer sits on the conversation panel, which covers the canvas.
      // Start the stream at the panel's edge nearest the dog (where the DOM
      // wisps from scent-puff hand over), so the whole journey is visible.
      let bx = burst.x
      let by = burst.y
      const panel = document.querySelector("main")?.getBoundingClientRect()
      if (panel && bx >= panel.left && by >= panel.top) {
        if (panel.left > size.width * 0.3) bx = panel.left - 14
        else by = panel.top - 14
      }
      const ndcX = (bx / size.width) * 2 - 1
      const ndcY = -(by / size.height) * 2 + 1
      tmp.v.set(ndcX, ndcY, 0.5).unproject(camera)
      tmp.dir.copy(tmp.v).sub(camera.position).normalize()
      const dist = (0.6 - camera.position.z) / tmp.dir.z
      const start = camera.position.clone().add(tmp.dir.multiplyScalar(dist))
      // A stream of wisps lifts off the answer and is drawn into the nose
      // in a single, gently curling scent trail.
      const lift = 0.3 + Math.random() * 0.25
      const sway = (Math.random() - 0.5) * 0.35
      let spawned = 0
      for (const p of scentState) {
        if (p.active || spawned >= 22) continue
        p.active = true
        p.outward = false
        p.notifiedArrival = false
        p.start
          .copy(start)
          .add(
            new THREE.Vector3(
              (Math.random() - 0.5) * 0.3,
              (Math.random() - 0.5) * 0.08,
              0
            )
          )
        p.ctrl
          .copy(p.start)
          .lerp(shared.noseWorld, 0.45)
          .add(
            new THREE.Vector3(sway + (Math.random() - 0.5) * 0.08, lift, 0.18)
          )
        p.t0 = t + spawned * 0.035 + (spawned > 11 ? 0.18 : 0) // two short draws: sniff-sniff
        p.dur = 1.05 + Math.random() * 0.3
        p.curl = 0.035 + Math.random() * 0.05
        p.curlFreq = 2 + Math.random() * 1.5
        p.curlPhase = Math.random() * Math.PI * 2
        p.size = 11 + Math.random() * 12
        spawned++
      }
    }

    // Outward joyful scent sparkles when the user clicks/pets the dog directly.
    while (signals.outwardBursts > 0) {
      signals.outwardBursts -= 1
      let spawned = 0
      for (const p of scentState) {
        if (p.active || spawned >= 16) continue
        const angle = (spawned / 16) * Math.PI * 2 + Math.random() * 0.35
        const radius = 0.26 + Math.random() * 0.32
        p.active = true
        p.outward = true
        p.notifiedArrival = true
        p.start.copy(shared.noseWorld)
        p.end.set(
          shared.noseWorld.x + Math.cos(angle) * radius,
          shared.noseWorld.y + Math.sin(angle) * radius + 0.12,
          shared.noseWorld.z + 0.16
        )
        p.ctrl
          .copy(shared.noseWorld)
          .lerp(p.end, 0.5)
          .add(new THREE.Vector3(0, 0.12, 0.08))
        p.t0 = t + spawned * 0.02
        p.dur = 0.78 + Math.random() * 0.28
        p.curl = 0
        p.size = 9 + Math.random() * 8
        spawned++
      }
    }

    const sizeAttr = geometry.getAttribute("aSize") as THREE.BufferAttribute
    scentState.forEach((p, j) => {
      const i = AMBIENT_COUNT + j
      sizeAttr.setX(i, baseSizes[i])
      if (!p.active) {
        alpha.setX(i, 0)
        return
      }
      const k = (t - p.t0) / p.dur
      if (k < 0) {
        alpha.setX(i, 0)
        return
      }
      if (k >= 1) {
        p.active = false
        alpha.setX(i, 0)
        return
      }
      if (!p.outward && !p.notifiedArrival && k > 0.8) {
        p.notifiedArrival = true
        // Rhythmic sniffs as the scent arrives, not a twitch per particle.
        if (t - tmp.lastSniff > 0.32) {
          tmp.lastSniff = t
          triggerDogSniff(signals)
        }
      }
      const target = p.outward ? p.end : shared.noseWorld
      let e: number
      if (p.outward) {
        e = 1 - Math.pow(1 - k, 3) // bursts out quickly, then floats
      } else {
        // Inhale: a lazy lift-off that accelerates into the nose, with a
        // slight surge-pause-surge so it reads as a dog's sniffing rhythm.
        const inhale = Math.pow(k, 2.1)
        e = Math.min(1, inhale + Math.sin(k * Math.PI * 4) * 0.025 * (1 - k))
      }
      const u = 1 - e
      let x = u * u * p.start.x + 2 * u * e * p.ctrl.x + e * e * target.x
      let y = u * u * p.start.y + 2 * u * e * p.ctrl.y + e * e * target.y
      const z = u * u * p.start.z + 2 * u * e * p.ctrl.z + e * e * target.z
      if (p.curl > 0) {
        // Curl sideways around the path; the trail narrows as it nears the nose.
        tmp.tangent
          .set(
            2 * u * (p.ctrl.x - p.start.x) + 2 * e * (target.x - p.ctrl.x),
            2 * u * (p.ctrl.y - p.start.y) + 2 * e * (target.y - p.ctrl.y),
            0
          )
          .normalize()
        tmp.normal.set(-tmp.tangent.y, tmp.tangent.x, 0)
        const wave =
          Math.sin(k * Math.PI * 2 * p.curlFreq + p.curlPhase + t * 1.5) *
          p.curl *
          (1 - e)
        x += tmp.normal.x * wave
        y += tmp.normal.y * wave
      }
      pos.setXYZ(i, x, y, z)
      if (p.outward) {
        sizeAttr.setX(i, p.size)
        alpha.setX(i, Math.sin(k * Math.PI) * 0.95)
      } else {
        // Wisps swell as they lift, then shrink and brighten as they're inhaled.
        sizeAttr.setX(
          i,
          p.size *
            (0.55 + Math.sin(Math.min(k * 1.4, 1) * Math.PI * 0.5) * 0.75) *
            (1 - e * 0.6)
        )
        alpha.setX(i, Math.min(1, k * 5) * (1 - Math.pow(k, 6)) * 0.9)
      }
    })

    pos.needsUpdate = true
    alpha.needsUpdate = true
    sizeAttr.needsUpdate = true
  })

  return (
    <points
      geometry={geometry}
      material={material}
      frustumCulled={false}
      renderOrder={2}
    />
  )
}

/* -------------------------------------------------------------------------- */
/* Canvas                                                                     */
/* -------------------------------------------------------------------------- */

export default function DogCanvas({
  signals,
  onReady,
  onError,
  paused = false,
}: {
  signals: DogSignals
  onReady: () => void
  onError: () => void
  /** Stops rendering while the dog is fully covered (saves battery on phones). */
  paused?: boolean
}) {
  const shared = React.useMemo<SceneShared>(
    () => ({
      noseWorld: new THREE.Vector3(),
      light: new THREE.Color("#FFF3DE"),
    }),
    []
  )

  return (
    <Canvas
      frameloop={paused ? "never" : "always"}
      flat
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 4], fov: 30, near: 0.1, far: 20 }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      }}
      style={{ pointerEvents: "none" }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault()
          onError()
        })
      }}
    >
      <Backdrop signals={signals} shared={shared} />
      <React.Suspense fallback={null}>
        <ReliefDog signals={signals} shared={shared} onReady={onReady} />
      </React.Suspense>
      <Motes signals={signals} shared={shared} />
    </Canvas>
  )
}
