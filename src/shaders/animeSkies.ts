export const animeQuadVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

/** 1. NEO-TOKYO RAIN — Midnight skyline silhouettes, glowing window bokeh & wet mist */
export const neoTokyoFragmentShader = /* glsl */ `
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
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.05;
      a *= 0.5;
    }
    return v;
  }

  float skyline(float x, float scale, float minH, float maxH, float seed) {
    float col = floor(x * scale);
    float h = mix(minH, maxH, hash(vec2(col, seed)));
    return h;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 px = (uPointer - 0.5) * vec2(0.04, 0.02);

    // Midnight cyan-violet rain sky
    vec3 topCol = vec3(0.018, 0.025, 0.068);
    vec3 midCol = vec3(0.045, 0.068, 0.165);
    vec3 botCol = vec3(0.115, 0.068, 0.185);
    vec3 col = mix(botCol, midCol, smoothstep(0.0, 0.5, uv.y));
    col = mix(col, topCol, smoothstep(0.45, 1.0, uv.y));

    // Soft glowing mist pools (restrained cyan left, magenta right)
    float mist = fbm(vec2(uv.x * 2.5 - uTime * 0.03, uv.y * 2.2) + px);
    col += vec3(0.06, 0.44, 0.72) * mist * smoothstep(0.62, 0.0, uv.y) * 0.34;
    col += vec3(0.68, 0.14, 0.46) * fbm(vec2(uv.x * 2.0 + uTime * 0.02, uv.y * 2.0)) * smoothstep(0.48, 0.0, uv.y) * smoothstep(0.25, 0.95, uv.x) * 0.28;

    // Distant skyline layer
    float sx1 = uv.x + px.x * 0.35 + uScroll * 0.02;
    float h1 = skyline(sx1, 18.0, 0.12, 0.44, 3.0);
    if (uv.y < h1) {
      col = mix(col, vec3(0.028, 0.038, 0.088), 0.78);
      vec2 winUv = fract(vec2(sx1 * 72.0, uv.y * 64.0));
      vec2 winId = floor(vec2(sx1 * 72.0, uv.y * 64.0));
      float lit = step(0.84, hash(winId));
      float flicker = 0.75 + 0.25 * sin(uTime * 1.8 + hash(winId + 4.0) * 30.0);
      float box = step(0.25, winUv.x) * step(winUv.x, 0.75) * step(0.28, winUv.y) * step(winUv.y, 0.78);
      vec3 winCol = mix(vec3(0.22, 0.78, 1.0), vec3(1.0, 0.42, 0.68), hash(winId + 9.0));
      col += winCol * lit * box * flicker * 0.42 * smoothstep(0.02, h1, uv.y);
    }

    // Foreground dark skyline silhouette
    float sx2 = uv.x + px.x * 0.75 + uScroll * 0.04;
    float h2 = skyline(sx2, 10.0, 0.06, 0.26, 11.0);
    if (uv.y < h2) {
      col = vec3(0.015, 0.020, 0.046);
      float edgeGlow = exp(-(h2 - uv.y) * 28.0);
      col += vec3(0.22, 0.74, 1.0) * edgeGlow * 0.18;
    }

    // Soft floating out-of-focus bokeh circles
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      vec2 bp = vec2(fract(0.14 + fi * 0.17 + sin(uTime * 0.12 + fi) * 0.04), 0.16 + hash(vec2(fi, 5.0)) * 0.34);
      float d = length((uv - bp) * vec2(aspect, 1.0));
      vec3 bc = mod(fi, 2.0) < 0.5 ? vec3(0.22, 0.78, 1.0) : vec3(1.0, 0.38, 0.66);
      col += bc * smoothstep(0.065, 0.01, d) * 0.11;
    }

    // Readability veil
    col = mix(col, vec3(0.016, 0.022, 0.052), clamp(0.16 + uReadabilityDim * 0.34, 0.16, 0.52));

    float grain = (hash(uv * uResolution + fract(uTime) * 100.0) - 0.5) * 0.02;
    col += grain;
    gl_FragColor = vec4(col, 1.0);
  }
`;

