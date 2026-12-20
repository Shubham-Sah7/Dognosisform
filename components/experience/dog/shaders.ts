/*
 * Painted-relief dog shaders.
 *
 * The hand-painted illustration is mapped onto a finely subdivided plane and
 * pushed into real depth by a rig map (R = depth, G = head weight,
 * B = chest/breathing weight). Lighting is computed from that depth so the
 * painting responds to light as the head moves, while staying faithful to the
 * original brushwork.
 */

export const dogVertexShader = /* glsl */ `
  uniform sampler2D uRig;
  uniform float uDepth;
  uniform vec2 uPlane;
  uniform vec2 uTexel;
  uniform mat3 uHeadRot;
  uniform vec3 uPivot;
  uniform float uBreath;
  uniform float uSniff;
  uniform float uEarPerk;
  uniform float uSway;
  uniform float uWarmth;
  uniform vec2 uNoseUv;
  uniform vec4 uEyeL;
  uniform vec4 uEyeR;
  uniform float uSquintL;
  uniform float uSquintR;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  float depthAt(vec2 uv) { return texture2D(uRig, uv).r; }

  void main() {
    vUv = uv;
    vec3 rig = texture2D(uRig, uv).rgb;

    vec3 p = position;
    p.z += rig.r * uDepth;

    // Breathing: the chest rises and swells gently.
    p.z += rig.b * uBreath * 0.042;
    p.y += rig.b * uBreath * 0.015;

    // Playful wag / body sway when happy or petted.
    float bodyW = clamp(rig.b * 1.15 + (1.0 - rig.g) * 0.45, 0.0, 1.0);
    p.x += bodyW * uSway * 0.022;
    p.y += bodyW * abs(uSway) * 0.008;

    // Surface normal from the depth field.
    float dx = depthAt(uv + vec2(uTexel.x, 0.0)) - depthAt(uv - vec2(uTexel.x, 0.0));
    float dy = depthAt(uv + vec2(0.0, uTexel.y)) - depthAt(uv - vec2(0.0, uTexel.y));
    vec3 n = normalize(vec3(
      -dx * uDepth / (2.0 * uTexel.x * uPlane.x),
      -dy * uDepth / (2.0 * uTexel.y * uPlane.y),
      1.0
    ));

    // Nose twitch / sniff flare localized cleanly around the snout.
    vec2 nd = (uv - uNoseUv) / vec2(0.08, 0.065);
    float noseW = exp(-dot(nd, nd));
    p.y += noseW * uSniff * 0.018;
    p.z += noseW * uSniff * 0.028;
    p.x += (uv.x - uNoseUv.x) * noseW * uSniff * 0.055;

    // Gentle mouth-corner softness when happy or warm.
    vec2 ml = (uv - vec2(uNoseUv.x - 0.065, uNoseUv.y - 0.085)) / vec2(0.045, 0.03);
    vec2 mr = (uv - vec2(uNoseUv.x + 0.065, uNoseUv.y - 0.085)) / vec2(0.045, 0.03);
    p.y += (exp(-dot(ml, ml)) + exp(-dot(mr, mr))) * clamp(uWarmth, 0.0, 1.0) * 0.0055;

    // Subtle cheek lift directly beneath each squinting eye.
    vec2 cl = (uv - vec2(uEyeL.x, uEyeL.y - 0.038)) / vec2(0.075, 0.05);
    vec2 cr = (uv - vec2(uEyeR.x, uEyeR.y - 0.038)) / vec2(0.075, 0.05);
    p.y += exp(-dot(cl, cl)) * uSquintL * 0.013;
    p.y += exp(-dot(cr, cr)) * uSquintR * 0.013;

    // Gentle ear perk on left and right ears when listening or petted.
    float earBand = smoothstep(0.68, 0.78, uv.y) * (1.0 - smoothstep(0.92, 0.99, uv.y));
    float earLeft = (1.0 - smoothstep(0.16, 0.27, uv.x)) * earBand;
    float earRight = smoothstep(0.66, 0.78, uv.x) * earBand;
    float earW = (earLeft + earRight) * rig.g;
    p.y += earW * uEarPerk * 0.020;
    p.x += (earRight - earLeft) * uEarPerk * 0.015;

    // Head pose: rotate the head region around the neck, blending through it.
    float hw = rig.g;
    vec3 turned = uHeadRot * (p - uPivot) + uPivot;
    p = mix(p, turned, hw);
    n = normalize(mix(n, uHeadRot * n, hw));

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vViewPos = -mv.xyz;
    vNormal = normalize(normalMatrix * n);
    gl_Position = projectionMatrix * mv;
  }
`

