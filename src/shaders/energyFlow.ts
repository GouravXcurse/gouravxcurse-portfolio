export const holoVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const holoFragmentShader = /* glsl */ `
  precision highp float;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec2 vUv;

  uniform float uTime;
  uniform vec3 uColor;
  uniform float uOpacity;

  void main() {
    float fresnel = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 2.5);
    float scan = sin(vUv.y * 90.0 - uTime * 3.0) * 0.5 + 0.5;
    float alpha = (fresnel * 0.78 + scan * 0.12) * uOpacity;
    gl_FragColor = vec4(uColor * (1.0 + fresnel * 0.6), alpha);
  }
`;