/** 2. CRIMSON ECLIPSE — Anime blood-moon eclipse, dark drifting clouds & ember glow */
export const crimsonEclipseFragmentShader = /* glsl */ `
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

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 px = (uPointer - 0.5) * vec2(0.05, 0.03);

    // Moody obsidian-crimson sky
    vec3 sky = mix(vec3(0.18, 0.035, 0.045), vec3(0.045, 0.016, 0.028), smoothstep(0.0, 0.68, uv.y));

    // Iconic eclipse moon positioned upper-center-right
    vec2 moonPos = vec2(0.24 * aspect, 0.14 - uScroll * 0.08) + px * 0.5;
    float md = length(p - moonPos);
    float pulse = 0.92 + 0.08 * sin(uTime * 1.4);

    // Corona glow
    sky += vec3(0.95, 0.24, 0.24) * exp(-md * 3.8) * 0.42 * pulse;
    sky += vec3(1.0, 0.52, 0.30) * exp(-abs(md - 0.165) * 48.0) * 0.85 * pulse;

    // Dark eclipsed lunar disc
    float disc = smoothstep(0.164, 0.156, md);
    sky = mix(sky, vec3(0.028, 0.010, 0.014), disc * 0.96);

    // Drifting ash / storm clouds passing in front
    float cl = fbm(vec2(p.x * 1.6 + uTime * 0.035, p.y * 2.4) + px * 0.8);
    float clMask = smoothstep(0.38, 0.82, cl) * smoothstep(0.92, 0.05, uv.y);
    vec3 cloudCol = mix(vec3(0.04, 0.014, 0.022), vec3(0.45, 0.08, 0.09), exp(-md * 2.2) * 0.65);
    sky = mix(sky, cloudCol, clMask * 0.62);

    // Horizon ember haze
    sky += vec3(0.62, 0.12, 0.10) * exp(-uv.y * 4.5) * 0.24;

    // Readability dim
    sky = mix(sky, vec3(0.026, 0.012, 0.018), clamp(0.18 + uReadabilityDim * 0.34, 0.18, 0.52));

    float grain = (hash(uv * uResolution + fract(uTime) * 100.0) - 0.5) * 0.02;
    sky += grain;
    gl_FragColor = vec4(sky, 1.0);
  }
`;

/** 3. MECHA SKY — Deep cobalt cel-shaded anime sky, bright drifting cumulus & wind streaks */
export const mechaSkyFragmentShader = /* glsl */ `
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
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = mat2(0.8, 0.6, -0.6, 0.8) * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 px = (uPointer - 0.5) * vec2(0.04, 0.02);

    // Crisp cobalt-to-azure deep anime sky (kept dark enough for warm white text!)
    vec3 sky = mix(vec3(0.08, 0.24, 0.46), vec3(0.032, 0.072, 0.195), smoothstep(0.0, 0.88, uv.y));

    // Sunburst atmospheric glow from upper-right
    vec2 sun = vec2(0.42 * aspect, 0.34) + px * 0.4;
    float sd = length(p - sun);
    sky += vec3(0.45, 0.72, 1.0) * exp(-sd * 1.9) * 0.35;

    // Stylized cel-stepped drifting cumulus clouds
    vec2 cp = vec2(p.x * 1.35 + uTime * 0.025, uv.y * 2.8) + px * 0.9;
    float n = fbm(cp * 1.6);
    float band = smoothstep(0.04, 0.22, uv.y) * smoothstep(0.82, 0.32, uv.y);
    float c1 = smoothstep(0.48, 0.54, n) * band; // crisp anime cloud step!
    float c2 = smoothstep(0.58, 0.65, n) * band; // sunlit top highlight!

    vec3 cloudShade = vec3(0.14, 0.28, 0.48);
    vec3 cloudLit = vec3(0.76, 0.86, 0.98);
    sky = mix(sky, cloudShade, c1 * 0.58);
    sky = mix(sky, cloudLit, c2 * 0.38);

    // Subtle geometric horizon drafting grid (mecha hangar vibe)
    vec2 gp = fract(vec2(uv.x * 24.0, (uv.y + uScroll * 0.2) * 18.0));
    float grid = (smoothstep(0.97, 1.0, gp.x) + smoothstep(0.97, 1.0, gp.y)) * smoothstep(0.42, 0.0, uv.y) * 0.08;
    sky += vec3(0.42, 0.72, 1.0) * grid;

    // Gentle readability darkening veil so warm white text stays sharp
    sky = mix(sky, vec3(0.022, 0.042, 0.105), clamp(0.28 + uReadabilityDim * 0.30, 0.28, 0.58));

    float grain = (hash(uv * uResolution + fract(uTime) * 100.0) - 0.5) * 0.016;
    sky += grain;
    gl_FragColor = vec4(sky, 1.0);
  }
`;

