"use client";

import { useEffect, useRef } from "react";

export type GenieRect = {
  left: number;
  top: number;
  width: number;
  height: number;
};

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const VERTEX_SHADER = `
attribute vec2 aPos;
attribute vec2 aUv;
varying vec2 vUv;
void main() {
  vUv = aUv;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision mediump float;
uniform sampler2D uTexture;
varying vec2 vUv;
void main() {
  gl_FragColor = texture2D(uTexture, vUv);
}
`;

const COLS = 20;
const ROWS = 56;

function buildGeometry() {
  const vertices = (COLS + 1) * (ROWS + 1);
  const uvs = new Float32Array(vertices * 2);
  const positions = new Float32Array(vertices * 2);
  let p = 0;
  for (let row = 0; row <= ROWS; row++) {
    const v = row / ROWS;
    for (let col = 0; col <= COLS; col++) {
      uvs[p] = col / COLS;
      uvs[p + 1] = v;
      p += 2;
    }
  }
  const indices = new Uint16Array(COLS * ROWS * 6);
  let n = 0;
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const a = row * (COLS + 1) + col;
      const b = a + 1;
      const c = a + (COLS + 1);
      const d = c + 1;
      indices[n++] = a;
      indices[n++] = b;
      indices[n++] = c;
      indices[n++] = b;
      indices[n++] = d;
      indices[n++] = c;
    }
  }
  return { uvs, positions, indices };
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/** Source image fraction visible when an image is drawn with object-fit: cover. */
function coverFraction(rect: GenieRect, imageWidth: number, imageHeight: number) {
  const imageAspect = imageWidth / imageHeight;
  const rectAspect = rect.width / rect.height;
  if (imageAspect > rectAspect) {
    return { x: rectAspect / imageAspect, y: 1 };
  }
  return { x: 1, y: imageAspect / rectAspect };
}

/**
 * macOS-style genie transition for a single image. The image is drawn as a
 * smooth WebGL mesh so the funnel curves without 2D canvas strip seams.
 * The source crop interpolates from object-fit: cover at the thumbnail to
 * the full lightbox image, so the hand-off at both ends is seamless.
 * Falls back to a short cut for reduced motion, missing images or no WebGL.
 */
