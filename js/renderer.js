'use strict';
/* Renderer WebGL mini: semua objek adalah balok, digabung dalam satu buffer. */
const R = (() => {
  const canvas = document.getElementById('gl');
  const gl = canvas.getContext('webgl', { antialias: true });
  if (!gl) { document.body.innerHTML = '<p style="padding:20px">Browser tidak mendukung WebGL.</p>'; throw new Error('no webgl'); }
  const VS = `attribute vec3 p;attribute vec4 c;uniform mat4 m;uniform vec3 eye;uniform float fogD,flash;
  varying vec3 col;varying float f;
  void main(){gl_Position=m*vec4(p,1.);float d=length(p-eye);
  float lamp=flash*max(0.,1.-d/14.);
  col=c.rgb*(1.+lamp*(1.-c.a))+vec3(c.a*.6)*c.rgb;
  f=clamp(exp(-d*fogD)+c.a*.7,0.,1.);}`;
  const FS = `precision mediump float;uniform vec3 fog;varying vec3 col;varying float f;
  void main(){gl_FragColor=vec4(mix(fog,col,f),1.);}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog); gl.useProgram(prog);
  const loc = n => gl.getUniformLocation(prog, n);
  const U = { m: loc('m'), eye: loc('eye'), fog: loc('fog'), fogD: loc('fogD'), flash: loc('flash') };
  const aP = gl.getAttribLocation(prog, 'p'), aC = gl.getAttribLocation(prog, 'c');
  gl.enableVertexAttribArray(aP); gl.enableVertexAttribArray(aC);
  gl.enable(gl.DEPTH_TEST);

  const MAX = 36 * 6000, STRIDE = 7;
  const data = new Float32Array(MAX * STRIDE);
  let n = 0;
  const buf = gl.createBuffer();
  // 6 sisi: indeks sudut + tingkat terang
  const FACES = [[[1,3,7,5],.8],[[4,6,2,0],.6],[[2,6,7,3],1],[[0,1,5,4],.4],[[5,7,6,4],.72],[[0,2,3,1],.66]];
  const corner = new Float32Array(24);

  // balok: pusat (x,y,z), ukuran (w,h,d), rotasi yaw di sekitar titik (ox,oz), pitch di sekitar pusat
  function box(x, y, z, w, h, d, c, yaw = 0, glow = 0, pitch = 0) {
    if (n + 36 > MAX) return;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    for (let i = 0; i < 8; i++) {
      const lx = (i & 1 ? w : -w) / 2; let ly = (i & 2 ? h : -h) / 2, lz = (i & 4 ? d : -d) / 2;
      if (pitch) { const t = ly * cp - lz * sp; lz = ly * sp + lz * cp; ly = t; }
      corner[i*3] = x + lx * cy + lz * sy; corner[i*3+1] = y + ly; corner[i*3+2] = z - lx * sy + lz * cy;
    }
    for (const [q, s] of FACES) for (const k of [0,1,2,0,2,3]) {
      const v = q[k] * 3, o = n++ * STRIDE;
      data[o] = corner[v]; data[o+1] = corner[v+1]; data[o+2] = corner[v+2];
      const l = glow ? 1 : s;
      data[o+3] = c[0]*l; data[o+4] = c[1]*l; data[o+5] = c[2]*l; data[o+6] = glow;
    }
  }

  // kamera
  function matrix(cam, aspect) {
    const f = 1 / Math.tan(cam.fov / 2), near = .08, far = 200;
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const rx = cy, ry = 0, rz = -sy;                       // kanan
    const ux = sy * sp, uy = cp, uz = cy * sp;             // atas
    const bx = sy * cp, by = -sp, bz = cy * cp;            // belakang
    const dot = (a,b,c) => -(a*cam.x + b*cam.y + c*cam.z);
    const tx = dot(rx,ry,rz), ty = dot(ux,uy,uz), tz = dot(bx,by,bz);
    const A = (far+near)/(near-far), B = 2*far*near/(near-far), fx = f/aspect;
    return new Float32Array([
      fx*rx, f*ux, A*bx, -bx,
      fx*ry, f*uy, A*by, -by,
      fx*rz, f*uz, A*bz, -bz,
      fx*tx, f*ty, A*tz+B, -tz]);
  }

  function begin() { n = 0; }
  function draw(cam, env) {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = canvas.clientWidth * dpr | 0, h = canvas.clientHeight * dpr | 0;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.clearColor(env.fog[0], env.fog[1], env.fog[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(U.m, false, matrix(cam, w / h));
    gl.uniform3f(U.eye, cam.x, cam.y, cam.z);
    gl.uniform3fv(U.fog, env.fog); gl.uniform1f(U.fogD, env.dens); gl.uniform1f(U.flash, env.flash);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, n * STRIDE), gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, STRIDE*4, 0);
    gl.vertexAttribPointer(aC, 4, gl.FLOAT, false, STRIDE*4, 12);
    gl.drawArrays(gl.TRIANGLES, 0, n);
  }
  return { canvas, box, begin, draw };
})();
