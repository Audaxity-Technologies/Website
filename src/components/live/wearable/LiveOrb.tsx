import { useEffect, useRef, useState, type RefObject } from "react";
import { ORB_FRAGMENT, ORB_VERTEX } from "./orbShader";
import type { Levels } from "./orbLevels";

/**
 * The orb from Audaxity Live, drawn by the app's own shader.
 *
 * Nothing is a recorded animation: each frame is worked out from the talk's
 * state (`mode`) and from how loud the voices are (`levels`), exactly as the
 * app does it. The easing numbers below are the app's.
 */

export type OrbMode =
  "idle" | "connecting" | "listening" | "thinking" | "speaking" | "off";

/** Where each state settles: energy, focus (swirl), speak, listen, dim. */
const TARGETS: Record<OrbMode, [number, number, number, number, number]> = {
  idle: [0.22, 0, 0, 0, 0],
  connecting: [0.5, 0.55, 0, 0, 0],
  listening: [0.55, 0, 0, 1, 0],
  thinking: [0.7, 1, 0, 0, 0],
  speaking: [0.7, 0, 1, 0, 0],
  off: [0.06, 0, 0, 0, 1],
};

const UNIFORMS = [
  "uRes",
  "uT",
  "uClock",
  "uSwirl",
  "uWave",
  "uR",
  "uEnergy",
  "uFocus",
  "uSpeak",
  "uListen",
  "uDim",
  "uDark",
  "uStill",
  "uAmp",
  "uLow",
  "uMid",
  "uHigh",
  "uOct",
  "uFine",
  "uA",
  "uB",
  "uC",
] as const;

/** Detail steps the shader drops through when frames run slow. */
const QUALITY: [number, number][] = [
  [4, 1],
  [3, 1],
  [3, 0],
  [2, 0],
];

// The app's dark-scheme accent, pink and sky.
const TINT_A = [0.706, 0.635, 1];
const TINT_B = [1, 0.722, 0.824];
const TINT_C = [0.663, 0.847, 1];

