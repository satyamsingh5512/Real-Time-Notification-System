/**
 * Hero shader — a 3D node-and-edge topology lattice.
 *
 * Design intent: a Kafka-style topology read as *structure*, not spectacle. A perspective
 * stack of lattice slices recedes into the distance; a spine on the left fans into five
 * channel rails; a soft wavefront sweeps the lattice so the field reads as data in
 * motion. Everything is low-amplitude, monochrome blue and vignetted, so it stays behind
 * text instead of competing with it — and so `--hero-accent` remains the only accent in
 * the product.
 *
 * Technique: the lattice is raymarched as a stack of axis-aligned planes. Each plane is
 * intersected with the view ray, then a grid + node function is evaluated in that plane's
 * space. Perspective comes for free: distant planes are sampled at a smaller screen-space
 * rate, so nodes shrink with depth and no matrix maths is needed. 24 slices at a capped
 * render resolution keeps this comfortably inside a frame budget.
 *
 * Uniforms:
 *   uTime        seconds since start (frozen when paused / reduced-motion)
 *   uResolution  render buffer size in pixels
 *   uMouse       normalized pointer (-1..1), smoothed on the CPU side
 *   uIntensity   0 under reduced-motion (renders a still, well-composed frame)
 *   uSignal      0..1 selection offset — shifts the wavefront origin so picking an event
 *                in the workbench moves the highlight in the field
 */
export const heroVertexShader = /* glsl */ `
precision highp float;

attribute vec2 aPosition;

void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

export const heroFragmentShader = /* glsl */ `
precision highp float;

uniform vec2  uResolution;
uniform float uTime;
uniform vec2  uMouse;
uniform float uIntensity;
uniform float uSignal;

const int   SLICES    = 18;
const float Z_NEAR    = 1.35;
const float Z_FAR     = 7.2;
const float LATTICE_X = 3.15;
const float LATTICE_Y = 1.45;
const float CELL      = 0.62;
const float SPINE_X   = -3.55;

/* Antialiasing width, expressed in CELL units so it stays constant on screen. */
float aaAt(float z) {
  return 0.016 * z / CELL;
}

/* Depth fade: slices at the back contribute almost nothing, which is what keeps the
   accumulated field from saturating to white where many planes overlap. */
float depthOf(float z) {
  return pow(smoothstep(Z_FAR, Z_NEAR, z), 2.2);
}

/* Soft bounds. A hard \`continue\` at the lattice edge draws a visible rectangle, so the
   boundary is faded instead of cut. */
float inBounds(vec2 p) {
  float fx = 1.0 - smoothstep(LATTICE_X - 0.55, LATTICE_X + 0.25, abs(p.x));
  float fy = 1.0 - smoothstep(LATTICE_Y - 0.35, LATTICE_Y + 0.20, abs(p.y));
  return fx * fy;
}

/* One lattice slice: thin grid edges + node dots. */
vec3 sliceLayer(vec2 p, float z, float wave) {
  vec2 g = p / CELL;
  vec2 f = abs(fract(g) - 0.5);
  float aa = aaAt(z);
  float d = depthOf(z);

  // Edges: hairlines between nodes.
  float edge = max(smoothstep(0.5 - aa, 0.5, f.x), smoothstep(0.5 - aa, 0.5, f.y));

  // Nodes: a small bright dot at each intersection.
  float node = smoothstep(0.22, 0.04, length(f));
  float pulse = 0.68 + 0.32 * sin(g.x * 1.7 + g.y * 2.3 - uTime * 1.1 + z);

  // Wavefront: a soft vertical band travelling through the lattice in x.
  float band = smoothstep(1.35, 0.0, abs(p.x - wave));

  vec3 col = vec3(0.115, 0.225, 0.380) * edge * 0.165 * d;
  col += vec3(0.28, 0.50, 0.76) * node * pulse * 0.30 * d * (0.55 + 0.6 * band);
  return col;
}

/* The fan-out: a spine on the left with rails running to the lattice columns. */
vec3 spineLayer(vec2 p, float z) {
  float aa = aaAt(z);
  float d = depthOf(z);

  float spine = smoothstep(0.035 + aa, 0.0, abs(p.x - SPINE_X));

  vec2 g = p / CELL;
  float railX = smoothstep(0.02 + aa, 0.0, abs(fract(g.y) - 0.5) - 0.015);
  float inSpan = step(SPINE_X, p.x) * step(p.x, LATTICE_X);

  return vec3(0.14, 0.30, 0.50) * spine * 0.135 * d
       + vec3(0.09, 0.19, 0.32) * railX * inSpan * 0.048 * d;
}

