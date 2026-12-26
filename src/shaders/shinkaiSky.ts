export const shinkaiSkyVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

export const shinkaiSkyFragmentShader = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform float uScroll;
  uniform float uReadabilityDim; // gently darkens deeper sections for crisp text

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
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.04 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  // Multi-scale twinkling star layer
  vec3 starLayer(vec2 uv, float scale, float threshold, float speed) {
    vec2 gv = fract(uv * scale) - 0.5;
    vec2 id = floor(uv * scale);
    float rnd = hash(id);
    if (rnd < threshold) return vec3(0.0);

    vec2 offset = vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5;
    float d = length(gv - offset * 0.55);
    float twinkle = 0.55 + 0.45 * sin(uTime * speed + rnd * 62.83);
    float core = smoothstep(0.085, 0.0, d) * twinkle;
    float halo = exp(-d * 18.0) * 0.25 * twinkle;

    vec3 starTint = mix(vec3(0.75, 0.86, 1.0), vec3(1.0, 0.86, 0.90), hash(id + 12.4));
    return starTint * (core + halo);
  }

  // Diagonal Shinkai shooting star / comet
  vec3 shootingStar(vec2 p, vec2 origin, vec2 dir, float period, float phase, vec3 tint) {
    float t = mod(uTime + phase, period);
    if (t > 1.8) return vec3(0.0);

    float progress = t / 1.8;
    float fade = sin(progress * 3.14159265);

    vec2 head = origin + dir * (progress * 1.65);
    vec2 rel = p - head;
    float along = dot(rel, -normalize(dir));
    float perp = abs(dot(rel, vec2(-dir.y, dir.x)));

    float headGlow = exp(-length(rel) * 52.0) * 1.6;
    float tailMask = smoothstep(0.0, 0.02, along) * smoothstep(0.42, 0.0, along);
    float tailBeam = tailMask * exp(-perp * 170.0) * 1.15;
    float tailSoft = tailMask * exp(-perp * 42.0) * 0.28;

    return mix(vec3(1.0), tint, smoothstep(0.0, 0.28, along)) * (headGlow + tailBeam + tailSoft) * fade;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

    // Subtle pointer camera parallax
    vec2 parallax = (uPointer - 0.5) * vec2(0.04, 0.025);
    float scrollShift = uScroll * 0.14;

    // 1. Makoto Shinkai Twilight Sky Gradient
    float gy = clamp(uv.y + parallax.y * 0.5 - scrollShift * 0.35, 0.0, 1.0);
    vec3 zenith   = vec3(0.032, 0.038, 0.115); // deep cosmic indigo
    vec3 upperMid = vec3(0.088, 0.082, 0.235); // twilight indigo-violet
    vec3 duskMid  = vec3(0.285, 0.155, 0.315); // Shinkai plum-mauve
    vec3 horizon  = vec3(0.680, 0.340, 0.390); // muted sakura-rose sunset
    vec3 warmGlow = vec3(0.950, 0.620, 0.460); // golden peach lower rim

    vec3 sky = mix(horizon, duskMid, smoothstep(0.0, 0.32, gy));
    sky = mix(sky, upperMid, smoothstep(0.24, 0.64, gy));
    sky = mix(sky, zenith, smoothstep(0.56, 1.0, gy));

    // Low setting glow pool on left-center horizon
    vec2 sunPos = vec2(-0.18 * aspect, -0.46) + parallax * 0.6;
    float sunDist = length(p - sunPos);
    sky += warmGlow * exp(-sunDist * 1.65) * 0.32;
    sky += vec3(0.98, 0.55, 0.66) * exp(-sunDist * 2.8) * 0.18;

    // 2. Soft diagonal Milky Way nebula ribbon
    vec2 nebUv = (p + parallax * 0.35) * vec2(1.1, 1.6);
    float nebBand = exp(-pow((nebUv.x * 0.72 + nebUv.y - 0.18), 2.0) * 9.5);
    float nebTex = fbm(nebUv * 2.4 + vec2(uTime * 0.008, 0.0));
    float nebMask = smoothstep(0.22, 0.85, gy);
    sky += mix(vec3(0.28, 0.42, 0.86), vec3(0.72, 0.42, 0.68), nebTex) * nebBand * nebTex * nebMask * 0.32;

    // 3. Twinkling Starfield (concentrated in upper sky)
    float starFade = smoothstep(0.16, 0.68, gy);
    vec2 starUv = uv + parallax * 0.45 + vec2(0.0, scrollShift * 0.12);
    sky += starLayer(starUv, 130.0, 0.968, 2.2) * starFade * 0.95;
    sky += starLayer(starUv + vec2(0.37, 0.19), 72.0, 0.978, 1.5) * starFade * 1.25;

    // 4. Shooting Stars & Iconic Twilight Comet
    vec2 cometP = p - parallax * 0.75;
    vec2 dir = normalize(vec2(0.86, -0.42));
    sky += shootingStar(cometP, vec2(-0.55 * aspect, 0.42), dir, 7.5, 0.8, vec3(0.56, 0.82, 1.0));
    sky += shootingStar(cometP, vec2(-0.18 * aspect, 0.48), dir, 9.2, 4.3, vec3(1.0, 0.65, 0.76));
    sky += shootingStar(cometP, vec2(-0.72 * aspect, 0.25), dir, 12.0, 6.7, vec3(0.78, 0.84, 1.0)) * 0.75;

    // 5. Drifting Painterly Silver-Lined Cumulus Clouds
    vec2 cloudP = vec2(p.x * 1.25, (uv.y - 0.12) * 3.1);
    vec2 drift1 = vec2(uTime * 0.022, 0.0) + parallax * 1.1;
    vec2 drift2 = vec2(uTime * 0.011, 0.0) + parallax * 0.6;

    float cNoiseA = fbm(cloudP * 1.35 + drift1);
    float cNoiseB = fbm(cloudP * 2.1 - drift2 + vec2(4.2, 1.3));
    float cloudShape = smoothstep(0.42, 0.78, cNoiseA * 0.68 + cNoiseB * 0.42);

    // Restrict clouds mainly to the lower/mid twilight band so zenith stars breathe
    float cloudBand = smoothstep(0.0, 0.18, uv.y) * smoothstep(0.76, 0.28, uv.y);
    float cloudAlpha = cloudShape * cloudBand;

    // Rim lighting on bottom/sunward cloud edges
    float edgeSample = fbm(cloudP * 1.35 + drift1 + vec2(0.03, -0.09));
    float rim = clamp((cNoiseA - edgeSample) * 3.2 + 0.35, 0.0, 1.0);

    vec3 cloudShadow = vec3(0.11, 0.09, 0.22);
    vec3 cloudMid    = vec3(0.36, 0.23, 0.38);
    vec3 cloudRim    = vec3(0.98, 0.68, 0.62);
    vec3 cloudCol = mix(cloudShadow, cloudMid, smoothstep(0.15, 0.75, cNoiseB));
    cloudCol = mix(cloudCol, cloudRim, pow(rim, 1.9) * 0.85);

    sky = mix(sky, cloudCol, cloudAlpha * 0.74);

    // 6. Distant soft mountain/horizon silhouette along bottom edge
    float ridge = 0.045 + fbm(vec2(uv.x * 3.2 + parallax.x * 0.5, 2.0)) * 0.065;
    float mtnMask = smoothstep(ridge + 0.008, ridge - 0.006, uv.y + scrollShift * 0.15);
    sky = mix(sky, vec3(0.024, 0.026, 0.062), mtnMask * 0.92);

    // 7. Balanced readability dimming veil (keeps vivid twilight sky visible AND text crisp)
    float dimAmount = clamp(0.18 + uReadabilityDim * 0.34, 0.18, 0.54);
    sky = mix(sky, vec3(0.025, 0.028, 0.072), dimAmount);

    // Subtle atmospheric vignette
    float vig = smoothstep(1.48, 0.25, length((uv - 0.5) * vec2(1.06, 1.0)));
    sky *= 0.82 + 0.18 * vig;

    // Fine organic grain
    float grain = (hash(uv * uResolution + fract(uTime) * 100.0) - 0.5) * 0.018;
    sky += grain;

    gl_FragColor = vec4(sky, 1.0);
  }
`;
