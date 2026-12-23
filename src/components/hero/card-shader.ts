export const vertexShader = /* glsl */ `
varying vec2 vUv;
varying vec3 vView;
void main() {
  vUv = uv;
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  vView = view.xyz;
  gl_Position = projectionMatrix * view;
}`;

/**
 * Rounded frame with an anti-aliased edge, a soft light that follows the bend of
 * the strip, and a procedural studio plate that shows until media has loaded.
 */
export const fragmentShader = /* glsl */ `
uniform sampler2D map;
uniform vec2 cover;
uniform float aspect;
uniform float radius;
uniform float ready;
uniform float flat_;
uniform float seed;
uniform float time;
varying vec2 vUv;
varying vec3 vView;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7)) + seed) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

vec3 studioPlate(vec2 uv) {
  float cloth = 0.6 * noise(uv * 5.0) + 0.3 * noise(uv * 13.0) + 0.1 * noise(uv * 31.0);
  vec3 color = mix(vec3(0.067, 0.161, 0.243), vec3(0.235, 0.404, 0.522), cloth * (1.15 - length(uv - vec2(0.3, 0.75))));
  float y = uv.y - 0.5 - 0.1 * sin(seed);
  float flare = exp(-abs(y) * 90.0) * smoothstep(0.75, 0.0, abs(uv.x - 0.5 - 0.3 * sin(time * 0.4 + seed)));
  return color + vec3(0.949, 0.890, 0.580) * flare * 0.8;
}

void main() {
  vec2 q = (abs(vUv - 0.5) - 0.5) * vec2(aspect, 1.0) + radius;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
  float px = fwidth(d);
  float alpha = 1.0 - smoothstep(-px, px, d);
  if (alpha < 0.01) discard;

  vec2 uv = vUv;
  if (!gl_FrontFacing) uv.x = 1.0 - uv.x;

  vec3 color = ready > 0.99 ? vec3(0.0) : studioPlate(uv);
  if (ready > 0.0) color = mix(color, texture2D(map, (uv - 0.5) * cover + 0.5).rgb, ready);

  vec3 normal = normalize(cross(dFdx(vView), dFdy(vView)));
  float light = 0.62 + 0.46 * abs(dot(normal, normalize(vec3(-0.35, 0.3, 0.88))));
  float haze = smoothstep(8.5, 19.0, -vView.z);
  vec3 lit = mix(color * light, vec3(0.106, 0.235, 0.341), haze * 0.45);

  gl_FragColor = vec4(mix(lit, color, flat_), alpha);
}`;
