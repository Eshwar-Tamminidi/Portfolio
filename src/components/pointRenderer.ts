import { portrait } from './animationConfig';

export const stride = 5; // CSS x, y, radius, shade, opacity
const shades = 48;
const alphaLevels = 12;

// One dynamic buffer and one draw call, including during full-screen flight.
const vertex = `
attribute vec3 point;
attribute vec2 ink;
uniform vec3 view;
uniform vec3 shadow, mid, high;
varying mediump vec4 color;
void main() {
  gl_Position = vec4(point.xy / view.xy * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
  gl_PointSize = max(1., point.z * 2. * view.z);
  float t = ink.x;
  vec3 rgb = mix(mix(shadow, mid, min(1., t * 2.)), high, max(0., t * 2. - 1.));
  color = vec4(rgb / 255., ink.y * min(1., point.z * 2. * view.z));
}`;
const fragment = `
precision mediump float;
varying mediump vec4 color;
void main() {
  float cover = 1. - smoothstep(.32, .5, length(gl_PointCoord - .5));
  gl_FragColor = vec4(color.rgb, color.a * cover);
}`;

function webgl(gl: WebGLRenderingContext) {
  const program = gl.createProgram()!;
  for (const [kind, code] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  const point = 0,
    ink = 1;
  gl.bindAttribLocation(program, point, 'point');
  gl.bindAttribLocation(program, ink, 'ink');
  gl.linkProgram(program);
  // Leave the driver free to compile during the clock sweep. Checking link
  // status or asking for locations immediately would synchronize with the GPU.
  gl.flush();
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.enableVertexAttribArray(point);
  gl.enableVertexAttribArray(ink);
  gl.vertexAttribPointer(point, 3, gl.FLOAT, false, stride * 4, 0);
  gl.vertexAttribPointer(ink, 2, gl.FLOAT, false, stride * 4, 12);
  let view: WebGLUniformLocation | null = null;
  const stops: (WebGLUniformLocation | null)[] = [];
  return {
    resize(width: number, height: number, dpr: number, light: boolean) {
      if (!view) {
        if (!gl.getProgramParameter(program, gl.LINK_STATUS))
          throw new Error('Point shader unavailable');
        gl.useProgram(program);
        view = gl.getUniformLocation(program, 'view');
        for (const name of ['shadow', 'mid', 'high'])
          stops.push(gl.getUniformLocation(program, name));
      }
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform3f(view, width, height, dpr);
      const colors = light ? portrait.light : portrait.dark;
      for (let i = 0; i < stops.length; i++) gl.uniform3fv(stops[i], colors[i]);
    },
    draw(data: Float32Array, count: number) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STREAM_DRAW);
      gl.drawArrays(gl.POINTS, 0, count);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.useProgram(null);
    },
  };
}

// Bucket linked lists avoid sorting or allocating paths for each particle.
export function canvas2d(ctx: CanvasRenderingContext2D) {
  const colors: string[] = [];
  const heads = new Int32Array(shades * alphaLevels);
  let links = new Int32Array(0);
  let viewWidth = 0,
    viewHeight = 0;
  return {
    resize(width: number, height: number, dpr: number, light: boolean) {
      viewWidth = width;
      viewHeight = height;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const palette = light ? portrait.light : portrait.dark;
      for (let i = 0; i < shades; i++) {
        const t = (i / (shades - 1)) * 2;
        const k = t < 1 ? 0 : 1;
        const rgb = palette[k].map(
          (channel, j) => channel + (palette[k + 1][j] - channel) * (t - k),
        );
        colors[i] = 'rgb(' + rgb.join(',') + ')';
      }
    },
    draw(data: Float32Array, count: number) {
      if (links.length < count) links = new Int32Array(data.length / stride);
      heads.fill(-1);
      for (let i = 0; i < count; i++) {
        const offset = stride * i;
        const alpha = Math.round(data[offset + 4] * alphaLevels);
        if (!alpha) continue;
        const index = Math.round(data[offset + 3] * (shades - 1)) + (alpha - 1) * shades;
        links[i] = heads[index];
        heads[index] = i;
      }
      ctx.clearRect(0, 0, viewWidth, viewHeight);
      for (let j = 0; j < heads.length; j++) {
        if (heads[j] < 0) continue;
        ctx.beginPath();
        for (let i = heads[j]; i >= 0; i = links[i]) {
          const k = i * stride;
          const radius = data[k + 2] * 0.86;
          ctx.moveTo(data[k] + radius, data[k + 1]);
          ctx.arc(data[k], data[k + 1], radius, 0, 2 * Math.PI);
        }
        ctx.fillStyle = colors[j % shades];
        ctx.globalAlpha = (1 + Math.floor(j / shades)) / alphaLevels;
        ctx.fill();
      }
    },
    dispose() {
      ctx.clearRect(0, 0, viewWidth, viewHeight);
    },
  };
}

export function pointRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', {
    antialias: false,
    depth: false,
    powerPreference: 'low-power',
  });
  if (gl) return webgl(gl);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  return canvas2d(ctx);
}
