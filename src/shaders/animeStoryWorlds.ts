export const animeStoryVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

/**
 * 1. GHIBLI MEADOW — Painterly anime twilight hills, towering sunlit cumulus clouds,
 * subtle wind grass sway, and warm golden dusk glow (original procedural artwork).
 */
export const ghibliMeadowFragmentShader = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform float uScroll;
  uniform float uReadabilityDim;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.02 + vec2(1.7, 3.1);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 px = (uPointer - 0.5) * vec2(0.04, 0.025);

    // Emerald-teal twilight sky fading into warm butter-gold horizon
    vec3 skyTop = vec3(0.026, 0.082, 0.108);
    vec3 skyMid = vec3(0.068, 0.195, 0.205);
    vec3 skyHor = vec3(0.380, 0.425, 0.295);
    vec3 sunRim = vec3(0.950, 0.840, 0.520);

    vec3 col = mix(skyHor, skyMid, smoothstep(0.08, 0.52, uv.y));
    col = mix(col, skyTop, smoothstep(0.45, 1.0, uv.y));

    // Low golden sun haze behind distant hills
    vec2 sunPos = vec2(0.28 * aspect, -0.18) + px * 0.6;
    float sd = length(p - sunPos);
    col += sunRim * exp(-sd * 2.1) * 0.34;

    // Towering painterly anime cumulus clouds drifting calmly
    vec2 cp = vec2(p.x * 1.15 + uTime * 0.016, (uv.y - 0.12) * 2.6) + px * 0.85;
    float cn = fbm(cp * 1.5);
    float cStep = smoothstep(0.46, 0.72, cn) * smoothstep(0.14, 0.34, uv.y) * smoothstep(0.92, 0.35, uv.y);
    float edge = fbm(cp * 1.5 + vec2(0.03, -0.08));
    float lit = clamp((cn - edge) * 3.0 + 0.45, 0.0, 1.0);
    vec3 cDark = vec3(0.09, 0.20, 0.22);
    vec3 cBright = vec3(0.82, 0.88, 0.74);
    col = mix(col, mix(cDark, cBright, smoothstep(0.2, 0.85, lit)), cStep * 0.56);

    // Subtle stars peeking at top zenith
    vec2 sg = fract((uv + px * 0.25) * 115.0) - 0.5;
    vec2 sid = floor((uv + px * 0.25) * 115.0);
    float sr = hash(sid);
    if (sr > 0.975 && uv.y > 0.55) {
      float tw = 0.5 + 0.5 * sin(uTime * 2.2 + sr * 40.0);
      col += vec3(0.95, 0.98, 0.82) * smoothstep(0.10, 0.0, length(sg)) * tw * smoothstep(0.55, 0.9, uv.y);
    }

    // Layered rolling meadow hill silhouettes with subtle wind sway
    float wind = sin(uv.x * 8.0 - uTime * 0.9) * 0.004;
    float hill1 = 0.21 + sin(uv.x * 3.2 + 0.8) * 0.045 + fbm(vec2(uv.x * 4.0, 1.2)) * 0.03;
    float hill2 = 0.13 + sin(uv.x * 4.6 - 1.1) * 0.038 + wind;
    if (uv.y < hill1) {
      col = mix(col, vec3(0.040, 0.115, 0.098), 0.85);
      col += vec3(0.45, 0.62, 0.30) * exp(-(hill1 - uv.y) * 24.0) * 0.22;
    }
    if (uv.y < hill2) {
      col = vec3(0.022, 0.064, 0.056);
      col += vec3(0.70, 0.86, 0.42) * exp(-(hill2 - uv.y) * 30.0) * 0.18;
    }

    // Readability darkening veil
    col = mix(col, vec3(0.020, 0.048, 0.044), clamp(0.22 + uReadabilityDim * 0.34, 0.22, 0.56));
    col += (hash(uv * uResolution + fract(uTime) * 100.0) - 0.5) * 0.016;
    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * 2. TORII SUNSET — Dramatic anime sunset crimson-gold sky over a vermilion
 * Torii shrine gate silhouette reflected across calm lake water.
 */