export function LiveOrb({
  mode,
  levels,
  paused,
  still,
}: {
  mode: OrbMode;
  levels: RefObject<Levels>;
  /** Stop drawing: the orb is off screen. */
  paused: boolean;
  /** Reduced motion: the orb barely moves. */
  still: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const live = useRef({ mode, paused, still });
  const wake = useRef<(() => void) | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    live.current = { mode, paused, still };
    if (!paused) wake.current?.();
  }, [mode, paused, still]);

  useEffect(() => {
    const el = canvas.current;

    if (!el) return;

    const gl = el.getContext("webgl", { antialias: false, alpha: true });

    if (!gl) {
      setFailed(true);
      return;
    }

    const compile = (kind: number, source: string) => {
      const shader = gl.createShader(kind);

      if (!shader) return null;

      gl.shaderSource(shader, source);
      gl.compileShader(shader);

      return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
    };

    const vs = compile(gl.VERTEX_SHADER, ORB_VERTEX);
    const fs = compile(gl.FRAGMENT_SHADER, ORB_FRAGMENT);
    const program = gl.createProgram();

    if (!vs || !fs || !program) {
      setFailed(true);
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFailed(true);
      return;
    }

    gl.useProgram(program);

    const quad = gl.createBuffer();

    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const aPos = gl.getAttribLocation(program, "aPos");

    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);

    const u = {} as Record<
      (typeof UNIFORMS)[number],
      WebGLUniformLocation | null
    >;

    for (const name of UNIFORMS) u[name] = gl.getUniformLocation(program, name);

    gl.uniform3f(u.uA, TINT_A[0]!, TINT_A[1]!, TINT_A[2]!);
    gl.uniform3f(u.uB, TINT_B[0]!, TINT_B[1]!, TINT_B[2]!);
    gl.uniform3f(u.uC, TINT_C[0]!, TINT_C[1]!, TINT_C[2]!);
    gl.uniform1f(u.uDark, 1);

    // Eased state, and phases that only ever move forward.
    const s = {
      energy: 0,
      focus: 0,
      speak: 0,
      listen: 0,
      dim: 1,
      amp: 0,
      low: 0,
      mid: 0,
      high: 0,
    };
    const phase = { t: Math.random() * 40, clock: 0, swirl: 0, wave: 0 };
    let quality = 0;
    let slow = 0;
    let frames = 0;
    let last = 0;
    let frame = 0;
    let running = false;
    let dead = false;

    const ease = (
      from: number,
      to: number,
      dt: number,
      up: number,
      down: number,
    ) => from + (to - from) * (1 - Math.exp(-dt * (to > from ? up : down)));

    const fit = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      const side = Math.round(el.clientWidth * ratio);

      if (side > 0 && el.width !== side) {
        el.width = side;
        el.height = side;
      }
    };

    const draw = (now: number) => {
      if (dead) return;

      if (live.current.paused) {
        running = false;
        return;
      }

      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;

      last = now;
      fit();

      const [energy, focus, speak, listen, dim] = TARGETS[live.current.mode];

      s.energy = ease(s.energy, energy, dt, 3, 2);
      s.focus = ease(s.focus, focus, dt, 2.2, 2.2);
      s.speak = ease(s.speak, speak, dt, 5, 4);
      s.listen = ease(s.listen, listen, dt, 5, 4);
      s.dim = ease(s.dim, dim, dt, 2, 2.5);

      // Whoever is making sound drives the orb; cutting in hands it over.
      const lv = levels.current;
      const src = lv.voice[0] > lv.mic[0] ? lv.voice : lv.mic;
      const hear =
        live.current.mode === "off" || live.current.mode === "idle" ? 0 : 1;

      s.amp = ease(s.amp, src[0] * hear, dt, 22, 5);
      s.low = ease(s.low, src[1] * hear, dt, 16, 4);
      s.mid = ease(s.mid, src[2] * hear, dt, 18, 5);
      s.high = ease(s.high, src[3] * hear, dt, 26, 8);

      const calm = live.current.still ? 0.15 : 1;

      phase.clock += dt * calm;
      phase.t += dt * calm * (0.35 + s.energy * 0.7 + s.mid * 1.1);
      phase.swirl += dt * calm * s.focus * 0.9;
      phase.wave += dt * calm * (4 + s.amp * 5);

      gl.viewport(0, 0, el.width, el.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.uRes, el.width, el.height);
      gl.uniform1f(u.uT, phase.t);
      gl.uniform1f(u.uClock, phase.clock);
      gl.uniform1f(u.uSwirl, phase.swirl);
      gl.uniform1f(u.uWave, phase.wave);
      gl.uniform1f(u.uR, 0.3);
      gl.uniform1f(u.uEnergy, s.energy);
      gl.uniform1f(u.uFocus, s.focus);
      gl.uniform1f(u.uSpeak, s.speak);
      gl.uniform1f(u.uListen, s.listen);
      gl.uniform1f(u.uDim, s.dim);
      gl.uniform1f(u.uStill, live.current.still ? 1 : 0);
      gl.uniform1f(u.uAmp, s.amp);
      gl.uniform1f(u.uLow, s.low);
      gl.uniform1f(u.uMid, s.mid);
      gl.uniform1f(u.uHigh, s.high);
      gl.uniform1f(u.uOct, QUALITY[quality]![0]);
      gl.uniform1f(u.uFine, QUALITY[quality]![1]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // Slow frames for a second: draw less detail from now on.
      frames += 1;

      if (frames > 30) {
        slow = dt > 0.026 ? slow + 1 : Math.max(0, slow - 1);

        if (slow > 45 && quality < QUALITY.length - 1) {
          quality += 1;
          slow = 0;
        }
      }

      frame = requestAnimationFrame(draw);
    };

    const start = () => {
      if (running || dead) return;

      running = true;
      last = 0;
      frame = requestAnimationFrame(draw);
    };

    wake.current = start;
    start();

    return () => {
      dead = true;
      cancelAnimationFrame(frame);
      wake.current = null;
      gl.deleteBuffer(quad);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [levels]);

  if (failed) return <div className="orb-fallback" data-mode={mode} />;

  return <canvas ref={canvas} className="orb-canvas" aria-hidden />;
}