/* Five channel rails — the fan-out targets — one per delivery channel. */
vec3 channelRails(vec2 p, float z) {
  float aa = aaAt(z);
  float d = depthOf(z);
  vec3 col = vec3(0.0);
  for (int i = 0; i < 5; i++) {
    float x = mix(-2.35, LATTICE_X, float(i) / 4.0);
    float rail = smoothstep(0.030 + aa, 0.0, abs(p.x - x));
    // Fade the rails vertically so they read as beams, not bars.
    float beam = smoothstep(LATTICE_Y, LATTICE_Y * 0.12, abs(p.y));
    col += vec3(0.19, 0.40, 0.64) * rail * beam;
  }
  return col * 0.095 * d;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution.xy;
  float aspect = uResolution.x / uResolution.y;

  // Slow pointer parallax, biased far off-centre so it never shifts the reading column.
  vec2 origin = vec2(uMouse.x * 0.10, -0.05 + uMouse.y * 0.06);

  float wave = mix(-3.4, 3.4, fract(uTime * 0.055 + uSignal * 0.37));
  float waveEnvelope = 0.55 + 0.45 * sin(uTime * 0.35);

  vec3 color = vec3(0.019, 0.025, 0.038);   // deep navy-black base

  for (int i = 0; i < SLICES; i++) {
    // Exponential slice spacing: dense near the camera, sparse at the back. Reads as
    // depth without needing a fog term.
    float t = float(i) / float(SLICES);
    float z = Z_NEAR * pow(Z_FAR / Z_NEAR, t);

    // Ray through this pixel: x spreads with depth, which is the perspective.
    vec2 p = vec2(origin.x + (uv.x - 0.5) * 2.0 * z * aspect, origin.y + (uv.y - 0.5) * 2.0 * z);

    float mask = inBounds(p);
    if (mask <= 0.001) continue;

    color += (sliceLayer(p, z, wave) + spineLayer(p, z)) * mask;
    color += channelRails(p, z) * mask * (0.7 + 0.3 * waveEnvelope);
  }

  /*
   * Readability vignette — the part that makes this a premium product surface instead of
   * a light show. Three jobs, all load-bearing:
   *
   *   1. the copy column gets its darkest ground, so hero copy clears WCAG AA by a wide
   *      margin instead of scraping the threshold;
   *   2. the bottom edge fades into the page, seating the band rather than ending on a
   *      hard line;
   *   3. the corners fall away, so nothing competes with the workbench panel.
   *
   * Applied AFTER accumulation: clamping first would bake the clipped highlights back in.
   */
  float leftShade = mix(0.40, 1.0, smoothstep(0.02, 0.58, uv.x));
  float topShade = smoothstep(0.0, 0.20, uv.y);
  float bottomFade = smoothstep(0.0, 0.34, uv.y);
  color *= leftShade * (0.82 + 0.18 * topShade);
  color *= mix(0.20, 1.0, bottomFade);

  // Corner vignette.
  float edge = 1.0 - smoothstep(0.40, 1.05, length((uv - 0.5) * vec2(1.20, 1.0)));
  color = mix(vec3(0.019, 0.025, 0.038), color, 0.18 + 0.82 * edge);

  // Final ceiling. The field must never reach a luminance that could compete with
  // --hero-fg copy, whatever the viewport or pointer position.
  color = min(color, vec3(0.155));

  // Dithering: large smooth gradients band badly at 8 bits per channel without it.
  float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  color += dither;

  gl_FragColor = vec4(max(color, vec3(0.0)) * mix(0.94, 1.0, uIntensity), 1.0);
}
`;

/**
 * Static fallback gradient (CSS, not GLSL). Shown when WebGL is unavailable, while the
 * context is still compiling, or when reduced motion asks for a still frame. Painted
 * underneath the canvas so a WebGL failure degrades instead of leaving a blank hero.
 */
export const heroFallbackGradient =
  'radial-gradient(120% 90% at 50% 0%, rgb(27 53 92) 0%, rgb(11 16 28) 55%, rgb(7 10 18) 100%)';