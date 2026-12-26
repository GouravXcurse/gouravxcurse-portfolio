export const cyberHorizonVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

/**
 * CYBER HORIZON 3D — Fully animated 3D perspective wireframe terrain,
 * floating holographic portal rings, sweeping volumetric beam, and deep stars.
 */
export const cyberHorizonFragmentShader = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform float uScroll;
  uniform float uSectionMix;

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

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 mouse = (uPointer - 0.5) * vec2(aspect, 1.0);

    float t = uTime;
    float horizon = 0.42 + (mouse.y * -0.05) + sin(uScroll * 3.14) * 0.04;

    // Deep studio-obsidian indigo sky
    vec3 skyTop = vec3(0.018, 0.022, 0.055);
    vec3 skyMid = vec3(0.042, 0.068, 0.145);
    vec3 horizonGlow = vec3(0.24, 0.56, 1.0);
    vec3 accentAlt = vec3(0.60, 0.36, 0.98);

    vec3 col = mix(skyMid, skyTop, smoothstep(horizon, 1.0, uv.y));

    // Distant holographic ring portal / orbital halo slightly right of center
    vec2 portalCenter = vec2(0.26 * aspect, horizon - 0.5 + 0.16) + mouse * 0.08;
    float pd = length(p - portalCenter);
    float ring1 = exp(-abs(pd - (0.28 + sin(t * 0.7) * 0.012)) * 38.0);
    float ring2 = exp(-abs(pd - (0.42 + cos(t * 0.5) * 0.018)) * 52.0);
    float coreGlow = exp(-pd * 3.2);

    col += mix(horizonGlow, accentAlt, 0.38 + 0.25 * sin(t * 0.4)) * coreGlow * 0.24;
    col += mix(horizonGlow, vec3(1.0), 0.35) * ring1 * 0.38;
    col += accentAlt * ring2 * 0.26;

    // Horizontal volumetric horizon light line
    float hBeam = exp(-abs(uv.y - horizon) * 28.0);
    col += mix(horizonGlow, accentAlt, 0.25) * hBeam * 0.52;

    if (uv.y < horizon) {
      // TRUE 3D PERSPECTIVE MOVING TERRAIN FLOOR
      float depth = (horizon - uv.y);
      float z = 0.28 / max(depth, 0.008);
      float x = (uv.x - 0.5 + mouse.x * 0.08) * z * 1.45;
      float travel = z + t * 2.2 + uScroll * 14.0;

      // Subtle animated wave elevation shimmer
      float wave = noise(vec2(x * 0.45, travel * 0.35)) * 0.5;
      vec2 grid = abs(fract(vec2(x, travel) - 0.5) - 0.5) / max(fwidth(vec2(x, travel)), vec2(0.015));
      float line = 1.0 - min(min(grid.x, grid.y), 1.0);

      // Moving energy pulses rushing toward the horizon
      float pulse = smoothstep(0.92, 1.0, sin(travel * 0.65 - t * 2.5));
      float fadeDepth = smoothstep(0.0, 0.14, depth) * smoothstep(26.0, 2.0, z);

      vec3 floorCol = vec3(0.016, 0.024, 0.052);
      vec3 wireCol = mix(horizonGlow, accentAlt, clamp(abs(x) * 0.14 + wave * 0.4, 0.0, 1.0));
      floorCol += wireCol * line * (0.48 + pulse * 0.85) * fadeDepth;
      floorCol += horizonGlow * exp(-depth * 7.0) * 0.28;
      col = floorCol;
    } else {
      // Twinkling high-altitude stars
      vec2 sg = fract((uv + vec2(t * 0.004, 0.0)) * 120.0) - 0.5;
      vec2 sid = floor((uv + vec2(t * 0.004, 0.0)) * 120.0);
      float r = hash(sid);
      if (r > 0.972) {
        float tw = 0.5 + 0.5 * sin(t * 2.6 + r * 40.0);
        col += vec3(0.84, 0.92, 1.0) * smoothstep(0.095, 0.0, length(sg)) * tw * smoothstep(horizon, horizon + 0.35, uv.y);
      }
    }

    // Subtle pointer glow
    col += horizonGlow * exp(-length(p - mouse) * 2.8) * 0.11;

    // Gentle left readability veil so text stays razor sharp
    float leftMask = smoothstep(0.54, 0.0, uv.x) * 0.42;
    col = mix(col, vec3(0.016, 0.020, 0.048), leftMask);

    // Vignette & grain
    float vig = smoothstep(1.42, 0.24, length((uv - 0.5) * vec2(1.06, 1.02)));
    col *= 0.78 + 0.22 * vig;
    col += (hash(uv * uResolution + fract(t) * 100.0) - 0.5) * 0.016;

    gl_FragColor = vec4(col, 1.0);
  }
`;