export const toriiSunsetFragmentShader = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform float uScroll;
  uniform float uReadabilityDim;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = mat2(0.8, 0.6, -0.6, 0.8) * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  // Stylized Torii gate SDF positioned on the right side so Hero text stays clear
  float toriiMask(vec2 p, vec2 c) {
    vec2 q = p - c;
    // Two vertical pillars
    float leftP = step(abs(q.x + 0.13), 0.018) * step(-0.24, q.y) * step(q.y, 0.10);
    float rightP = step(abs(q.x - 0.13), 0.018) * step(-0.24, q.y) * step(q.y, 0.10);
    // Lower tie beam (nuki)
    float nuki = step(abs(q.x), 0.19) * step(abs(q.y - 0.03), 0.014);
    // Upper curved lintel (kasagi)
    float curve = q.x * q.x * 0.45;
    float kasagi = step(abs(q.x), 0.23) * step(abs(q.y - (0.105 + curve)), 0.020);
    // Center tablet
    float tablet = step(abs(q.x), 0.024) * step(0.035, q.y) * step(q.y, 0.095);
    return clamp(leftP + rightP + nuki + kasagi + tablet, 0.0, 1.0);
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 px = (uPointer - 0.5) * vec2(0.035, 0.02);

    float horizon = 0.26;
    vec2 sunPos = vec2(0.30 * aspect, -0.14) + px * 0.5;

    // Dramatic Suzume / Shinkai dusk palette
    vec3 skyTop = vec3(0.055, 0.038, 0.115);
    vec3 skyMid = vec3(0.340, 0.105, 0.190);
    vec3 skyHor = vec3(0.840, 0.340, 0.230);
    vec3 gold   = vec3(1.000, 0.720, 0.380);

    vec3 col = mix(skyHor, skyMid, smoothstep(horizon, 0.56, uv.y));
    col = mix(col, skyTop, smoothstep(0.50, 1.0, uv.y));

    // Glowing sunset orb
    float sd = length(p - sunPos);
    col += gold * exp(-sd * 2.6) * 0.52;
    col += vec3(1.0, 0.42, 0.28) * exp(-sd * 1.4) * 0.26;

    // Sweeping sunset clouds
    float cn = fbm(vec2(p.x * 1.8 + uTime * 0.022, uv.y * 3.8) + px * 0.7);
    float cBand = smoothstep(horizon + 0.04, 0.48, uv.y) * smoothstep(0.95, 0.42, uv.y);
    float cAlpha = smoothstep(0.45, 0.76, cn) * cBand;
    vec3 cloudCol = mix(vec3(0.24, 0.07, 0.13), gold, exp(-sd * 2.2) * 0.85);
    col = mix(col, cloudCol, cAlpha * 0.55);

    vec2 gateCenter = vec2(0.30 * aspect, horizon - 0.5 + 0.20) + px * 0.35;
    if (uv.y >= horizon) {
      float gate = toriiMask(p, gateCenter);
      col = mix(col, vec3(0.14, 0.022, 0.026), gate * 0.92);
      // Warm rim on Torii silhouette edges
      float rimGlow = exp(-length(p - gateCenter) * 4.5) * 0.18;
      col += vec3(1.0, 0.44, 0.28) * rimGlow;
    } else {
      // Shimmering lake reflection below horizon
      float ripple = sin(uv.y * 160.0 + uTime * 2.8 + uv.x * 18.0) * 0.008;
      vec2 rp = vec2(p.x + ripple, (horizon - 0.5) * 2.0 - p.y);
      float rGate = toriiMask(rp, gateCenter);
      vec3 waterBase = mix(vec3(0.05, 0.024, 0.055), vec3(0.55, 0.21, 0.17), smoothstep(0.0, horizon, uv.y) * 0.55);
      waterBase += gold * exp(-abs(p.x - sunPos.x) * 6.5) * smoothstep(0.0, horizon, uv.y) * 0.36 * (0.7 + 0.3 * sin(uv.y * 220.0 - uTime * 3.0));
      col = mix(waterBase, vec3(0.08, 0.015, 0.02), rGate * 0.55);
    }

    // Readability veil (stronger on left side for crisp Hero copy)
    float leftVeil = smoothstep(0.58, 0.0, uv.x) * 0.42;
    col = mix(col, vec3(0.036, 0.018, 0.038), clamp(0.20 + uReadabilityDim * 0.34 + leftVeil * 0.5, 0.20, 0.62));
    col += (hash(uv * uResolution + fract(uTime) * 100.0) - 0.5) * 0.018;
    gl_FragColor = vec4(col, 1.0);
  }
`;