export function GenieCanvas({
  src,
  from,
  to,
  duration = 620,
  fadeOut = false,
  onStart,
  onDone,
}: {
  src: string;
  from: GenieRect;
  to: GenieRect;
  duration?: number;
  fadeOut?: boolean;
  onStart?: () => void;
  onDone: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const doneRef = useRef(onDone);
  const startRef = useRef(onStart);
  const fromLeft = from.left;
  const fromTop = from.top;
  const fromWidth = from.width;
  const fromHeight = from.height;
  const toLeft = to.left;
  const toTop = to.top;
  const toWidth = to.width;
  const toHeight = to.height;

  useEffect(() => {
    doneRef.current = onDone;
    startRef.current = onStart;
  }, [onDone, onStart]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const finish = () => {
      startRef.current?.();
      const frame = requestAnimationFrame(() => doneRef.current());
      return () => cancelAnimationFrame(frame);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return finish();
    }

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
    });
    if (!gl) {
      const timer = window.setTimeout(() => doneRef.current(), duration);
      return () => window.clearTimeout(timer);
    }

    const vertexShader = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fragmentShader = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    const program = gl.createProgram();
    if (!vertexShader || !fragmentShader || !program) {
      const timer = window.setTimeout(() => doneRef.current(), duration);
      return () => window.clearTimeout(timer);
    }
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const timer = window.setTimeout(() => doneRef.current(), duration);
      return () => window.clearTimeout(timer);
    }

    const aPos = gl.getAttribLocation(program, "aPos");
    const aUv = gl.getAttribLocation(program, "aUv");
    const uTexture = gl.getUniformLocation(program, "uTexture");

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    canvas.style.width = `${vw}px`;
    canvas.style.height = `${vh}px`;
    canvas.style.opacity = "1";
    gl.viewport(0, 0, canvas.width, canvas.height);

    const { uvs, positions, indices } = buildGeometry();
    const uvBuffer = gl.createBuffer();
    const posBuffer = gl.createBuffer();
    const indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

    const A = { left: fromLeft, top: fromTop, width: fromWidth, height: fromHeight };
    const B = { left: toLeft, top: toTop, width: toWidth, height: toHeight };
    const direction =
      B.top + B.height / 2 >= A.top + A.height / 2 ? 1 : -1;
    const bend = 1.85;

    let raf = 0;
    let start = 0;
    let cancelled = false;
    let texture: WebGLTexture | null = null;

    const draw = (progress: number) => {
      const eased = easeInOutCubic(progress);
      const iw = imageWidth;
      const ih = imageHeight;
      const cropA = coverFraction(A, iw, ih);
      const cropB = coverFraction(B, iw, ih);
      const visibleX = mix(cropA.x, cropB.x, eased);
      const visibleY = mix(cropA.y, cropB.y, eased);
      const sx = ((1 - visibleX) * iw) / 2;
      const syTop = ((1 - visibleY) * ih) / 2;
      const sourceWidth = iw * visibleX;
      const sourceHeight = ih * visibleY;

      const mesh = positions;
      let p = 0;
      for (let row = 0; row <= ROWS; row++) {
        const v = row / ROWS;
        const lead = direction > 0 ? v : 1 - v;
        const shape = Math.pow(lead, 1.9) - 0.5;
        const rowProgress = clamp01(
          eased + eased * (1 - eased) * bend * shape,
        );
        const width = mix(A.width, B.width, rowProgress);
        const centerX = mix(
          A.left + A.width / 2,
          B.left + B.width / 2,
          rowProgress,
        );
        const rowTop = mix(
          A.top + v * A.height,
          B.top + v * B.height,
          rowProgress,
        );
        for (let col = 0; col <= COLS; col++) {
          const u = col / COLS;
          const x = centerX + (u - 0.5) * width;
          const edge = Math.pow(Math.abs(v - 0.5) * 2, 1.6);
          const arch =
            direction *
            A.height *
            0.085 *
            Math.sin(Math.PI * eased) *
            Math.sin(Math.PI * u) *
            edge;
          const y = rowTop + arch;
          mesh[p++] = (x / vw) * 2 - 1;
          mesh[p++] = 1 - (y / vh) * 2;
        }
      }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
      gl.enableVertexAttribArray(aUv);
      gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);

      // Draw the strips with the current crop region. The mesh spans the
      // whole screen, so bind a sub-rect of UV space by scaling the UV buffer
      // only when cover cropping is needed.
      if (visibleX < 0.999 || visibleY < 0.999) {
        const croppedUvs = new Float32Array(uvs.length);
        for (let i = 0; i < uvs.length; i += 2) {
          croppedUvs[i] = (sx + uvs[i] * sourceWidth) / iw;
          croppedUvs[i + 1] = (syTop + uvs[i + 1] * sourceHeight) / ih;
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, croppedUvs, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(aUv);
        gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);
      } else {
        gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(aUv);
        gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);
      }

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      if (uTexture) gl.uniform1i(uTexture, 0);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    };

    let imageWidth = 1;
    let imageHeight = 1;

    const tick = (now: number) => {
      if (cancelled) return;
      if (!start) {
        start = now;
        draw(0);
        startRef.current?.();
      }
      const progress = Math.min(1, (now - start) / duration);
      draw(progress);
      if (fadeOut && progress > 0.8) {
        canvas.style.opacity = String(clamp01((1 - progress) / 0.2));
      }
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = requestAnimationFrame(() => {
          if (!cancelled) doneRef.current();
        });
      }
    };

    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      if (cancelled) return;
      imageWidth = image.naturalWidth || 1;
      imageHeight = image.naturalHeight || 1;
      texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        image,
      );
      start = 0;
      raf = requestAnimationFrame(tick);
    };
    image.onerror = () => {
      if (!cancelled) doneRef.current();
    };
    image.src = src;

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      image.onload = null;
      image.onerror = null;
      if (texture) gl.deleteTexture(texture);
      gl.deleteBuffer(uvBuffer);
      gl.deleteBuffer(posBuffer);
      gl.deleteBuffer(indexBuffer);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      gl.deleteProgram(program);
    };
  }, [
    src,
    duration,
    fadeOut,
    fromLeft,
    fromTop,
    fromWidth,
    fromHeight,
    toLeft,
    toTop,
    toWidth,
    toHeight,
  ]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[110] drop-shadow-2xl"
    />
  );
}
