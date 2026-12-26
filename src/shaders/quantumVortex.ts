export const quantumVortexVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

/**
 * QUANTUM VORTEX — Fully animated volumetric plasma aurora & swirling nebula shader.
 * Combines polar swirl distortion, layered luminous ribbons, deep-field twinkling stars,
 * subtle pointer gravity lens, and smooth section-based palette shifting.
 */
export const quantumVortexFragmentShader = /* glsl */ `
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

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.04 + vec2(2.3, 1.1);
      a *= 0.5;
    }
    return v;
  }

  float starField(vec2 uv, float scale, float thresh) {
    vec2 gv = fract(uv * scale) - 0.5;
    vec2 id = floor(uv * scale);
    float r = hash(id);
    if (r < thresh) return 0.0;
    vec2 off = (vec2(hash(id + 2.1), hash(id + 5.7)) - 0.5) * 0.55;
    float tw = 0.5 + 0.5 * sin(uTime * 2.8 + r * 50.0);
    return smoothstep(0.09, 0.0, length(gv - off)) * tw;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 mouse = (uPointer - 0.5) * vec2(aspect, 1.0);

    // Gentle pointer gravity lens + scroll depth drift
    vec2 center = vec2(0.24 * aspect, 0.04) + (mouse - vec2(0.24 * aspect, 0.04)) * 0.16;
    vec2 rel = p - center;
    float dist = length(rel);
    float angle = atan(rel.y, rel.x);

    float t = uTime * 0.22;
    // Polar swirling vortex twist
    float twist = angle + 2.2 / (dist + 0.55) - t * 0.65 + uScroll * 0.9;
    vec2 swirlUv = vec2(cos(twist), sin(twist)) * (dist * 1.35 + 0.15);

    // Layered domain-warped nebula plasma
    float n1 = fbm(swirlUv * 2.2 + vec2(t * 0.4, -t * 0.3));
    float n2 = fbm(swirlUv * 3.1 - vec2(n1 * 1.6 + t * 0.25, n1 * 1.2 - t * 0.2));
    float ribbon = pow(sin(dist * 7.5 - t * 1.4 + n2 * 4.5) * 0.5 + 0.5, 2.4);

    // Section-reactive deep space base
    vec3 baseDark = vec3(0.020, 0.028, 0.052);
    vec3 colA = vec3(0.06, 0.72, 0.78);  // luminous quantum teal-cyan
    vec3 colB = vec3(0.46, 0.34, 0.96);  // deep cosmic violet-indigo
    vec3 colC = vec3(0.95, 0.48, 0.72);  // subtle harmonic magenta rim

    float shift = clamp(uSectionMix * 0.2, 0.0, 0.8);
    vec3 flowCol = mix(colA, colB, smoothstep(0.2, 0.85, n1 + shift * 0.35));
    flowCol = mix(flowCol, colC, pow(n2, 2.2) * 0.42);

    vec3 col = baseDark;
    // Swirling plasma aura body
    float auraMask = exp(-dist * 1.05);
    col += flowCol * (n2 * 0.46 + ribbon * 0.34) * (0.35 + 0.65 * auraMask);

    // Crisp luminous orbiting harmonic rings
    float ring1 = exp(-abs(dist - (0.42 + sin(t * 0.8) * 0.02)) * 42.0);
    float ring2 = exp(-abs(dist - (0.68 + cos(t * 0.6) * 0.03)) * 55.0);
    col += mix(colA, vec3(1.0), 0.35) * ring1 * 0.24;
    col += mix(colB, colC, 0.45) * ring2 * 0.16;

    // Gentle glowing center pulse
    col += mix(colA, vec3(0.9, 0.96, 1.0), 0.5) * exp(-dist * 4.5) * 0.22;

    // Rotating deep-field stars
    vec2 starUv = uv + vec2(t * 0.008, uScroll * 0.05);
    col += vec3(0.84, 0.92, 1.0) * starField(starUv, 95.0, 0.972) * 0.75;
    col += vec3(0.76, 0.88, 1.0) * starField(starUv + vec2(0.41, 0.23), 55.0, 0.982) * 0.95;

    // Subtle pointer specular highlight
    float pm = length(p - mouse);
    col += colA * exp(-pm * 3.0) * 0.12;

    // Readability vignette protecting foreground editorial typography
    vec2 vUv2 = (uv - 0.5) * vec2(1.08, 1.04);
    float vig = smoothstep(1.38, 0.24, length(vUv2));
    col = mix(baseDark, col, vig * 0.82 + 0.18);

    // Left text column calm veil
    float leftVeil = smoothstep(0.55, 0.0, uv.x) * 0.38;
    col = mix(col, baseDark, leftVeil);

    // Fine organic film grain
    col += (hash(uv * uResolution + fract(uTime) * 100.0) - 0.5) * 0.018;

    gl_FragColor = vec4(col, 1.0);
  }
`;
