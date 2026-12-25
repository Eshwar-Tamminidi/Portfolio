// Each quad bounds one sphere. Recover the 3D surface normal analytically,
// then sample the lake along the reflected and refracted rays.
const vertex = `
attribute vec2 corner;
uniform vec3 sphere;
varying vec2 point;
void main() {
  point = corner;
  gl_Position = vec4(sphere.xy + corner * sphere.z, 0., 1.);
}`;
const fragment = `
precision highp float;
varying vec2 point;
uniform sampler2D lake;
uniform vec2 light;
uniform float rim;
vec3 environment(vec3 d){
  vec2 p=vec2(.54+.44*d.x,.59-.42*d.y);
  return texture2D(lake,p).rgb;
}
void main(){
  float r=length(point);
  if(r>1.) discard;
  vec3 n = vec3(point, sqrt(max(0.,1.-r*r)));
  vec3 view = normalize(vec3(light*.12,1.));
  vec3 ref = reflect(-view,n);
  vec3 through = refract(-view,n,.68);
  vec3 back = normalize(n + 2. * dot(-n,through) * through);
  vec3 outRay = refract(through,-back,1.47);
  vec3 ink = environment(outRay)*1.25 + vec3(.035,.105,.23);
  float edge = pow(1.-n.z,2.);
  vec3 color = mix(ink,environment(ref)*1.55, .24 + .71*edge);
  color += vec3(.22,.54,1.) * (edge + .21 * pow(r, 4.));
  float top=dot(n,normalize(vec3(-.48,.68,.48)+vec3(light*.14,0.)));
  float bottom=dot(n,normalize(vec3(.4,-.8,.33)));
  color += vec3(.6,.83,1.) * (pow(max(top,0.),45.)*.95 + pow(max(bottom,0.),22.)*.85);
  color += vec3(.9,.95,1.) * pow(max(dot(n,normalize(vec3(-.38,.58,.69)+vec3(light*.13,0.))),0.),450.);
  color += vec3(.43,.66,1.) * exp(-abs(r-.935)*55.) * (.65+.35*sin(5.*point.x));
  gl_FragColor=vec4(color, (.72+.28*r)*(1.-smoothstep(1.-rim,1.,r)));
}`;

function makeGlass(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    depth: false,
    premultipliedAlpha: false,
  });
  if (!gl) return;
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'corner');
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(corner);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const sphere = gl.getUniformLocation(program, 'sphere');
  const light = gl.getUniformLocation(program, 'light');
  const rim = gl.getUniformLocation(program, 'rim');
  const orbs = [
    [-0.65, 0.36, 0.087],
    [0.62, 0.59, 0.039],
    [0.74, -0.2, 0.117],
    [-0.53, -0.49, 0.055],
    [-0.51, 0.67, 0.019],
    [0.56, -0.54, 0.024],
  ];
  return {
    resize() {
      canvas.height = canvas.width = Math.min(
        1400,
        Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 1.75)),
      );
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(time: number, x: number, y: number, scroll: number) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(light, x, -y);
      orbs.forEach(([cx, cy, r], i) => {
        const phase = i * 2.1 + time * (0.45 + 0.03 * i);
        const z = Math.sin(phase) * 0.12 + r * 2;
        const scale = 2.6 / (2.8 - z);
        gl.uniform1f(rim, Math.min(0.35, 3 / (r * scale * canvas.width)));
        gl.uniform3f(
          sphere,
          (cx + 0.027 * Math.cos(phase) + x * z * 0.17) * scale,
          (cy + 0.04 * Math.sin(phase) - y * z * 0.17 + scroll * (r * 4 + 0.17)) * scale,
          r * scale,
        );
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      });
    },
    dispose() {
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

export function mountScene(root: HTMLElement, image: HTMLImageElement, still: boolean) {
  const canvas = root.querySelector<HTMLCanvasElement>('.glass-orbs')!;
  const glass = makeGlass(canvas, image);
  let frame = 0,
    last = 0,
    time = 0,
    x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    visible = true,
    heroHeight = root.offsetHeight;
  function paint(now: number) {
    frame = 0;
    if (!visible || document.hidden) return;
    const elapsed = Math.min(64, now - last);
    if (elapsed >= 16 || still) {
      last = now;
      if (!still) time += elapsed / 1000;
      const ease = 1 - Math.exp(-elapsed / 145);
      x += (tx - x) * ease;
      y += (ty - y) * ease;
      const scroll = still ? 0 : Math.min(1, scrollY / heroHeight);
      if (x || y) {
        root.style.setProperty('--px', x.toFixed(3));
        root.style.setProperty('--py', y.toFixed(3));
      }
      root.style.setProperty('--travel', scroll.toFixed(4));
      glass?.draw(time, x, y, scroll);
    }
    if (!still) frame = requestAnimationFrame(paint);
  }
  function start() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function move(event: PointerEvent) {
    if (event.pointerType === 'touch' || still) return;
    tx = (2 * event.clientX) / innerWidth - 1;
    ty = (2 * event.clientY) / innerHeight - 1;
  }
  function reset() {
    tx = ty = 0;
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    start();
  });
  const resize = new ResizeObserver((entries) => {
    heroHeight = root.offsetHeight;
    if (entries.some((entry) => entry.target === canvas)) glass?.resize();
    last = -100;
    start();
  });
  observer.observe(root);
  resize.observe(canvas);
  resize.observe(root);
  if (glass) canvas.classList.add('ready');
  root.addEventListener('pointermove', move);
  root.addEventListener('pointerleave', reset);
  document.addEventListener('visibilitychange', start);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    resize.disconnect();
    root.removeEventListener('pointermove', move);
    root.removeEventListener('pointerleave', reset);
    document.removeEventListener('visibilitychange', start);
    root.style.removeProperty('--px');
    root.style.removeProperty('--py');
    glass?.dispose();
    canvas.classList.remove('ready');
  };
}