export const dogFragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uBlink;
  uniform float uSquintL;
  uniform float uSquintR;
  uniform vec4 uEyeL;
  uniform vec4 uEyeR;
  uniform vec2 uEyeGaze;
  uniform vec2 uNoseUv;
  uniform float uSniff;
  uniform float uWarmth;
  uniform vec3 uLightDir;
  uniform vec3 uLightCol;
  uniform vec3 uAmbient;
  uniform vec3 uRimCol;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  // Subtle iris gaze shift restricted inside the dark pupil/iris so surrounding fur stays untouched.
  vec2 eyeGazeUv(vec2 uv, vec4 eye, vec2 gaze) {
    float r = length((uv - eye.xy) / eye.zw);
    float pupilZone = smoothstep(0.85, 0.35, r);
    return gaze * vec2(-0.0042, -0.0024) * pupilZone;
  }

  // Adds natural double catchlight sparkles inside the open iris before eyelid cover.
  vec3 eyeGlint(vec2 uv, vec4 eye, vec3 base, vec2 gaze, float warmth) {
    vec2 center = eye.xy + gaze * vec2(0.0075, 0.004);
    vec2 glintMain = center + vec2(-eye.z * 0.19, eye.w * 0.22);
    float dMain = length((uv - glintMain) / vec2(eye.z * 0.24, eye.w * 0.32));
    float spotMain = 1.0 - smoothstep(0.22, 1.0, dMain);

    vec2 glintFill = center + vec2(eye.z * 0.24, -eye.w * 0.18);
    float dFill = length((uv - glintFill) / vec2(eye.z * 0.14, eye.w * 0.2));
    float spotFill = 1.0 - smoothstep(0.25, 1.0, dFill);

    vec3 glowCol = vec3(0.25, 0.21, 0.15) * (1.0 + warmth * 0.45);
    base = mix(base, base + glowCol, spotMain * 0.68);
    base = mix(base, base + glowCol * 0.5, spotFill * 0.32);
    return base;
  }

  // Paints upper blink lid and a curved happy lower-cheek squint crescent.
  vec3 eyelid(vec2 uv, vec4 eye, vec3 base, float blink, float squint) {
    vec2 d = (uv - eye.xy) / eye.zw;
    float r = length(d);
    float sq = clamp(squint, 0.0, 1.0);
    if (blink < 0.002 && sq < 0.002) return base;
    if (r > 1.75) return base;

    float inside = 1.0 - smoothstep(1.05, 1.5, r);
    vec3 col = base;

    // Upper eyelid (full closure on blink, gentle half-hood on squint).
    float topAmt = max(blink, sq * 0.52);
    if (topAmt > 0.002) {
      float topCurve = 0.14 * d.x * d.x * sq;
      float edge = mix(1.25, -1.1, topAmt) + topCurve;
      float cover = smoothstep(edge - 0.18, edge + 0.18, d.y) * inside;
      vec3 topFur = texture2D(uMap, vec2(uv.x, eye.y + eye.w * 2.6 + (d.y - edge) * eye.w * 0.35)).rgb;
      col = mix(col, topFur * 0.94, cover);
      float lash = (1.0 - smoothstep(0.0, 0.2, abs(d.y - edge))) * inside * smoothstep(0.02, 0.12, topAmt);
      col = mix(col, col * 0.42, lash * 0.72);
    }

    // Lower lid / cheek rising into a smiling crescent when squinting.
    if (sq > 0.002) {
      float botCurve = -0.24 * d.x * d.x;
      float botEdge = mix(-1.35, 0.02, sq) + botCurve;
      float botCover = (1.0 - smoothstep(botEdge - 0.18, botEdge + 0.18, d.y)) * inside;
      vec3 botFur = texture2D(uMap, vec2(uv.x, eye.y - eye.w * 2.6 + (d.y - botEdge) * eye.w * 0.3)).rgb;
      col = mix(col, botFur * 0.97, botCover);
      float botCrease = (1.0 - smoothstep(0.0, 0.22, abs(d.y - botEdge))) * inside * smoothstep(0.08, 0.28, sq);
      col = mix(col, col * 0.52, botCrease * 0.6);
    }

    return col;
  }

  void main() {
    vec2 sampleUv = vUv
      + eyeGazeUv(vUv, uEyeL, uEyeGaze)
      + eyeGazeUv(vUv, uEyeR, uEyeGaze);
    vec4 tex = texture2D(uMap, sampleUv);
    if (tex.a < 0.03) discard;

    vec3 base = tex.rgb;
    base = eyeGlint(vUv, uEyeL, base, uEyeGaze, uWarmth);
    base = eyeGlint(vUv, uEyeR, base, uEyeGaze, uWarmth);
    base = eyelid(vUv, uEyeL, base, uBlink, uSquintL);
    base = eyelid(vUv, uEyeR, base, uBlink, uSquintR);

    vec3 n = normalize(vNormal);
    vec3 v = normalize(vViewPos);
    vec3 l = normalize(uLightDir);
    vec3 h = normalize(l + v);

    // Subtle wet-leather nose specular highlight aligned with golden light + sniff warmth.
    vec2 nd = (vUv - uNoseUv) / vec2(0.055, 0.042);
    float noseArea = exp(-dot(nd, nd));
    float noseSpec = pow(max(dot(n, h), 0.0), 18.0) * noseArea;
    base += vec3(0.24, 0.20, 0.14) * noseSpec * (0.28 + clamp(uSniff, 0.0, 1.0) * 0.58 + uWarmth * 0.18);

    float diff = max(dot(n, l), 0.0);
    float wrap = 0.55 + 0.45 * diff;
    float rim = pow(1.0 - max(dot(n, v), 0.0), 2.35);

    vec3 col = base * (uAmbient + uLightCol * wrap);
    col += uRimCol * rim * (0.34 + uWarmth * 0.24);

    gl_FragColor = vec4(col, tex.a * uOpacity);
    #include <colorspace_fragment>
  }
