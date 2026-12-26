export const pcbSurfaceVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const pcbSurfaceFragmentShader = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform float uTime;
  uniform vec3 uBaseColor;
  uniform vec3 uTraceColor;
  uniform vec3 uHighlightColor;
  uniform float uPulseSpeed;

  float line(float p, float width) {
    return smoothstep(width, 0.0, abs(p));
  }

  void main() {
    vec2 uv = vUv;
    vec3 col = uBaseColor;

    // Multi-scale circuit grid
    vec2 g1 = fract(uv * 18.0) - 0.5;
    vec2 g2 = fract(uv * 6.0) - 0.5;

    float fine = max(line(g1.x, 0.03), line(g1.y, 0.03));
    float major = max(line(g2.x, 0.025), line(g2.y, 0.025));

    // Radial bus lines emanating from center processor
    vec2 c = uv - 0.5;
    float r = length(c);
    float ring = line(abs(r - 0.22), 0.008) + line(abs(r - 0.36), 0.006);

    float pulse = sin(r * 28.0 - uTime * uPulseSpeed) * 0.5 + 0.5;
    float signal = smoothstep(0.75, 1.0, pulse);

    col += uTraceColor * fine * 0.14;
    col += uTraceColor * major * 0.26;
    col += mix(uTraceColor, uHighlightColor, signal) * (major * signal * 0.55 + ring * 0.7);

    // Corner mounting pad subtle illumination
    gl_FragColor = vec4(col, 1.0);
  }
`;