/** 4. SPIRIT LANTERN — 3D depth floating sky lanterns over reflective night river (Ghibli / Demon Slayer mood) */
export const spiritLanternFragmentShader = /* glsl */ `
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
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = mat2(0.8, 0.6, -0.6, 0.8) * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  vec3 drawLantern(vec2 uv, float aspect, vec2 basePos, float depth, float phase) {
    float driftX = sin(uTime * 0.35 + phase) * 0.025 * depth;
    float yLoop = fract(basePos.y + uTime * (0.018 + depth * 0.022) + phase * 0.13);
    vec2 lp = vec2(basePos.x + driftX, 0.20 + yLoop * 0.86);

    vec2 d = (uv - lp) * vec2(aspect, 1.0);
    // Perspective squash into tall lantern oval
    float bodyDist = length(d * vec2(1.35, 0.95));
    float radius = 0.010 + depth * 0.026;

    float flicker = 0.88 + 0.12 * sin(uTime * 4.2 + phase * 9.0);
    float core = smoothstep(radius, radius * 0.15, bodyDist) * flicker;
    float halo = exp(-bodyDist / max(radius * 2.6, 0.01)) * 0.42 * flicker;

    vec3 innerCol = vec3(1.0, 0.90, 0.58);
    vec3 outerCol = vec3(1.0, 0.48, 0.18);
    return (innerCol * core + outerCol * halo) * (0.45 + 0.55 * depth);
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 px = (uPointer - 0.5) * vec2(0.035, 0.02);

    float horizonY = 0.20;

    // Sky above river horizon
    vec3 skyTop = vec3(0.024, 0.022, 0.072);
    vec3 skyMid = vec3(0.068, 0.048, 0.128);
    vec3 skyHor = vec3(0.185, 0.095, 0.088);
    vec3 col = mix(skyHor, skyMid, smoothstep(horizonY, 0.55, uv.y));
    col = mix(col, skyTop, smoothstep(0.5, 1.0, uv.y));

    // Soft distant misty clouds
    float mist = fbm(vec2(uv.x * 2.6 + uTime * 0.012, uv.y * 3.0) + px * 0.5);
    col += vec3(0.22, 0.12, 0.14) * mist * smoothstep(0.75, horizonY, uv.y) * 0.28;

    // Subtle stars in upper night sky
    vec2 sg = fract((uv + px * 0.3) * 110.0) - 0.5;
    vec2 sid = floor((uv + px * 0.3) * 110.0);
    float sr = hash(sid);
    if (sr > 0.975 && uv.y > 0.34) {
      float tw = 0.5 + 0.5 * sin(uTime * 2.5 + sr * 40.0);
      col += vec3(1.0, 0.92, 0.78) * smoothstep(0.11, 0.0, length(sg)) * tw * smoothstep(0.34, 0.72, uv.y);
    }

    // 14 floating lanterns at 3D perspective depths
    vec3 lanterns = vec3(0.0);
    for (int i = 0; i < 14; i++) {
      float fi = float(i);
      float depth = fract(hash(vec2(fi, 2.7)) * 0.92 + 0.08);
      vec2 bp = vec2(fract(0.08 + fi * 0.173 + px.x * (0.4 + depth)), hash(vec2(fi, 9.1)));
      lanterns += drawLantern(uv, aspect, bp, depth, fi * 1.9);
    }

    if (uv.y >= horizonY) {
      col += lanterns;
      // Distant misty mountain ridge
      float ridge = horizonY + 0.025 + fbm(vec2(uv.x * 3.8 + px.x * 0.3, 1.0)) * 0.075;
      float mtn = smoothstep(ridge + 0.008, ridge - 0.006, uv.y);
      col = mix(col, vec3(0.020, 0.018, 0.044), mtn * 0.85);
    } else {
      // Reflective calm night river below horizon
      vec2 refUv = vec2(uv.x, horizonY + (horizonY - uv.y));
      float ripple = sin(uv.y * 140.0 + uTime * 2.6 + uv.x * 16.0) * 0.006;
      refUv.x += ripple;
      vec3 riverBase = vec3(0.024, 0.020, 0.056);
      vec3 refLanterns = vec3(0.0);
      for (int i = 0; i < 8; i++) {
        float fi = float(i);
        float depth = fract(hash(vec2(fi, 2.7)) * 0.92 + 0.08);
        vec2 bp = vec2(fract(0.08 + fi * 0.173 + px.x * (0.4 + depth)), hash(vec2(fi, 9.1)));
        refLanterns += drawLantern(refUv, aspect, bp, depth, fi * 1.9);
      }
      col = riverBase + refLanterns * 0.42 * smoothstep(0.0, horizonY, uv.y) + vec3(0.28, 0.14, 0.07) * smoothstep(0.0, horizonY, uv.y) * 0.25;
    }

    // Balanced readability veil
    col = mix(col, vec3(0.024, 0.018, 0.042), clamp(0.18 + uReadabilityDim * 0.34, 0.18, 0.54));

    float grain = (hash(uv * uResolution + fract(uTime) * 100.0) - 0.5) * 0.018;
    col += grain;
    gl_FragColor = vec4(col, 1.0);
  }
`;
