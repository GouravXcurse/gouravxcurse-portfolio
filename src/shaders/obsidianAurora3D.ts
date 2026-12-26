export const obsidian3DVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

/**
 * 21st.dev flagship-inspired liquid-silk & volumetric obsidian 3D shader.
 * Combines domain-warped metallic ribbons, subtle architectural rim lighting,
 * cursor-warped specular pool, and smooth section-based atmosphere morphing.
 */
export const obsidian3DFragmentShader = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform float uScroll;
  uniform float uSectionMix; // 0: hero, 1: about, 2: skills, 3: projects, 4: contact
  uniform vec3 uAccent;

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
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.02 + vec2(1.3, 4.7);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 mouse = (uPointer - 0.5) * vec2(aspect, 1.0);

    float t = uTime * 0.16;

    // Interactive pointer lens warp
    float distM = length(p - mouse);
    float pool = exp(-distM * 2.1);
    vec2 warp = normalize(p - mouse + 0.0001) * exp(-distM * 2.4) * 0.18;

    // Smooth section choreography weights
    float wHero     = clamp(1.0 - abs(uSectionMix - 0.0), 0.0, 1.0);
    float wAbout    = clamp(1.0 - abs(uSectionMix - 1.0), 0.0, 1.0);
    float wSkills   = clamp(1.0 - abs(uSectionMix - 2.0), 0.0, 1.0);
    float wProjects = clamp(1.0 - abs(uSectionMix - 3.0), 0.0, 1.0);
    float wContact  = clamp(1.0 - abs(uSectionMix - 4.0), 0.0, 1.0);

    // Liquid metallic 3D silk field (Zen-inspired sculptural folds)
    vec2 q = p * 1.15 + warp + vec2(uScroll * 0.08, -uScroll * 0.35);
    float f1 = fbm(q + vec2(t * 0.8, -t * 0.5));
    float f2 = fbm(q * 1.4 + vec2(f1 * 2.4 - t * 0.45, f1 * 1.7 + t * 0.35));
    float f3 = fbm(q * 2.0 + vec2(-f2 * 1.6, f2 * 1.9 + t * 0.2));

    // Sculpted chrome ribbon normals (pseudo-3D lighting from derivative-like gradient)
    float h = sin(q.x * 2.6 + f2 * 5.2 + t * 0.7) * 0.5 + 0.5;
    float hx = sin((q.x + 0.025) * 2.6 + f2 * 5.2 + t * 0.7) * 0.5 + 0.5;
    float hy = sin(q.x * 2.6 + (f2 + 0.025) * 5.2 + t * 0.7) * 0.5 + 0.5;
    vec3 normal = normalize(vec3((h - hx) * 14.0, (h - hy) * 14.0, 1.0));

    vec3 lightDir = normalize(vec3(mouse.x * 1.2 + 0.4, mouse.y * 1.2 + 0.55, 0.9));
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    vec3 halfVec = normalize(lightDir + viewDir);
    float spec = pow(max(dot(normal, halfVec), 0.0), 26.0);
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.0);

    // Base deep obsidian studio backdrop
    vec3 baseA = vec3(0.024, 0.025, 0.035);
    vec3 baseB = vec3(0.075, 0.082, 0.115);
    vec3 col = mix(baseA, baseB, smoothstep(0.18, 0.88, f3));

    // Sculptural metallic silver + restrained electric indigo/blue aurora
    vec3 silver = vec3(0.84, 0.86, 0.92);
    vec3 secondary = vec3(0.32, 0.46, 0.96);
    vec3 auraCol = mix(uAccent, secondary, 0.45 + 0.35 * sin(t + p.x * 1.4));

    float foldIntensity = 0.20 * wHero + 0.10 * wAbout + 0.12 * wSkills + 0.09 * wProjects + 0.22 * wContact;
    col += mix(silver, auraCol, 0.38) * spec * (0.28 + foldIntensity * 1.5);
    col += auraCol * fresnel * (0.09 + foldIntensity * 0.55);

    // Subtle volumetric curved light arc sweeping across upper hero / contact
    float arcDist = abs(length(p - vec2(0.28 * aspect, -0.58 + uScroll * 0.25)) - 0.92);
    float arcGlow = exp(-arcDist * 14.0) * (0.22 * wHero + 0.18 * wContact + 0.08 * (wAbout + wProjects));
    col += mix(silver, auraCol, 0.55) * arcGlow;

    // Fine engineering drafting micro-grid emerging smoothly in Skills & Projects
    vec2 gridUv = (p + vec2(0.0, uScroll * 0.85)) * 10.0;
    vec2 gf = abs(fract(gridUv - 0.5) - 0.5) / max(fwidth(gridUv), vec2(0.001));
    float gridLine = 1.0 - min(min(gf.x, gf.y), 1.0);
    float signal = smoothstep(0.95, 1.0, sin(gridUv.x * 1.4 - uTime * 2.0 + floor(gridUv.y) * 2.3));
    col += mix(silver, auraCol, 0.65) * gridLine * (0.025 + 0.11 * signal) * (wSkills * 0.85 + wProjects * 0.35);

    // Brushed titanium micro-anisotropy
    float brush = sin((uv.y + f1 * 0.03) * 520.0) * 0.006;
    col += brush;

    // Interactive cursor light pool
    col += mix(silver, auraCol, 0.6) * pool * 0.11;

    // Editorial readability vignette
    float vig = smoothstep(1.45, 0.22, length((uv - 0.5) * vec2(1.08, 1.02)));
    col = mix(baseA, col, vig * 0.84 + 0.16);

    // Subtle film grain
    col += (hash(uv * uResolution + fract(uTime) * 100.0) - 0.5) * 0.018;

    gl_FragColor = vec4(col, 1.0);
  }
`;
