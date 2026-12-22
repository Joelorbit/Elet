"use strict";

/*
  Bete Giyorgis in Lalibela, built from triangles and lit by the real position of the sun.
  One unit is half the width of the church, about 6.2 metres. x is east, y is north, z is up.
  The roof is level with the ground (z = 0) and the courtyard floor lies at FLOOR.

  window.EletScene.create(canvas) resolves to { draw(state) }, or to null without WebGL.
*/
window.EletScene = (() => {
  const FLOOR = -1.7;
  const ARM = 0.38;
  const PIT = 1.72;
  const TRENCH = { west: -3.7, east: -PIT, south: 0.08, north: 0.44, end: -0.12 };
  const ROOF_STEPS = [0, 0.032, 0.06, 0.084];
  const PILGRIMS = 18;
  const TREES = 16;
  const LALIBELA = { lat: 12.0317, lon: 39.0473 };
  const STRIDE = 10;

  const [GROUND, COURT, ROCK, ROOF, WALL, PLINTH, TREE, PILGRIM] = [0, 1, 2, 3, 4, 5, 6, 7];

  /* ---------------------------------------------------------------- light */

  // Direction to the sun over Lalibela at a UTC time in milliseconds.
  function sunDirection(ms) {
    const rad = Math.PI / 180;
    const d = ms / 86400000 - 10957.5;
    const g = (357.529 + 0.98560028 * d) * rad;
    const q = 280.459 + 0.98564736 * d;
    const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad;
    const e = (23.439 - 0.00000036 * d) * rad;
    const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
    const dec = Math.asin(Math.sin(e) * Math.sin(L));
    const gmst = 18.697374558 + 24.06570982441908 * d;
    const ha = (gmst * 15 + LALIBELA.lon) * rad - ra;
    const lat = LALIBELA.lat * rad;
    const alt = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(ha));
    const az = Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(lat) - Math.sin(lat) * Math.cos(ha));
    return [Math.cos(alt) * Math.sin(az), Math.cos(alt) * Math.cos(az), Math.sin(alt)];
  }

  const smooth = (a, b, x) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const mix3 = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
  const scale3 = (a, k) => a.map((value) => value * k);
  const normalize3 = (a) => scale3(a, 1 / Math.hypot(...a));
  const MOON = normalize3([-0.62, 0.5, 0.52]);

  function lightFor(sun) {
    const e = sun[2];
    const day = smooth(-0.04, 0.16, e);
    const high = smooth(0.08, 0.62, e);
    const night = smooth(0.06, -0.14, e);
    const dusk = smooth(-0.24, -0.02, e) * (1 - smooth(0.06, 0.36, e));
    const bySun = e > -0.035;
    const key = bySun
      ? scale3(mix3([1.0, 0.5, 0.23], [1.0, 0.86, 0.7], high), (2.9 - 1.0 * high) * smooth(-0.035, 0.09, e))
      : scale3([0.27, 0.42, 0.86], 1.05 * smooth(-0.035, -0.18, e));
    let skyTop = mix3([0.03, 0.055, 0.15], [0.27, 0.35, 0.5], day);
    skyTop = mix3(skyTop, [0.42, 0.27, 0.32], dusk * 0.66);
    return {
      dir: bySun ? sun : MOON,
      key,
      skyTop,
      skyLow: mix3([0.012, 0.016, 0.04], [0.2, 0.14, 0.11], day),
      mist: mix3([0.04, 0.055, 0.12], [0.42, 0.26, 0.19], day),
      mistAmount: smooth(-0.2, 0.02, e) * (1 - smooth(0.12, 0.42, e)) * (sun[0] > 0 ? 0.75 : 0.12),
      night,
    };
  }

  /* ------------------------------------------------------------- geometry */

  function seeded(seed) {
    let s = seed;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }

  const crossOutline = (l, w) => [
    [l, -w], [l, w], [w, w], [w, l], [-w, l], [-w, w],
    [-l, w], [-l, -w], [-w, -w], [-w, -l], [w, -l], [w, -w],
  ];

  // Cuts a simple counter-clockwise polygon into triangles by clipping ears.
  function triangulate(points) {
    const left = points.map((_, i) => i);
    const triangles = [];
    const area = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    let guard = points.length * points.length;
    while (left.length > 3 && guard) {
      guard -= 1;
      for (let i = 0; i < left.length; i += 1) {
        const ia = left[(i + left.length - 1) % left.length];
        const ib = left[i];
        const ic = left[(i + 1) % left.length];
        const [a, b, c] = [points[ia], points[ib], points[ic]];
        if (area(a, b, c) <= 1e-9) continue;
        const blocked = left.some((j) => {
          const p = points[j];
          if (p === a || p === b || p === c) return false;
          if ((p[0] === a[0] && p[1] === a[1]) || (p[0] === b[0] && p[1] === b[1]) || (p[0] === c[0] && p[1] === c[1])) return false;
          return area(a, b, p) >= 0 && area(b, c, p) >= 0 && area(c, a, p) >= 0;
        });
        if (blocked) continue;
        triangles.push(ia, ib, ic);
        left.splice(i, 1);
        break;
      }
    }
    triangles.push(...left);
    return triangles;
  }

  // The rim of the courtyard and its trench, counter-clockwise, worn a little out of true.
  function rimOutline(random) {
    const corners = [];
    const bend = (cx, cy, from) => {
      for (let i = 0; i <= 4; i += 1) {
        const a = from + (i / 4) * Math.PI / 2;
        corners.push([cx + Math.cos(a) * 0.16, cy + Math.sin(a) * 0.16]);
      }
    };
    const c = PIT - 0.16;
    corners.push([-PIT, TRENCH.south]);
    bend(-c, -c, Math.PI);
    bend(c, -c, Math.PI * 1.5);
    bend(c, c, 0);
    bend(-c, c, Math.PI / 2);
    corners.push([-PIT, TRENCH.north], [TRENCH.west, TRENCH.north], [TRENCH.west, TRENCH.south]);
    const rim = [];
    corners.forEach((a, i) => {
      const b = corners[(i + 1) % corners.length];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const cuts = Math.max(1, Math.round(length / 0.17));
      const nx = (b[1] - a[1]) / length;
      const ny = -(b[0] - a[0]) / length;
      for (let k = 0; k < cuts; k += 1) {
        const f = k / cuts;
        const wear = k ? (random() - 0.5) * 0.03 : 0;
        rim.push([a[0] + (b[0] - a[0]) * f + nx * wear, a[1] + (b[1] - a[1]) * f + ny * wear]);
      }
    });
    return rim;
  }

  function buildScene() {
    const random = seeded(29);
    const data = [];
    const index = [];
    const vertex = (p, n, m) => { data.push(p[0], p[1], p[2], n[0], n[1], n[2], m[0], m[1], m[2], m[3]); };
    const count = () => data.length / STRIDE;

    function polygon(points, normal, material) {
      const first = count();
      points.forEach((p) => vertex(p, normal, material(p)));
      for (let i = 2; i < points.length; i += 1) index.push(first, first + i - 1, first + i);
    }
    const flat = (x0, x1, y0, y1, z, m, level = 0) => polygon(
      [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], [0, 0, 1], () => [m, 0, 0, level],
    );

    // A cross with upright sides. Side vertices carry their distance from the middle
    // of the face, whether the face has a door, and half its width.
    function prism(l, w, z0, z1, top, side, level = 0, slope = 0) {
      flat(-l, l, -w, w, z1, top, level);
      flat(-w, w, w, l, z1, top, level);
      flat(-w, w, -l, -w, z1, top, level);
      const outline = crossOutline(l, w);
      const foot = crossOutline(l + slope, w + slope);
      const lean = slope / Math.max(1e-6, z1 - z0);
      const tilt = Math.hypot(1, lean);
      outline.forEach((a, i) => {
        const b = outline[(i + 1) % 12];
        const half = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2;
        const t = [(b[0] - a[0]) / half / 2, (b[1] - a[1]) / half / 2];
        const door = i === 3 || i === 6 || i === 9 ? 1 : 0;
        const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        polygon([[...foot[i], z0], [...foot[(i + 1) % 12], z0], [...b, z1], [...a, z1]], [t[1] / tilt, -t[0] / tilt, lean / tilt],
          (p) => [side, (p[0] - mid[0]) * t[0] + (p[1] - mid[1]) * t[1], door, half]);
      });
    }

    // The church: walls, three crosses raised one inside another on the roof, and
    // the three steps it stands on.
    prism(1, ARM, FLOOR, 0, ROOF, WALL, 0);
    for (let k = 1; k < 4; k += 1) {
      prism(1 - 0.1 * k, ARM - 0.092 * k, ROOF_STEPS[k - 1], ROOF_STEPS[k], ROOF, ROOF, k, 0.013);
    }
    for (let k = 0; k < 3; k += 1) {
      const grow = 0.075 * (3 - k);
      prism(1 + grow, ARM + grow, FLOOR + 0.072 * k, FLOOR + 0.072 * (k + 1), PLINTH, PLINTH, k, 0.008);
    }

    // The courtyard and the sloping trench that leads down to it from the west.
    flat(-PIT - 0.1, PIT + 0.1, -PIT - 0.1, PIT + 0.1, FLOOR, COURT);
    const rampAt = (x) => FLOOR + (TRENCH.end - FLOOR) * Math.min(1, Math.max(0, (TRENCH.east - x) / (TRENCH.east - TRENCH.west)));
    polygon([
      [TRENCH.west, TRENCH.south - 0.1, TRENCH.end], [TRENCH.east, TRENCH.south - 0.1, FLOOR],
      [TRENCH.east, TRENCH.north + 0.1, FLOOR], [TRENCH.west, TRENCH.north + 0.1, TRENCH.end],
    ], normalize3([-(TRENCH.end - FLOOR), 0, TRENCH.west - TRENCH.east].map((v) => -v)), () => [COURT, 0, 0, 1]);

    const rim = rimOutline(random);
    let along = 0;
    rim.forEach((a, i) => {
      const b = rim[(i + 1) % rim.length];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const inTrench = (a[0] + b[0]) / 2 < -PIT - 0.03;
      const za = inTrench ? rampAt(a[0]) - 0.02 : FLOOR;
      const zb = inTrench ? rampAt(b[0]) - 0.02 : FLOOR;
      const start = along;
      polygon([[...b, zb], [...a, za], [...a, 0], [...b, 0]], [-(b[1] - a[1]) / length, (b[0] - a[0]) / length, 0],
        (p) => [ROCK, p[0] === a[0] && p[1] === a[1] ? start : start + length, inTrench ? 1 : 0, 0]);
      along += length;
    });

    // The ground is one big square with the rim cut out of it.
    const R = 11;
    const ring = [[R, R], [-R, R], [-R, -R], [R, -R]];
    let nearest = 0;
    rim.forEach((p, i) => { if (p[0] + p[1] > rim[nearest][0] + rim[nearest][1]) nearest = i; });
    const hole = rim.map((_, i) => rim[(nearest - i + rim.length) % rim.length]);
    const sheet = [...ring, ring[0], ...hole, hole[0]];
    const base = count();
    sheet.forEach((p) => vertex([p[0], p[1], 0], [0, 0, 1], [GROUND, 0, 0, 0]));
    triangulate(sheet).forEach((i) => index.push(base + i));

    // Junipers and olives: a few overlapping leafy lumps each.
    function lump(cx, cy, cz, r, tone) {
      const first = count();
      const rows = 8;
      const cols = 12;
      for (let i = 0; i <= rows; i += 1) {
        const a = (i / rows) * Math.PI;
        for (let j = 0; j < cols; j += 1) {
          const b = ((j + (i % 2) / 2) / cols) * Math.PI * 2;
          const n = [Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)];
          const k = r * (0.92 + random() * 0.16);
          vertex([cx + n[0] * k, cy + n[1] * k, Math.max(0, cz + n[2] * k * 0.86)], n, [TREE, tone, cz + n[2] * r, 0]);
        }
      }
      for (let i = 0; i < rows; i += 1) {
        for (let j = 0; j < cols; j += 1) {
          const a = first + i * cols + j;
          const b = first + i * cols + (j + 1) % cols;
          index.push(a, b, a + cols, b, b + cols, a + cols);
        }
      }
    }
    const trees = [];
    while (trees.length < TREES * 3) {
      const angle = random() * Math.PI * 2;
      const radius = 2.55 + Math.pow(random(), 1.3) * 3.6;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      const size = 0.17 + random() * 0.2;
      if (Math.max(Math.abs(x), Math.abs(y)) < PIT + size + 0.18) continue;
      if (x < 0 && x > TRENCH.west - 0.5 && Math.abs(y - 0.26) < 0.4 + size) continue;
      let crowded = false;
      for (let i = 0; i < trees.length; i += 3) crowded ||= Math.hypot(trees[i] - x, trees[i + 1] - y) < 0.7;
      if (crowded) continue;
      trees.push(x, y, size);
      const tone = random();
      lump(x, y, size * 0.95, size * 0.8, tone);
      for (let k = 0; k < 5; k += 1) {
        const a = (k / 5) * Math.PI * 2 + random();
        lump(x + Math.cos(a) * size * 0.5, y + Math.sin(a) * size * 0.5, size * (0.45 + random() * 0.4), size * (0.45 + random() * 0.18), tone);
      }
    }

    // One pilgrim in a white shawl per slot; the vertex shader puts each in place.
    const profile = [[0, 0.272], [0.015, 0.267], [0.0245, 0.251], [0.0265, 0.232], [0.029, 0.214], [0.039, 0.197], [0.0455, 0.174], [0.046, 0.13], [0.044, 0.08], [0.052, 0.012], [0.05, 0]];
    for (let who = 0; who < PILGRIMS; who += 1) {
      const first = count();
      const size = 0.9 + random() * 0.16;
      profile.forEach(([r, z], i) => {
        const [r0, z0] = profile[Math.max(0, i - 1)];
        const [r1, z1] = profile[Math.min(profile.length - 1, i + 1)];
        const slope = Math.hypot(r1 - r0, z1 - z0);
        for (let j = 0; j < 12; j += 1) {
          const a = (j / 12) * Math.PI * 2;
          const n = [Math.cos(a) * (z0 - z1) / slope, Math.sin(a) * (z0 - z1) / slope, (r1 - r0) / slope];
          const thin = z > 0.21 ? 1 : 0.74;
          vertex([Math.cos(a) * r * size, Math.sin(a) * r * size * thin, z * size], n, [PILGRIM, z, Math.sin(a), who]);
        }
      });
      for (let i = 0; i < profile.length - 1; i += 1) {
        for (let j = 0; j < 12; j += 1) {
          const a = first + i * 12 + j;
          const b = first + i * 12 + (j + 1) % 12;
          index.push(a, a + 12, b, b, a + 12, b + 12);
        }
      }
    }
    // They walk in twos and threes, not evenly spaced.
    const walkers = [];
    let angle = 0;
    while (walkers.length < PILGRIMS) {
      const group = 1 + Math.floor(random() * 3);
      for (let k = 0; k < group && walkers.length < PILGRIMS; k += 1) {
        walkers.push({ angle: angle + k * 0.075, radius: 1.43 + (k % 2 ? 0.09 : -0.05) + (random() - 0.5) * 0.05, phase: random() * 7 });
      }
      angle += 0.32 + group * 0.12 + random() * 0.2;
    }
    const fit = (Math.PI * 2) / angle;
    walkers.forEach((w) => { w.angle *= fit; });

    return { vertices: new Float32Array(data), indices: new Uint16Array(index), trees: new Float32Array(trees), walkers };
  }

  // A repeating texture: two layers of noise, and the slope of a third for rough surfaces.
  function noisePixels() {
    const size = 256;
    const random = seeded(7);
    const layer = (octaves) => {
      const out = new Float32Array(size * size);
      octaves.forEach(([cells, weight]) => {
        const grid = Float32Array.from({ length: cells * cells }, random);
        for (let y = 0; y < size; y += 1) {
          const gy = (y / size) * cells;
          const y0 = Math.floor(gy);
          const fy = gy - y0;
          const v = fy * fy * (3 - 2 * fy);
          const row0 = y0 * cells;
          const row1 = ((y0 + 1) % cells) * cells;
          for (let x = 0; x < size; x += 1) {
            const gx = (x / size) * cells;
            const x0 = Math.floor(gx);
            const fx = gx - x0;
            const u = fx * fx * (3 - 2 * fx);
            const x1 = (x0 + 1) % cells;
            const a = grid[row0 + x0] + (grid[row0 + x1] - grid[row0 + x0]) * u;
            const b = grid[row1 + x0] + (grid[row1 + x1] - grid[row1 + x0]) * u;
            out[y * size + x] += (a + (b - a) * v) * weight;
          }
        }
      });
      return out;
    };
    const broad = layer([[4, 0.42], [9, 0.27], [19, 0.17], [41, 0.14]]);
    const fine = layer([[17, 0.3], [37, 0.3], [83, 0.4]]);
    const pixels = new Uint8Array(size * size * 4);
    const stretch = (value) => Math.max(0, Math.min(255, (value - 0.5) * 400 + 127));
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        const i = y * size + x;
        const right = y * size + (x + 1) % size;
        const up = ((y + 1) % size) * size + x;
        pixels[i * 4] = stretch(broad[i]);
        pixels[i * 4 + 1] = stretch(fine[i]);
        pixels[i * 4 + 2] = Math.max(0, Math.min(255, (fine[i] - fine[right]) * 700 + 127));
        pixels[i * 4 + 3] = Math.max(0, Math.min(255, (fine[i] - fine[up]) * 700 + 127));
      }
    }
    return { size, pixels };
  }

  /* -------------------------------------------------------------- shaders */

  const CAMERA = `
uniform vec3 uEye; uniform vec3 uRight; uniform vec3 uUp; uniform vec3 uDir;
uniform vec4 uLens;
vec4 project(vec3 p) {
  vec3 d = p - uEye;
  float w = dot(d, uDir);
  return vec4(dot(d, uRight) * uLens.x + uLens.z * w, dot(d, uUp) * uLens.y + uLens.w * w, (w * 30.3 - 18.0) / 29.7, w);
}`;

  const VERTEX = `
attribute vec3 aPos; attribute vec3 aNor; attribute vec4 aMat;
uniform vec4 uPilgrims[${PILGRIMS}];
varying vec3 vP; varying vec3 vN; varying vec4 vM;
${CAMERA}
void main() {
  vP = aPos; vN = aNor; vM = aMat;
  if (aMat.x > 6.5) {
    vec4 q = uPilgrims[int(aMat.w + 0.5)];
    mat2 turn = mat2(q.z, q.w, -q.w, q.z);
    vP = vec3(q.xy + turn * aPos.xy, aPos.z + ${FLOOR.toFixed(2)});
    vN = vec3(turn * aNor.xy, aNor.z);
  }
  gl_Position = project(vP);
}`;

  const FRAGMENT = `
#extension GL_OES_standard_derivatives : enable
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vP; varying vec3 vN; varying vec4 vM;
uniform sampler2D uNoise;
uniform vec3 uEye; uniform vec2 uRes; uniform float uClock;
uniform vec3 uSun; uniform vec3 uKey; uniform vec3 uSkyTop; uniform vec3 uSkyLow; uniform vec3 uMist;
uniform float uMistAmount; uniform float uNight; uniform float uGreen;
uniform vec2 uGo; uniform float uCot; uniform float uFlat;
uniform vec4 uPilgrims[${PILGRIMS}]; uniform float uFlicker[${PILGRIMS}]; uniform vec3 uTrees[${TREES}];

const float FLOOR = ${FLOOR.toFixed(2)};
const float ARM = ${ARM.toFixed(2)};
const float PIT = ${PIT.toFixed(2)};
const float SOFT = 0.011;

float box(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
float crossD(vec2 p, float l, float w) { return min(box(p, vec2(l, w)), box(p, vec2(w, l))); }
float pitD(vec2 p) { return box(p, vec2(PIT - 0.16)) - 0.16; }
float trenchD(vec2 p) { return box(p - vec2(${((TRENCH.west + TRENCH.east) / 2 + 0.05).toFixed(3)}, 0.26), vec2(${((TRENCH.east - TRENCH.west) / 2 + 0.05).toFixed(3)}, 0.18)); }
float inside(float d, float w) { return 1.0 - smoothstep(-w, w, d); }
vec3 srgb(float r, float g, float b) { return pow(vec3(r, g, b) / 255.0, vec3(2.2)); }

// How much of the light an upright rectangle hides from p. "reach" is how far a ray
// travels over the ground before it clears the top, "edge" the blur of that top edge.
float shade(vec2 p, vec2 b, float reach, float edge) {
  vec2 inv = 1.0 / uGo;
  vec2 a = -p * inv;
  vec2 k = abs(inv) * b;
  float near = max(a.x - k.x, a.y - k.y);
  float far = min(a.x + k.x, a.y + k.y);
  float side = b.x * abs(uGo.y) + b.y * abs(uGo.x) - abs(p.x * uGo.y - p.y * uGo.x);
  float w = 0.003 + SOFT * max(near, 0.0);
  return smoothstep(-w, w, side) * smoothstep(-edge, edge, reach - near) * step(0.001, far);
}
float shadeCross(vec2 p, float l, float w, float reach, float edge) {
  return max(shade(p, vec2(l, w), reach, edge), shade(p, vec2(w, l), reach, edge));
}

// Light reaching a point below the ground: past the rim of the courtyard, past the church.
float sunlight(vec3 p) {
  float depth = max(-p.z, 0.0);
  float reach = depth * uCot;
  float edge = 0.004 + SOFT * depth * uFlat;
  vec2 q = p.xy + uGo * reach;
  float open = smoothstep(edge, -edge, min(pitD(q), trenchD(q)));
  open *= 1.0 - uNight * smoothstep(0.0, 0.5, depth);
  return open * (1.0 - shadeCross(p.xy, 1.0, ARM, reach, edge));
}

// Upper windows end in an ogee, like a flame. p is measured from where the curve begins.
float ogee(vec2 p, float w, float down, float up) {
  float half_ = p.y > 0.0 ? w * (0.5 + 0.5 * cos(3.14159 * min(p.y / up, 1.0))) : w;
  return max(abs(p.x) - half_, max(-p.y - down, p.y - up));
}

void main() {
  vec3 P = vP;
  vec3 n = normalize(vN);
  vec3 view = normalize(P - uEye);
  float m = floor(vM.x + 0.5);
  float px = 0.75 * max(length(fwidth(P)), 0.0006);
  float depth = max(-P.z, 0.0);
  float sky = 1.0;
  float lit = 1.0;
  vec3 alb;
  vec3 glow = vec3(0.0);

  if (m < 0.5) {
    // Open ground: bare red rock around the rim, dry grass in drifts, greener in the rains.
    vec4 a = texture2D(uNoise, P.xy * 0.11 + 0.15);
    vec4 b = texture2D(uNoise, P.xy * 0.43 + 0.3);
    vec4 c = texture2D(uNoise, P.xy * 1.27 + 0.6);
    float rim = min(pitD(P.xy), trenchD(P.xy));
    vec3 rock = mix(srgb(78.0, 46.0, 34.0), srgb(128.0, 82.0, 60.0), smoothstep(0.2, 0.85, b.r * 0.5 + a.g * 0.2 + c.r * 0.35));
    float grass = smoothstep(0.42, 0.66, a.r * 0.75 + (b.g - 0.5) * 0.5 + 0.13 + 0.1 * smoothstep(0.6, 2.6, rim));
    grass *= smoothstep(0.08, 0.5, rim + (b.g - 0.5) * 0.3);
    vec3 dry = mix(srgb(82.0, 62.0, 36.0), srgb(134.0, 104.0, 60.0), c.g);
    vec3 wet = mix(srgb(44.0, 58.0, 28.0), srgb(86.0, 98.0, 46.0), c.g);
    alb = mix(rock, mix(dry, wet, uGreen), grass * 0.82) * (0.72 + 0.56 * c.g);
    alb = mix(alb, srgb(158.0, 108.0, 82.0) * (0.7 + 0.6 * c.g), smoothstep(0.05, 0.0, rim + (b.g - 0.5) * 0.1) * 0.55);
    n = normalize(n + vec3((b.ba - 0.5) * 0.5 + (c.ba - 0.5) * (0.2 + 0.4 * grass), 0.0) * smoothstep(-0.05, 0.5, uSun.z));
    for (int i = 0; i < ${TREES}; i++) {
      vec3 t = uTrees[i];
      vec2 d = P.xy - t.xy;
      float along = -dot(d, uGo);
      float across = abs(d.x * uGo.y - d.y * uGo.x);
      float far = t.z * 1.1 * uCot;
      float s = length(vec2(across, max(0.0, max(-along, along - far)))) - t.z * (0.92 - 0.25 * smoothstep(0.0, far + 0.01, along));
      s += (c.r - 0.5) * 0.1 * t.z * 2.0;
      lit *= smoothstep(-0.03, 0.02 + 0.02 * uCot, s);
      sky *= 1.0 - 0.45 * smoothstep(t.z * 1.5, t.z * 0.6, length(d));
    }
  } else if (m < 1.5) {
    // Courtyard floor and the ramp of the trench.
    vec4 a = texture2D(uNoise, P.xy * 0.55 + 0.1);
    vec4 b = texture2D(uNoise, P.xy * 2.1);
    alb = mix(srgb(122.0, 80.0, 60.0), srgb(170.0, 120.0, 92.0), a.r) * (0.7 + 0.55 * b.g);
    float path = smoothstep(0.16, 0.03, abs(length(P.xy) - 1.44 + (a.g - 0.5) * 0.12));
    alb = mix(alb, srgb(188.0, 144.0, 114.0), path * 0.4);
    n = normalize(n + vec3((b.ba - 0.5) * 0.7, 0.0));
    lit = sunlight(P + vec3(0.0, 0.0, 0.004));
    float wall = max(-min(pitD(P.xy), trenchD(P.xy)), 0.0);
    float church = max(crossD(P.xy, 1.0, ARM), 0.0);
    sky = 0.5 * wall / sqrt(wall * wall + depth * depth) + 0.5 * church / sqrt(church * church + 2.9);
    sky = max(sky, 0.04) * mix(0.55, 1.0, smoothstep(0.0, 0.16, min(wall, church - 0.2)));
    if (lit > 0.0) {
      for (int i = 0; i < ${PILGRIMS}; i++) {
        vec2 d = P.xy - uPilgrims[i].xy;
        float along = -dot(d, uGo);
        float across = abs(d.x * uGo.y - d.y * uGo.x);
        float far = 0.24 * uCot;
        float s = length(vec2(across, max(0.0, max(-along, along - far)))) - 0.055 * (1.0 - 0.5 * clamp(along / far, 0.0, 1.0));
        lit *= smoothstep(-0.008, 0.012, s);
        sky *= 1.0 - 0.5 * smoothstep(0.11, 0.04, length(d));
      }
    }
  } else if (m < 2.5) {
    // The cut rock around the courtyard: level beds, tool marks, a few caves.
    vec2 uv = vec2(vM.y, P.z);
    vec4 a = texture2D(uNoise, uv * vec2(0.34, 0.62));
    vec4 b = texture2D(uNoise, uv * vec2(1.15, 0.62) + 0.4);
    vec4 beds = texture2D(uNoise, vec2(uv.x * 0.07, uv.y * 1.35 + a.r * 0.06));
    alb = mix(srgb(136.0, 78.0, 58.0), srgb(196.0, 130.0, 98.0), beds.r * 0.75 + a.r * 0.25) * (0.72 + 0.5 * b.g);
    alb = mix(alb, srgb(92.0, 66.0, 54.0), smoothstep(0.62, 0.9, texture2D(uNoise, vec2(uv.x * 0.8, uv.y * 0.09)).r) * 0.55);
    alb = mix(alb, srgb(206.0, 156.0, 120.0), smoothstep(0.07, 0.0, depth) * 0.5);
    vec3 side = vec3(-n.y, n.x, 0.0);
    n = normalize(n + side * (b.b - 0.5) * 0.62 + vec3(0.0, 0.0, (b.a - 0.5) * 0.4 + (beds.a - 0.5) * 0.5));
    if (vM.z < 0.5) {
      float cell = floor(uv.x / 0.62);
      float pick = fract(sin(cell * 91.7) * 4375.85);
      vec2 q = vec2(uv.x - (cell + 0.5) * 0.62, P.z + mix(1.28, 0.95, step(0.75, pick)));
      float cave = ogee(vec2(q.x, q.y), 0.075, 0.13, 0.11);
      float hole = inside(cave, px) * step(0.55, pick);
      alb *= mix(1.0, 0.1, hole);
    }
    lit = sunlight(P + vN * 0.006);
    float s = abs(dot(P.xy, vec2(-vN.y, vN.x)));
    float across = mix(mix(0.72, 1.34, smoothstep(0.34, 0.5, s)), 2.6, smoothstep(0.9, 1.15, s));
    if (vM.z > 0.5) across = 0.36;
    sky = 0.5 - 0.5 * depth / sqrt(depth * depth + across * across);
    sky = max(sky, 0.025) * mix(0.6, 1.0, smoothstep(0.0, 0.14, P.z - FLOOR));
  } else if (m < 3.5) {
    // The roof: pale weathered stone, patches of yellow lichen, three crosses in relief.
    vec4 a = texture2D(uNoise, P.xy * 0.42 + 0.2);
    vec4 b = texture2D(uNoise, P.xy * 1.9);
    alb = mix(srgb(168.0, 116.0, 92.0), srgb(206.0, 160.0, 128.0), a.r) * (0.74 + 0.46 * b.g);
    alb = mix(alb, srgb(198.0, 150.0, 92.0) * (0.8 + 0.4 * b.r), smoothstep(0.56, 0.9, texture2D(uNoise, P.xy * 0.63 + 0.7).r) * 0.5);
    alb = mix(alb, srgb(120.0, 104.0, 94.0), smoothstep(0.6, 0.9, texture2D(uNoise, P.yx * 0.83 + 0.4).r) * 0.45);
    float k = vM.w;
    if (vN.z > 0.98) {
      float own = -crossD(P.xy, 1.0 - 0.1 * k, ARM - 0.092 * k);
      if (k < 2.5) {
        float up = -crossD(P.xy, 0.9 - 0.1 * k, ARM - 0.092 - 0.092 * k);
        float rise = k < 0.5 ? 0.032 : (k < 1.5 ? 0.028 : 0.024);
        lit = 1.0 - shadeCross(P.xy, 0.9 - 0.1 * k, ARM - 0.092 - 0.092 * k, rise * uCot, 0.003 + 0.0002 * uFlat);
        sky = mix(0.5, 1.0, smoothstep(0.0, 0.045, -up));
      }
      alb *= 1.0 + 0.22 * smoothstep(0.022, 0.004, own);
      n = normalize(n + vec3((b.ba - 0.5) * 0.55, 0.0));
    } else {
      sky = 0.75;
      alb *= 1.06;
    }
  } else if (m < 4.5) {
    // A wall of the church: one flame-headed window above, one blind window or a door below.
    float u = vM.y;
    float z = P.z;
    vec3 side = vec3(-n.y, n.x, 0.0);
    vec2 uv = vec2(u + n.x * 3.1 + n.y * 5.7 + P.x * 0.4 + P.y * 0.3, z);
    vec4 a = texture2D(uNoise, uv * vec2(0.5, 0.42));
    vec4 b = texture2D(uNoise, uv * 1.15);
    alb = mix(srgb(158.0, 98.0, 74.0), srgb(204.0, 140.0, 108.0), a.r) * (0.78 + 0.42 * b.g);
    float streak = texture2D(uNoise, vec2(uv.x * 1.3, z * 0.1)).r;
    alb = mix(alb, srgb(112.0, 80.0, 66.0), smoothstep(0.55, 0.95, streak) * 0.5 * smoothstep(1.5, 0.2, depth));
    alb = mix(alb, srgb(196.0, 156.0, 92.0), smoothstep(0.66, 0.92, texture2D(uNoise, uv * 0.75 + 0.5).r) * 0.45);
    n = normalize(n + side * (b.b - 0.5) * 0.5 + vec3(0.0, 0.0, (b.a - 0.5) * 0.5));

    // Flat bands run around the walls, as on Aksumite buildings.
    float bands = 1.0;
    vec3 at = vec3(-0.035, -0.74, -1.12);
    for (int i = 0; i < 3; i++) {
      float y = z - (i == 0 ? at.x : (i == 1 ? at.y : at.z));
      bands += 0.2 * inside(abs(y) - 0.022, px) + 0.3 * inside(abs(y - 0.019) - 0.004, px) - 0.42 * inside(abs(y + 0.03) - 0.008, px * 1.3);
    }
    alb *= bands;

    lit = sunlight(P + vN * 0.006);
    float across = PIT - abs(dot(P.xy, vN.xy));
    sky = 0.5 - 0.5 * depth / sqrt(depth * depth + across * across);
    sky = max(sky, 0.025) * mix(0.6, 1.0, smoothstep(0.0, 0.2, z - FLOOR - 0.2));

    // Openings are cut back into the wall, so what shows inside them shifts with the view.
    vec2 slide = vec2(dot(view, side), view.z) / max(-dot(view, vN), 0.12);
    vec2 w1 = vec2(u, z + 0.42);
    float upper = ogee(w1, 0.066, 0.16, 0.19);
    vec2 w2 = vec2(u, z + (vM.z > 0.5 ? 1.255 : 0.94));
    vec2 size = vM.z > 0.5 ? vec2(0.085, 0.235) : vec2(0.07, 0.085);
    float lower = box(w2, size);
    float frame = max(inside(abs(upper - 0.024) - 0.013, px), inside(abs(lower - 0.02) - 0.014, px));
    vec2 corner = abs(w2) - size - 0.02;
    frame = max(frame, inside(max(abs(corner.x), abs(corner.y)) - 0.021, px));
    alb *= 1.0 + 0.3 * frame;
    alb *= 1.0 - 0.45 * inside(abs(upper - 0.041) - 0.005, px) - 0.4 * inside(abs(lower - 0.039) - 0.005, px);

    float open = max(inside(upper, px), inside(lower, px));
    if (open > 0.0) {
      bool up = upper < lower;
      float cut = up ? 0.07 : (vM.z > 0.5 ? 0.1 : 0.03);
      vec2 q = (up ? w1 : w2) + slide * cut;
      float back = up ? ogee(q, 0.066, 0.16, 0.19) : box(q, size);
      float seen = inside(back, px * 1.4);
      vec3 stone = alb * mix(0.34, 0.6, clamp(-(up ? w1 : w2).y * 4.0, 0.0, 1.0));
      vec3 dark = alb * (up || vM.z > 0.5 ? 0.02 : 0.4);
      float bars = up ? max(inside(abs(q.x) - 0.0095, px), inside(abs(q.y + 0.015) - 0.0095, px)) : inside(abs(q.x) - 0.004, px);
      float lamp = (up || vM.z > 0.5) ? 1.0 : 0.0;
      float heart = exp(-dot(q, q) * (up ? 60.0 : 26.0));
      vec3 fire = mix(vec3(1.0, 0.34, 0.07), vec3(1.0, 0.56, 0.19), heart) * (0.45 + 1.0 * heart);
      fire *= 0.94 + 0.06 * sin(uClock * 2.3 + P.x * 9.0 + P.y * 7.0);
      glow += open * lamp * uNight * mix(vec3(1.0, 0.4, 0.12) * 0.34, fire * (1.0 - 0.86 * bars), seen);
      alb = mix(alb, mix(stone, dark, seen), open);
      lit *= mix(1.0, mix(0.45, 0.0, seen), open);
    }
    // Lamplight spilling onto the stone around each opening.
    glow += alb * uNight * vec3(1.0, 0.46, 0.15) * (1.0 - open) * (0.7 * exp(-max(upper, 0.0) * 22.0) + 0.9 * vM.z * exp(-max(lower, 0.0) * 16.0));
  } else if (m < 5.5) {
    // The three steps the church stands on.
    vec4 a = texture2D(uNoise, (P.xy + P.z) * 0.6);
    vec4 b = texture2D(uNoise, (P.xy + P.z) * 2.2);
    alb = mix(srgb(142.0, 90.0, 68.0), srgb(190.0, 132.0, 102.0), a.r) * (0.74 + 0.46 * b.g);
    lit = sunlight(P + vN * 0.006);
    float church = max(crossD(P.xy, 1.0, ARM), 0.0);
    sky = max(0.03, 0.5 * church / sqrt(church * church + 2.2) + 0.13);
    if (n.z < 0.5) sky *= 0.7;
    else alb *= 1.12;
  } else if (m < 6.5) {
    vec4 leaf = texture2D(uNoise, P.xy * 1.9 + P.z * 1.3);
    vec4 b = texture2D(uNoise, P.xy * 0.8 - P.z * 0.7);
    float clump = smoothstep(0.3, 0.62, leaf.g * 0.7 + b.g * 0.3);
    alb = mix(srgb(24.0, 32.0, 18.0), srgb(84.0, 88.0, 50.0), clump * 0.9 + vM.y * 0.14) * (0.62 + 0.6 * b.r);
    n = normalize(n + vec3((leaf.ba - 0.5) * 1.5 + (b.ba - 0.5), 0.0));
    sky = 0.3 + 0.7 * smoothstep(0.0, 0.42, vM.z);
    lit = 0.35 + 0.65 * smoothstep(0.02, 0.3, vM.z);
  } else {
    // White cotton shawls with a coloured band at the hem.
    alb = srgb(222.0, 214.0, 198.0) * (0.82 + 0.3 * texture2D(uNoise, vec2(vM.z * 0.3 + vM.w * 0.37, vM.y * 0.8)).g);
    vec3 dye = vM.w < 6.0 ? srgb(142.0, 44.0, 34.0) : (vM.w < 12.0 ? srgb(46.0, 88.0, 60.0) : srgb(186.0, 134.0, 46.0));
    alb = mix(alb, dye, step(0.012, vM.y) * step(vM.y, 0.03));
    alb = mix(alb, srgb(92.0, 56.0, 40.0), smoothstep(0.216, 0.224, vM.y) * smoothstep(0.254, 0.247, vM.y) * smoothstep(0.62, 0.74, vM.z));
    lit = sunlight(P + vec3(0.0, 0.0, 0.02));
    sky = 0.42;
  }

  float ndl = max(dot(n, uSun), 0.0);
  float under = smoothstep(0.0, 0.25, depth);
  vec3 light = mix(uSkyLow, uSkyTop, 0.5 + 0.5 * n.z) * sky + uKey * ndl * lit;
  // Red rock throws warm light back into the courtyard while the sun is on it.
  light += uKey * vec3(0.72, 0.36, 0.24) * under * (0.03 + 0.11 * uSun.z) * (0.45 + 0.55 * exp(-depth * 1.1)) * (1.0 - uNight);
  vec3 col = alb * light + glow;

  if (uNight > 0.01 && depth > 0.03) {
    float sum = 0.0;
    for (int i = 0; i < ${PILGRIMS}; i++) {
      vec4 q = uPilgrims[i];
      vec3 d = vec3(q.xy + q.zw * 0.075, FLOOR + 0.2) - P;
      float d2 = dot(d, d);
      sum += uFlicker[i] * max(dot(n, d) * inversesqrt(d2) + 0.12, 0.0) / (0.035 + d2 * 3.4);
    }
    vec3 flame = vec3(1.0, 0.5, 0.17);
    col += alb * flame * min(sum, 9.0) * 0.17 * uNight;
    if (m < 1.5 || (m > 4.5 && m < 5.5)) {
      vec2 w = P.xy + vec2(1.22, 0.0);
      vec2 s = P.xy + vec2(0.0, 1.22);
      vec2 r = P.xy - vec2(0.0, 1.22);
      float spill = exp(-dot(w, w) * 11.0) + exp(-dot(s, s) * 11.0) + exp(-dot(r, r) * 11.0);
      col += alb * flame * spill * 1.5 * uNight;
    }
  }

  // Morning mist lies in the courtyard and drifts.
  if (uMistAmount > 0.01) {
    float drift = texture2D(uNoise, P.xy * 0.12 + vec2(uClock * 0.004, uClock * 0.0026)).r;
    col = mix(col, uMist * (0.7 + 0.5 * drift), uMistAmount * (smoothstep(0.1, 1.5, depth) * (0.3 + 0.5 * drift) + 0.05));
  }

  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  vec2 uv = gl_FragCoord.xy / uRes;
  col *= 0.7 + 0.3 * pow(16.0 * uv.x * uv.y * (1.0 - uv.x) * (1.0 - uv.y), 0.2);
  col += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 160.0;
  gl_FragColor = vec4(col, 1.0);
}`;

  const FLAME_VERTEX = `
attribute vec3 aCorner;
uniform vec4 uPilgrims[${PILGRIMS}]; uniform float uFlicker[${PILGRIMS}];
varying vec2 vC; varying float vF;
${CAMERA}
void main() {
  int i = int(aCorner.z + 0.5);
  vec4 q = uPilgrims[i];
  vF = uFlicker[i];
  vC = aCorner.xy;
  vec3 p = vec3(q.xy + q.zw * 0.075, ${(FLOOR + 0.21).toFixed(2)}) - uDir * 0.14;
  gl_Position = project(p + (uRight * aCorner.x + uUp * aCorner.y) * 0.26);
}`;

  const FLAME_FRAGMENT = `
precision mediump float;
varying vec2 vC; varying float vF; uniform float uNight;
void main() {
  float d = dot(vC, vC);
  float edge = max(0.0, 1.0 - d);
  float core = exp(-dot(vC * vec2(1.0, 0.72), vC * vec2(1.0, 0.72)) * 420.0);
  float halo = exp(-d * 16.0) * 0.3 * edge;
  gl_FragColor = vec4((vec3(1.0, 0.86, 0.6) * core * 1.3 + vec3(1.0, 0.5, 0.16) * halo) * vF * uNight, 1.0);
}`;

  /* ------------------------------------------------------------- renderer */

  const pause = () => new Promise((resolve) => { setTimeout(resolve, 0); });

  // Set-up is cut into short steps so the page stays responsive while it runs.
  // Without a graphics chip the browser would draw this on the processor, far too slowly,
  // so that counts as having no WebGL and the page shows a still picture.
  async function create(canvas) {
    const gl = canvas.getContext("webgl", { antialias: true, alpha: false, depth: true, stencil: false, failIfMajorPerformanceCaveat: true });
    if (!gl || !gl.getExtension("OES_standard_derivatives")) return null;
    const parallel = gl.getExtension("KHR_parallel_shader_compile");

    function start(vertexSource, fragmentSource) {
      const handle = gl.createProgram();
      for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(handle, shader);
      }
      gl.linkProgram(handle);
      return handle;
    }
    async function finish(handle) {
      while (parallel && !gl.isContextLost() && !gl.getProgramParameter(handle, parallel.COMPLETION_STATUS_KHR)) {
        await new Promise((resolve) => { setTimeout(resolve, 16); });
      }
      if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) {
        const shaders = gl.getAttachedShaders(handle) ?? [];
        console.warn(gl.getProgramInfoLog(handle), shaders.map((shader) => gl.getShaderInfoLog(shader)).join("\n"));
        return null;
      }
      const uniforms = {};
      const total = gl.getProgramParameter(handle, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < total; i += 1) {
        const name = gl.getActiveUniform(handle, i).name.replace("[0]", "");
        uniforms[name] = gl.getUniformLocation(handle, name);
      }
      return { handle, uniforms, attribute: (name) => gl.getAttribLocation(handle, name) };
    }

    const stoneHandle = start(VERTEX, FRAGMENT);
    const flameHandle = start(FLAME_VERTEX, FLAME_FRAGMENT);
    await pause();
    const scene = buildScene();
    await pause();
    const noise = noisePixels();
    await pause();
    const stone = await finish(stoneHandle);
    const flame = await finish(flameHandle);
    if (!stone || !flame) return null;

    const vertexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, scene.vertices, gl.STATIC_DRAW);
    const indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, scene.indices, gl.STATIC_DRAW);
    const corners = [];
    for (let i = 0; i < PILGRIMS; i += 1) {
      for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) corners.push(x, y, i);
    }
    const flameBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, flameBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(corners), gl.STATIC_DRAW);

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, noise.size, noise.size, 0, gl.RGBA, gl.UNSIGNED_BYTE, noise.pixels);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
    if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, gl.getParameter(sharp.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));

    const at = { pos: stone.attribute("aPos"), nor: stone.attribute("aNor"), mat: stone.attribute("aMat"), corner: flame.attribute("aCorner") };
    const pilgrims = new Float32Array(PILGRIMS * 4);
    const flicker = new Float32Array(PILGRIMS);
    gl.enable(gl.DEPTH_TEST);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.clearColor(0.02, 0.014, 0.01, 1);

    /*
      state: sun (direction), clock (seconds), walk (radians), green (0 dry, 1 rains),
      tilt (0 looks straight down), yaw, dist (camera to target), half (half the height
      of the view at the target), target [x, y, z], shift [x, y] of the target on screen.
    */
    function draw(state) {
      const { width, height } = canvas;
      const light = lightFor(state.sun);
      const [ct, st, cy, sy] = [Math.cos(state.tilt), Math.sin(state.tilt), Math.cos(state.yaw), Math.sin(state.yaw)];
      const right = [cy, sy, 0];
      const dir = [-sy * st, cy * st, -ct];
      const up = [-sy * ct, cy * ct, st];
      const eye = state.target.map((value, i) => value - dir[i] * state.dist);
      const zoom = state.dist / state.half;
      const lens = [zoom * height / width, zoom, state.shift[0], state.shift[1]];

      scene.walkers.forEach((walker, i) => {
        const a = walker.angle + state.walk;
        const sway = Math.sin(state.clock * 3.1 + walker.phase) * 0.006;
        pilgrims[i * 4] = Math.cos(a) * (walker.radius + sway);
        pilgrims[i * 4 + 1] = Math.sin(a) * (walker.radius + sway);
        pilgrims[i * 4 + 2] = -Math.sin(a);
        pilgrims[i * 4 + 3] = Math.cos(a);
        flicker[i] = 0.86 + 0.14 * Math.sin(state.clock * 9.7 + walker.phase * 5) * Math.sin(state.clock * 6.1 + walker.phase);
      });
      const flatLength = Math.hypot(light.dir[0], light.dir[1]) || 1;
      const nudge = (value) => (Math.abs(value) < 1e-3 ? 1e-3 : value);
      const go = [nudge(light.dir[0] / flatLength), nudge(light.dir[1] / flatLength)];
      const rise = Math.max(light.dir[2], 0.045);

      gl.viewport(0, 0, width, height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      const camera = (u) => {
        gl.uniform3fv(u.uEye, eye);
        gl.uniform3fv(u.uRight, right);
        gl.uniform3fv(u.uUp, up);
        gl.uniform3fv(u.uDir, dir);
        gl.uniform4fv(u.uLens, lens);
        gl.uniform4fv(u.uPilgrims, pilgrims);
        gl.uniform1fv(u.uFlicker, flicker);
        gl.uniform1f(u.uNight, light.night);
      };

      const u = stone.uniforms;
      gl.useProgram(stone.handle);
      camera(u);
      gl.uniform2f(u.uRes, width, height);
      gl.uniform1f(u.uClock, state.clock % 3600);
      gl.uniform3fv(u.uSun, light.dir);
      gl.uniform3fv(u.uKey, light.key);
      gl.uniform3fv(u.uSkyTop, light.skyTop);
      gl.uniform3fv(u.uSkyLow, light.skyLow);
      gl.uniform3fv(u.uMist, light.mist);
      gl.uniform1f(u.uMistAmount, light.mistAmount);
      gl.uniform1f(u.uGreen, state.green ?? 0);
      gl.uniform2fv(u.uGo, go);
      gl.uniform1f(u.uCot, flatLength / rise);
      gl.uniform1f(u.uFlat, Math.min(40, 1 / (rise * rise)));
      gl.uniform3fv(u.uTrees, scene.trees);
      gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
      gl.enableVertexAttribArray(at.pos);
      gl.enableVertexAttribArray(at.nor);
      gl.enableVertexAttribArray(at.mat);
      gl.vertexAttribPointer(at.pos, 3, gl.FLOAT, false, STRIDE * 4, 0);
      gl.vertexAttribPointer(at.nor, 3, gl.FLOAT, false, STRIDE * 4, 12);
      gl.vertexAttribPointer(at.mat, 4, gl.FLOAT, false, STRIDE * 4, 24);
      gl.drawElements(gl.TRIANGLES, scene.indices.length, gl.UNSIGNED_SHORT, 0);

      if (light.night > 0.02) {
        gl.useProgram(flame.handle);
        camera(flame.uniforms);
        gl.bindBuffer(gl.ARRAY_BUFFER, flameBuffer);
        gl.enableVertexAttribArray(at.corner);
        gl.vertexAttribPointer(at.corner, 3, gl.FLOAT, false, 0, 0);
        gl.enable(gl.BLEND);
        gl.depthMask(false);
        gl.drawArrays(gl.TRIANGLES, 0, PILGRIMS * 6);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
    }

    // Reading a pixel back makes the browser wait until the picture is really drawn.
    const pixel = new Uint8Array(4);
    const wait = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);

    return { draw, wait, triangles: scene.indices.length / 3 };
  }

  return { create, sunDirection, smooth };
})();