`

/* Environment backdrop: golden-hour ground, drifting organic forms, fine gold arcs. */
export const backdropVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const backdropFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uAspect;
  uniform vec3 uTop;
  uniform vec3 uBottom;
  uniform vec3 uGlow;
  uniform vec3 uBlob;
  uniform vec2 uGlowPos;
  uniform float uGlowStrength;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }

  float blob(vec2 p, vec2 c, float r, float t) {
    vec2 d = p - c;
    float a = atan(d.y, d.x);
    float wobble = 0.08 * sin(a * 3.0 + t) + 0.05 * sin(a * 5.0 - t * 1.3);
    return 1.0 - smoothstep(r * (1.0 + wobble) - 0.18, r * (1.0 + wobble) + 0.18, length(d));
  }

  float arc(vec2 p, vec2 c, float r, float w) {
    return 1.0 - smoothstep(0.0, w, abs(length(p - c) - r));
  }

  void main() {
    vec2 p = vec2(vUv.x * uAspect, vUv.y);
    float t = uTime * 0.05;

    vec3 col = mix(uBottom, uTop, smoothstep(0.0, 1.0, vUv.y));

    vec2 g = vec2(uGlowPos.x * uAspect, uGlowPos.y);
    float glow = exp(-pow(length(p - g) / 0.55, 2.0));
    col = mix(col, uGlow, glow * uGlowStrength);

    float b1 = blob(p, vec2(0.05 * uAspect, 0.08) + 0.03 * vec2(sin(t), cos(t * 0.8)), 0.42, t * 2.0);
    float b2 = blob(p, vec2(0.98 * uAspect, 0.2) + 0.03 * vec2(cos(t * 0.7), sin(t)), 0.36, -t * 1.6);
    float b3 = blob(p, vec2(0.62 * uAspect, 1.05) + 0.02 * vec2(sin(t * 0.5), 0.0), 0.3, t * 1.2);
    col = mix(col, uBlob, (b1 * 0.35 + b2 * 0.22 + b3 * 0.18));

    float arcs = arc(p, vec2(0.18 * uAspect, 0.5), 0.62, 0.0022) * smoothstep(0.1, 0.4, vUv.y) * (1.0 - smoothstep(0.85, 1.0, vUv.y));
    arcs += arc(p, vec2(-0.05 * uAspect, -0.2), 0.55, 0.0018) * 0.8;
    col = mix(col, vec3(0.85, 0.71, 0.43), arcs * 0.55);

    col += (noise(vUv * 900.0 + uTime) - 0.5) * 0.018;

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

export const motesVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;
  varying float vAlpha;
  varying vec3 vColor;
  uniform float uPixelRatio;
  void main() {
    vAlpha = aAlpha;
    vColor = aColor;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixelRatio * (3.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`

export const motesFragmentShader = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    if (a * vAlpha < 0.01) discard;
    gl_FragColor = vec4(vColor, a * vAlpha);
    #include <colorspace_fragment>
  }
`
