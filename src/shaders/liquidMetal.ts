export const liquidMetalVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

export const liquidMetalFragmentShader = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform float uScroll;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uAccent;
  uniform float uIsLight;
  uniform float uSectionMix; // 0: hero liquid chrome, 1: about editorial grain, 2: skills PCB sheen, 3: projects deep cinema, 4: contact sculpture

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.03;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 mouse = (uPointer - 0.5) * vec2(aspect, 1.0);

    float distMouse = length(p - mouse);
    float pointerFalloff = exp(-distMouse * 2.6);
    vec2 warp = normalize(p - mouse + 0.0001) * pointerFalloff * 0.14;

    float t = uTime * 0.14;

    // Smooth section weights (no hard cuts)
    float wHero     = clamp(1.0 - abs(uSectionMix - 0.0), 0.0, 1.0);
    float wAbout    = clamp(1.0 - abs(uSectionMix - 1.0), 0.0, 1.0);
    float wSkills   = clamp(1.0 - abs(uSectionMix - 2.0), 0.0, 1.0);
    float wProjects = clamp(1.0 - abs(uSectionMix - 3.0), 0.0, 1.0);
    float wContact  = clamp(1.0 - abs(uSectionMix - 4.0), 0.0, 1.0);

    // Layer 1: Liquid monochrome chrome folds (strong in Hero & Contact)
    vec2 q = p + warp + vec2(uScroll * 0.08, -uScroll * 0.25);
    float n1 = fbm(q * 1.65 + vec2(t, -t * 0.55));
    float n2 = fbm(q * 2.1 + vec2(n1 * 2.1 - t * 0.45, n1 * 1.4 + t * 0.3));
    float chromeFold = pow(sin((q.x * 2.2 + n2 * 4.8) + t * 0.65) * 0.5 + 0.5, 4.5);

    // Brushed titanium micro-lines
    float brushed = sin((uv.y + n1 * 0.04) * 480.0) * 0.009;

    // Layer 2: Soft editorial drifting spotlight (strong in About)
    vec2 driftCenter = vec2(sin(t * 0.6) * 0.28, cos(t * 0.4) * 0.18);
    float softLight = exp(-length(p - driftCenter) * 1.75) * 0.22;

    // Layer 3: Subtle macro PCB trace etching (only really emerges in Skills)
    vec2 gridUv = (p + vec2(0.0, uScroll * 0.9)) * 9.0;
    vec2 gf = abs(fract(gridUv - 0.5) - 0.5) / max(fwidth(gridUv), vec2(0.001));
    float traceLine = 1.0 - min(min(gf.x, gf.y), 1.0);
    float tracePulse = smoothstep(0.95, 1.0, sin(gridUv.x * 1.2 - uTime * 1.4 + floor(gridUv.y) * 3.1));
    float pcbSheen = traceLine * (0.04 + 0.18 * tracePulse) * wSkills;

    // Base monochrome palette interpolation
    vec3 col = mix(uColorA, uColorB, smoothstep(0.18, 0.88, n2) * (0.85 * wHero + 0.45 * wAbout + 0.6 * wSkills + 0.35 * wProjects + 0.95 * wContact));

    // Metallic silver chrome specular highlight (never neon!)
    vec3 silver = mix(vec3(0.82, 0.83, 0.86), vec3(0.15, 0.16, 0.18), uIsLight);
    float chromeStrength = (0.14 * wHero + 0.03 * wAbout + 0.05 * wSkills + 0.04 * wProjects + 0.18 * wContact);
    col += mix(silver, uAccent, 0.18) * chromeFold * chromeStrength;

    // Editorial warm/cool breathing light in About
    col += mix(silver, uAccent, 0.12) * softLight * wAbout * mix(0.35, 0.14, uIsLight);

    // Subtle macro PCB sheen in Skills
    col += mix(silver, uAccent, 0.45) * pcbSheen * mix(0.8, 0.35, uIsLight);

    // Restrained electric blue interactive pointer illumination
    col += mix(silver, uAccent, 0.55) * pointerFalloff * mix(0.085, 0.04, uIsLight);
    col += brushed * (wHero + wContact * 0.8);

    // Theatrical cinema darkening in Projects
    col = mix(col, uColorA, 0.38 * wProjects);

    // Fine organic film grain
    float grain = (hash(uv * uResolution + fract(uTime) * 100.0) - 0.5) * 0.024;
    col += grain;

    // Soft editorial vignette
    float vig = smoothstep(1.42, 0.25, length((uv - 0.5) * vec2(1.12, 1.05)));
    col = mix(uColorA, col, vig * 0.82 + 0.18);

    gl_FragColor = vec4(col, 1.0);
  }
`;
