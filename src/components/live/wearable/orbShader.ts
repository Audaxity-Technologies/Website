/**
 * The Live orb's shader, taken as it is from the Audaxity app
 * (mobile/src/ui/PlasmaOrb.tsx), so the site shows the same orb the product
 * draws rather than a likeness of it.
 */

export const ORB_VERTEX = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const ORB_FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uT, uClock, uSwirl, uWave, uR;
uniform float uEnergy, uFocus, uSpeak, uListen, uDim, uDark, uStill;
uniform float uAmp, uLow, uMid, uHigh, uOct, uFine;
uniform vec3 uA, uB, uC;

float hash(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float noise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x),
        mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
        mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
float fbm(vec3 p) {
  float a = 0.5, s = 0.0, tot = 0.0;
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uOct) break;
    s += a * noise(p);
    tot += a;
    p = p * 2.03 + vec3(1.7, 9.2, 3.1);
    a *= 0.5;
  }
  return s / tot;
}
mat2 rot(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}
// Thin bright veins where a warped field crosses its middle. The warp is
// what makes them branch, merge and drift instead of looping.
float veins(vec3 p, float sharp) {
  vec3 w = vec3(fbm(p + vec3(0.0, 0.0, uT * 0.30)),
                fbm(p + vec3(5.2, 1.3, -uT * 0.26)), 0.0);
  w.z = w.x * w.y * 2.0;
  float n = fbm(p * 1.25 + (w - 0.5) * 2.4 + vec3(0.0, 0.0, uT * 0.18));
  return pow(clamp(1.0 - abs(2.0 * n - 1.0), 0.0, 1.0), sharp);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
  float d = length(uv);
  float ang = atan(uv.y, uv.x);
  float move = 1.0 - uStill;

  float breath = sin(uClock * 1.0) * 0.02 * move;
  float R = uR * (1.0 + breath + (0.07 * uLow + 0.03 * uAmp) * move - 0.03 * uFocus);
  float wob = noise(vec3(cos(ang) * 1.4, sin(ang) * 1.4, uT * 0.7)) - 0.5;
  float rip = sin(ang * 7.0 + uWave * 0.8) * uHigh * uListen;
  float Rd = R * (1.0 + (wob * (0.03 + 0.16 * uAmp * (0.5 * uListen + uSpeak)) + rip * 0.012) * move);
  float r = d / Rd;

  vec3 white = vec3(1.0);
  vec3 glowCol = mix(uA, uB, 0.2 + 0.55 * uSpeak);

  // The air around the sphere.
  float halo = exp(-max(r - 1.0, 0.0) * 4.5);
  float hs = (0.2 + 0.5 * uAmp + 0.25 * uEnergy) * (1.0 - 0.75 * uDim);
  float ha = halo * hs * mix(0.5, 0.85, uDark);
  vec3 outCol = glowCol * ha;
  float outA = ha * mix(1.0, 0.5, uDark);
  // On a light page, a soft coloured shadow under it.
  vec2 sp = vec2(uv.x, uv.y + R * 1.2);
  float sh = exp(-(sp.x * sp.x) / (R * R * 0.45) - (sp.y * sp.y) / (R * R * 0.018));
  sh *= 0.2 * (1.0 - uDark) * (1.0 - 0.5 * uDim);
  outCol += uA * 0.55 * sh;
  outA += sh;

  vec3 col = outCol;
  float alpha = outA;

  if (r < 1.0) {
    float z = sqrt(1.0 - r * r);
    vec3 n = vec3(uv / Rd, z);

    vec3 p = n;
    p.xy = rot(uSwirl + uFocus * 2.0 * (1.0 - r)) * p.xy;
    p.xz = rot(uT * 0.12) * p.xz;
    p *= 1.0 + 0.5 * uFocus;

    float drive = clamp(uEnergy + 0.9 * uMid, 0.0, 1.4);
    float inner = smoothstep(1.02, 0.35, r);
    float v1 = veins(p * 2.1 + 3.0, mix(14.0, 8.0, min(drive, 1.0)));
    vec3 p2 = vec3(n.xy * 1.35, z * 0.6);
    p2.xy = rot(1.3 - uSwirl * 0.7) * p2.xy;
    p2.yz = rot(uT * 0.09 + 0.7) * p2.yz;
    float v2 = veins(p2 * 3.1 - 5.0, 12.0);
    float v3 = 0.0;
    if (uFine > 0.5) v3 = veins(p * 4.6 + 11.0, 18.0);
    float fil = (v1 * (0.35 + 0.9 * drive) + v2 * (0.2 + 0.5 * drive) + v3 * (0.12 + 1.4 * uHigh)) * inner;

    float c1 = fbm(p * 1.1 + vec3(uT * 0.1, 0.0, 4.0));
    float c2 = noise(p * 1.7 - uT * 0.15);
    vec3 field = mix(uA, uB, smoothstep(0.3, 0.7, c1));
    field = mix(field, uC, smoothstep(0.55, 0.9, c2));

    float core = exp(-r * r * (6.0 - 2.5 * uFocus)) * (0.28 + 0.6 * uAmp + 0.26 * uFocus + 0.18 * uEnergy);
    // Speaking: waves leave the core. Listening: ripples come in from the skin.
    float wave = pow(0.5 + 0.5 * sin(r * 13.0 - uWave), 6.0) * uSpeak * (0.15 + uAmp) * (1.0 - r * 0.6);
    float ripl = pow(0.5 + 0.5 * sin(r * 20.0 + uWave * 0.8 + wob * 6.0), 4.0) * uListen * uAmp * smoothstep(0.45, 1.0, r);

    vec3 pp = p * 6.5 + vec3(0.0, uT * 0.5, uT * 0.2);
    vec3 id = floor(pp);
    vec3 fr = fract(pp) - 0.5;
    float h = hash(id);
    float spark = smoothstep(0.16, 0.0, length(fr.xy + (vec2(h, fract(h * 7.3)) - 0.5) * 0.5));
    spark *= step(0.62, h) * (0.5 + 0.5 * sin(uClock * 3.0 + h * 40.0));
    spark *= inner * (0.25 + 1.6 * uHigh + 0.4 * uEnergy);

    float fres = pow(1.0 - z, 2.6);
    float spec = pow(max(dot(n, normalize(vec3(-0.45, 0.6, 0.66))), 0.0), 38.0);
    float spec2 = pow(max(dot(n, normalize(vec3(0.5, -0.6, 0.62))), 0.0), 14.0) * 0.25;

    // Night: dark glass, light from within.
    vec3 dk = mix(vec3(0.035, 0.025, 0.075), field * 0.22, 0.35 + 0.4 * z);
    dk += field * fil * 1.25 + white * pow(min(fil, 1.0), 3.0) * 0.45;
    dk += mix(field, white, 0.4) * core;
    dk += field * (wave * 0.9 + ripl * 0.7) + white * spark;
    dk += mix(uA, white, 0.35) * fres * (0.55 + 0.35 * uEnergy) + white * spec * 0.55 + field * spec2;

    // Day: a pearl, with the currents as pigment inside it.
    vec3 pearl = mix(vec3(1.0, 0.985, 0.995), mix(field, white, 0.72), 0.55);
    pearl = mix(pearl, mix(uA, white, 0.25), fres * 0.6);
    vec3 ink = mix(uA * 0.9, uB * 0.95, smoothstep(0.3, 0.7, c1));
    vec3 lt = mix(pearl, ink, clamp(fil * 0.95, 0.0, 0.88));
    lt = mix(lt, white, clamp(core * 0.9, 0.0, 1.0));
    lt = mix(lt, ink, clamp(wave * 0.7 + ripl * 0.5, 0.0, 0.6));
    lt += white * spark * 0.6;
    lt *= 1.0 - 0.16 * smoothstep(0.3, -1.0, n.y) * (1.0 - z * 0.5);
    lt += white * spec * 0.8;

    vec3 body = mix(lt, dk, uDark);
    float grey = dot(body, vec3(0.3, 0.59, 0.11));
    body = mix(body, vec3(grey), uDim * 0.6) * (1.0 - 0.3 * uDim * uDark);

    float aa = smoothstep(1.0, 1.0 - 2.5 / (Rd * min(uRes.x, uRes.y)), r);
    col = mix(outCol, body, aa);
    alpha = mix(outA, 1.0, aa);
  }

  float fade = smoothstep(0.5, mix(uR, 0.5, 0.35), d);
  gl_FragColor = vec4(col * fade, clamp(alpha, 0.0, 1.0) * fade);
}
`;
