import { camera, clamp, smooth } from './route';
import { landFragment, landVertex, skyFragment, skyVertex } from './shaders';
import type { Terrain } from './terrain.worker';

// The atmosphere shifts as the camera passes from open water through the
// northern lights to the first light on the peaks, then out to the coast.
const colors = [
  [0, 0x010617, 0x407edf, 0x8bc6ff],
  [1, 0x020920, 0x4c9fea, 0x97ddff],
  [2, 0x030c29, 0x3897af, 0x92ffe2],
  [3, 0x150d42, 0x8883e7, 0xc6bdff],
  [4, 0x241546, 0xc58eb9, 0xffc091],
  [5, 0x132858, 0x699aca, 0xffc9a0],
  [6, 0x141848, 0x9477ac, 0xffbb8a],
  [7, 0x211745, 0xe08876, 0xffbf6b],
];
function palette(t: number, index: number) {
  const i = Math.min(colors.length - 2, Math.floor(t));
  const a = colors[i][index],
    b = colors[i + 1][index];
  const q = smooth(0, 1, t - i);
  return [16, 8, 0].map(
    (shift) => (((a >> shift) & 255) * (1 - q) + ((b >> shift) & 255) * q) / 255,
  );
}

export function createRenderer(
  gl: WebGL2RenderingContext,
  terrain: Terrain,
  photo: HTMLImageElement,
) {
  const cleanups: (() => void)[] = [];
  function compile(vertex: string, fragment: string) {
    const program = gl.createProgram()!;
    cleanups.push(() => gl.deleteProgram(program));
    for (const [kind, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(kind)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(shader) ?? 'Shader compilation failed');
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program) ?? 'Program link failed');
    const uniforms: Record<string, WebGLUniformLocation> = {};
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i++) {
      const name = gl.getActiveUniform(program, i)!.name;
      uniforms[name] = gl.getUniformLocation(program, name)!;
    }
    return { program, uniforms };
  }
  const sky = compile(skyVertex, skyFragment),
    land = compile(landVertex, landFragment);
  function mesh(points: Float32Array, indices?: Uint32Array) {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    cleanups.push(() => gl.deleteVertexArray(vao));
    const pos = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, pos);
    gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    cleanups.push(() => gl.deleteBuffer(pos));
    if (indices) {
      const index = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
      cleanups.push(() => gl.deleteBuffer(index));
    }
    gl.bindVertexArray(null);
    return vao;
  }
  const terrainMesh = mesh(terrain.vertices, terrain.triangles);
  const forestMesh = mesh(terrain.pines, terrain.treeIndices);
  function texture(unit: number, wrap: number) {
    const tex = gl.createTexture();
    cleanups.push(() => gl.deleteTexture(tex));
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return tex;
  }
  texture(0, gl.REPEAT);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, terrain.noise);
  texture(1, gl.MIRRORED_REPEAT);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
  const reflected = texture(2, gl.CLAMP_TO_EDGE);
  const buffer = gl.createFramebuffer(),
    depth = gl.createRenderbuffer();
  cleanups.push(() => {
    gl.deleteFramebuffer(buffer);
    gl.deleteRenderbuffer(depth);
  });
  let w = 0,
    h = 0,
    rw = 0,
    rh = 0;
  function resize() {
    const width = gl.canvas.width,
      height = gl.canvas.height;
    if (w === width && h === height) return;
    w = width;
    h = height;
    rw = Math.ceil(w * 0.42);
    rh = Math.ceil(h * 0.42);
    gl.bindTexture(gl.TEXTURE_2D, reflected);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, rw, rh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, reflected, 0);
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, rw, rh);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  // Batch adjacent visible patches into a single draw call per mesh.
  const patches = terrain.patches;
  const visible: Terrain['patches'] = [];
  function drawPatches(forest: boolean, fast: boolean) {
    gl.uniform1i(land.uniforms.pine, forest ? 1 : 0);
    gl.bindVertexArray(forest ? forestMesh : terrainMesh);
    let start = 0,
      end = 0;
    function flush() {
      if (end === start) return;
      if (forest && fast)
        gl.drawElements(gl.TRIANGLES, (end - start) / 5, gl.UNSIGNED_INT, (start / 5) * 4);
      else if (forest) gl.drawArrays(gl.TRIANGLES, start, end - start);
      else gl.drawElements(gl.TRIANGLES, end - start, gl.UNSIGNED_INT, start * 4);
    }
    for (const patch of visible) {
      const first = forest ? patch.firstPine : fast ? patch.coarseFirst : patch.first;
      const last = forest ? patch.endPine : fast ? patch.coarseEnd : patch.end;
      if (first === last) continue;
      if (first !== end) {
        flush();
        start = first;
      }
      end = last;
    }
    flush();
  }
  function draw(t: number, fast: boolean) {
    resize();
    const { x, y, z, pitch, yaw, bank } = camera(t);
    const cy = Math.cos(yaw),
      sy = Math.sin(yaw),
      cp = Math.cos(pitch),
      sp = Math.sin(pitch),
      cb = Math.cos(bank),
      sb = Math.sin(bank);
    const pose = [
      cy * cb + sy * sp * sb,
      cp * sb,
      -sy * cb + cy * sp * sb,
      -cy * sb + sy * sp * cb,
      cp * cb,
      sy * sb + cy * sp * cb,
      sy * cp,
      -sp,
      cy * cp,
    ];
    const lens = 0.57 + 0.2 * clamp(1 - w / h);
    const azimuth = 0.41 - 0.53 * smooth(1.4, 4.8, t) + 0.4 * smooth(5.3, 7, t);
    const elevation = 0.27 - 0.23 * smooth(1.5, 4.3, t) + 0.067 * smooth(4.4, 6.7, t);
    const horizon = palette(t, 2),
      light = palette(t, 3);
    function uniforms(shader: typeof land, mirror: number) {
      const u = shader.uniforms;
      gl.useProgram(shader.program);
      gl.uniformMatrix3fv(u.pose, false, pose);
      gl.uniform3f(u.cameraPos, x, y, z);
      gl.uniform2f(u.lens, (lens * w) / h, lens);
      gl.uniform1f(u.mirror, mirror);
      gl.uniform1f(u.travel, t);
      gl.uniform3fv(u.horizon, horizon);
      gl.uniform3fv(u.lightColor, light);
      gl.uniform3f(
        u.sun,
        Math.sin(azimuth) * Math.cos(elevation),
        Math.sin(elevation),
        Math.cos(azimuth) * Math.cos(elevation),
      );
      gl.uniform1i(u.grain, 0);
    }
    // Side planes of the camera frustum in world coordinates. Test the
    // extreme corner of each patch against each plane, including in the mirror.
    function plane(axis: number, sign: number, extent: number) {
      return [0, 1, 2].map((i) => pose[6 + i] * extent + sign * pose[axis + i]);
    }
    const horizontal = (lens * w) / h;
    const planes = [
      plane(0, 1, horizontal),
      plane(0, -1, horizontal),
      plane(3, 1, lens),
      plane(3, -1, lens),
    ];
    const zenith = palette(t, 1);
    gl.enable(gl.DEPTH_TEST);
    // The reflected pass uses the same projection so waves can sample it
    // directly at screen coordinates, even while the camera is banking.
    for (const mirror of [-1, 1]) {
      const reflect = mirror === -1;
      gl.bindFramebuffer(gl.FRAMEBUFFER, reflect ? buffer : null);
      gl.bindTexture(gl.TEXTURE_2D, reflect ? null : reflected);
      gl.viewport(0, 0, reflect ? rw : w, reflect ? rh : h);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      visible.length = 0;
      cull: for (const patch of patches) {
        if (patch.far < z - 30 || patch.near > z + 134) continue;
        for (const [a, b, c] of planes) {
          const px = a > 0 ? patch.right : patch.left;
          const py = b * mirror > 0 ? patch.top * mirror : 0;
          const pz = c > 0 ? patch.far : patch.near;
          if (a * (px - x) + b * (py - y) + c * (pz - z) < -0.001) continue cull;
        }
        visible.push(patch);
      }
      gl.depthFunc(gl.LESS);
      uniforms(land, mirror);
      drawPatches(false, fast);
      drawPatches(true, fast);
      // The sky triangle sits at the far plane. Drawing it last lets depth
      // testing reject the expensive sky/water shader behind the mountains.
      gl.depthFunc(gl.LEQUAL);
      gl.bindVertexArray(null);
      uniforms(sky, mirror);
      const u = sky.uniforms;
      gl.uniform3fv(u.zenith, zenith);

      gl.uniform1f(u.clock, z * 0.3);
      gl.uniform1i(u.skyline, 1);
      gl.uniform1i(u.reflection, 2);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }
  return { draw, dispose: () => cleanups.forEach((cleanup) => cleanup()) };
}
