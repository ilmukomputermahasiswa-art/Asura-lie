'use strict';
/* Renderer WebGL bergaya PS1: resolusi rendah, vertex bergetar, tekstur "miring", dithering, senter. */
const R = (() => {
  const canvas = document.getElementById('gl');
  const gl = canvas.getContext('webgl', { antialias: false });
  if (!gl) { document.body.innerHTML = '<p style="padding:20px">Browser tidak mendukung WebGL.</p>'; throw new Error('no webgl'); }
  const VS = `attribute vec3 p;attribute vec2 uv;attribute vec4 c;
  uniform mat4 m;uniform vec3 eye,fwd,amb;uniform vec2 snap;uniform float fogD,flash;
  uniform vec4 lp[8];uniform vec3 lc[8];
  varying vec2 vUv,vAff;varying float vW,vF;varying vec3 vCol;
  void main(){
    vec4 q=m*vec4(p,1.);
    if(q.w>.3) q.xy=floor(q.xy/q.w*snap+.5)/snap*q.w;
    gl_Position=q;vUv=uv;vW=q.w;vAff=uv*q.w;
    if(c.a>1.5){vCol=c.rgb;vF=1.;return;}
    vec3 v=p-eye;float d=length(v);
    float cone=smoothstep(.72,.96,dot(v/max(d,.001),fwd));
    vec3 light=amb+vec3(1.,.93,.76)*flash*(cone*max(0.,1.-d/26.)+.35*max(0.,1.-d/6.));
    for(int i=0;i<8;i++){float k=max(0.,1.-length(p-lp[i].xyz)/lp[i].w);light+=lc[i]*k*k;}
    vCol=c.rgb*mix(light,vec3(1.4),clamp(c.a,0.,1.));
    vF=clamp(exp(-d*fogD)+c.a*.55,0.,1.);
  }`;
  const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  uniform sampler2D tex;uniform vec3 fog;
  varying vec2 vUv,vAff;varying float vW,vF;varying vec3 vCol;
  float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}
  void main(){
    vec4 t=texture2D(tex,mix(vUv,vAff/vW,.5));
    if(t.a<.5) discard;
    vec3 col=mix(fog,t.rgb*vCol,vF);
    float d=b2(.5*gl_FragCoord.xy)*.25+b2(gl_FragCoord.xy);
    gl_FragColor=vec4(floor(col*31.+d)/31.,1.);
  }`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const loc = n => gl.getUniformLocation(prog, n);
  const U = {}; for (const k of ['m','eye','fwd','amb','snap','fogD','flash','fog','lp','lc']) U[k] = loc(k === 'lp' || k === 'lc' ? k + '[0]' : k);
  const A = ['p','uv','c'].map(n => gl.getAttribLocation(prog, n)); A.forEach(a => gl.enableVertexAttribArray(a));
  gl.enable(gl.DEPTH_TEST);

  const STRIDE = 9;
  const dyn = { d: new Float32Array(STRIDE * 160000), n: 0, buf: gl.createBuffer() };
  const stat = { d: new Float32Array(STRIDE * 120000), n: 0, buf: gl.createBuffer() };
  let out = dyn, split = -1, height = 300;

  // ---------- tumpukan matriks 3x4 ----------
  const m = new Float64Array(12), stack = Array.from({ length: 24 }, () => new Float64Array(12)); let depth = 0;
  const reset = () => { m.fill(0); m[0] = m[5] = m[10] = 1; depth = 0; };
  const push = () => stack[depth++].set(m);
  const pop = () => m.set(stack[--depth]);
  function translate(x, y, z) { for (let r = 0; r < 12; r += 4) m[r+3] += m[r]*x + m[r+1]*y + m[r+2]*z; }
  function mix(i, j, c, s) { for (let r = 0; r < 12; r += 4) { const a = m[r+i], b = m[r+j]; m[r+i] = a*c + b*s; m[r+j] = b*c - a*s; } }
  const rotX = a => a && mix(1, 2, Math.cos(a), Math.sin(a));
  const rotY = a => a && mix(2, 0, Math.cos(a), Math.sin(a));
  const rotZ = a => a && mix(0, 1, Math.cos(a), Math.sin(a));
  function scale(x, y = x, z = x) { for (let r = 0; r < 12; r += 4) { m[r] *= x; m[r+1] *= y; m[r+2] *= z; } }
  reset();

  const tf = (x, y, z, o, k) => { o[k] = m[0]*x + m[1]*y + m[2]*z + m[3]; o[k+1] = m[4]*x + m[5]*y + m[6]*z + m[7]; o[k+2] = m[8]*x + m[9]*y + m[10]*z + m[11]; };

  function vert(x, y, z, u, v, r, g, b, a) {
    const d = out.d, o = out.n++ * STRIDE;
    d[o] = x; d[o+1] = y; d[o+2] = z; d[o+3] = u; d[o+4] = v; d[o+5] = r; d[o+6] = g; d[o+7] = b; d[o+8] = a;
  }
  const E = .6 / 512;
  // segi empat: q = 12 angka (kiri-bawah, kanan-bawah, kanan-atas, kiri-atas)
  function quad(q, tex, col, glow, rep) {
    const ax = q[3]-q[0], ay = q[4]-q[1], az = q[5]-q[2], bx = q[9]-q[0], by = q[10]-q[1], bz = q[11]-q[2];
    let shade = 1;
    if (!glow) {
      let nx = ay*bz - az*by, ny = az*bx - ax*bz, nz = ax*by - ay*bx; const l = Math.hypot(nx, ny, nz) || 1;
      shade = .72 + .3*Math.max(0, (nx*.45 + ny*.75 + nz*.3)/l) - .12*Math.max(0, -ny/l);
    }
    const r = col[0]*shade, g = col[1]*shade, b = col[2]*shade;
    const u0 = (tex % 8)/8 + E, u1 = (tex % 8 + 1)/8 - E, v0 = (tex/8 | 0)/8 + E, v1 = ((tex/8 | 0) + 1)/8 - E;
    const nu = rep ? Math.max(1, Math.round(Math.hypot(ax, ay, az)/rep)) : 1, nv = rep ? Math.max(1, Math.round(Math.hypot(bx, by, bz)/rep)) : 1;
    if (out.n + nu*nv*6 >= out.d.length / STRIDE) return;
    const P = (s, t, u, v) => {
      const k = j => (q[j]*(1-s) + q[3+j]*s)*(1-t) + (q[9+j]*(1-s) + q[6+j]*s)*t;
      vert(k(0), k(1), k(2), u, v, r, g, b, glow);
    };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const s0 = i/nu, s1 = (i+1)/nu, t0 = j/nv, t1 = (j+1)/nv;
      P(s0,t0,u0,v1); P(s1,t0,u1,v1); P(s1,t1,u1,v0); P(s0,t0,u0,v1); P(s1,t1,u1,v0); P(s0,t1,u0,v0);
    }
  }

  const corner = new Float64Array(24), q = new Float64Array(12);
  const FACES = [[4,5,7,6],[1,0,2,3],[5,1,3,7],[0,4,6,2],[6,7,3,2],[0,1,5,4]];   // depan, belakang, kanan, kiri, atas, bawah
  // balok; o = { front: tekstur sisi depan, tx/tz: penyempitan sisi atas, rep: ulang tekstur }
  function box(x, y, z, w, h, d, col, tex = 0, glow = 0, o) {
    const tx = o && o.tx || 1, tz = o && o.tz || 1;
    for (let i = 0; i < 8; i++) {
      const top = i & 2;
      tf(x + (i & 1 ? w : -w)/2*(top ? tx : 1), y + (top ? h : -h)/2, z + (i & 4 ? d : -d)/2*(top ? tz : 1), corner, i*3);
    }
    for (let f = 0; f < 6; f++) {
      const F = FACES[f];
      for (let k = 0; k < 4; k++) { const v = F[k]*3; q[k*3] = corner[v]; q[k*3+1] = corner[v+1]; q[k*3+2] = corner[v+2]; }
      quad(q, f === 0 && o && o.front !== undefined ? o.front : tex, col, glow, o && o.rep);
    }
  }
  // tabung; axis 0 = x, 1 = y, 2 = z
  function cyl(x, y, z, r0, r1, len, sides, axis, col, tex = 0, glow = 0) {
    const at = (a, r, h, k) => {
      const c = Math.cos(a)*r, s = Math.sin(a)*r;
      if (axis === 1) tf(x + c, y + h, z - s, q, k); else if (axis === 2) tf(x + c, y + s, z + h, q, k); else tf(x + h, y + c, z + s, q, k);
    };
    for (let i = 0; i < sides; i++) {
      const a = i/sides*6.2832, b = (i+1)/sides*6.2832;
      at(a, r0, -len/2, 0); at(b, r0, -len/2, 3); at(b, r1, len/2, 6); at(a, r1, len/2, 9); quad(q, tex, col, glow);
      for (const [r, h] of [[r1, len/2], [r0, -len/2]]) {
        at(0, 0, h, 0); at(a, r, h, 3); at(b, r, h, 6); at(0, 0, h, 9); quad(q, tex, col, glow);
      }
    }
  }
  // bidang datar mendatar (jalan, noda)
  function flat(x, y, z, w, d, col, tex = 0, rep = 0, glow = 0) {
    tf(x - w/2, y, z + d/2, q, 0); tf(x + w/2, y, z + d/2, q, 3); tf(x + w/2, y, z - d/2, q, 6); tf(x - w/2, y, z - d/2, q, 9);
    quad(q, tex, col, glow, rep);
  }
  // bidang tegak menghadap +z lokal
  function panel(x, y, z, w, h, col, tex = 0, glow = 0) {
    tf(x - w/2, y - h/2, z, q, 0); tf(x + w/2, y - h/2, z, q, 3); tf(x + w/2, y + h/2, z, q, 6); tf(x - w/2, y + h/2, z, q, 9);
    quad(q, tex, col, glow);
  }
  // garis cahaya antara dua titik dunia
  function beam(a, b, w, col) {
    const dx = b[0]-a[0], dy = b[1]-a[1], dz = b[2]-a[2], l = Math.hypot(dx, dy, dz);
    push(); translate(a[0], a[1], a[2]); rotY(Math.atan2(dx, dz)); rotX(-Math.atan2(dy, Math.hypot(dx, dz)));
    box(0, 0, l/2, w, w, l, col, 0, 1); pop();
  }

  function texture(image) {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  }
  function bake(fn) {          // geometri diam dibuat sekali saja
    out = stat; stat.n = 0; reset(); fn(); out = dyn;
    gl.bindBuffer(gl.ARRAY_BUFFER, stat.buf); gl.bufferData(gl.ARRAY_BUFFER, stat.d.subarray(0, stat.n*STRIDE), gl.STATIC_DRAW);
  }
  const begin = () => { dyn.n = 0; split = -1; reset(); };
  const viewmodel = () => { split = dyn.n; };

  function matrix(cam, aspect) {
    const f = 1 / Math.tan(cam.fov / 2), near = .05, far = 220;
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const rx = cy, ry = 0, rz = -sy, ux = sy*sp, uy = cp, uz = cy*sp, bx = sy*cp, by = -sp, bz = cy*cp;
    const dot = (a,b,c) => -(a*cam.x + b*cam.y + c*cam.z);
    const Z = (far+near)/(near-far), W = 2*far*near/(near-far), fx = f/aspect;
    return new Float32Array([fx*rx, f*ux, Z*bx, -bx, fx*ry, f*uy, Z*by, -by, fx*rz, f*uz, Z*bz, -bz,
      fx*dot(rx,ry,rz), f*dot(ux,uy,uz), Z*dot(bx,by,bz)+W, -dot(bx,by,bz)]);
  }
  function bind(b) {
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.vertexAttribPointer(A[0], 3, gl.FLOAT, false, STRIDE*4, 0);
    gl.vertexAttribPointer(A[1], 2, gl.FLOAT, false, STRIDE*4, 12);
    gl.vertexAttribPointer(A[2], 4, gl.FLOAT, false, STRIDE*4, 20);
  }
  const lp = new Float32Array(32), lc = new Float32Array(24);
  function draw(cam, env, lights) {
    const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
    const h = Math.min(height, Math.max(200, canvas.clientHeight * (window.devicePixelRatio || 1))) | 0, w = h*aspect | 0;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.clearColor(env.sky[0], env.sky[1], env.sky[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(U.m, false, matrix(cam, w / h));
    gl.uniform3f(U.eye, cam.x, cam.y, cam.z);
    const cp = Math.cos(cam.pitch);
    gl.uniform3f(U.fwd, -Math.sin(cam.yaw)*cp, Math.sin(cam.pitch), -Math.cos(cam.yaw)*cp);
    gl.uniform3fv(U.fog, env.fog); gl.uniform3fv(U.amb, env.amb);
    gl.uniform1f(U.fogD, env.dens); gl.uniform1f(U.flash, env.flash);
    for (let i = 0; i < 8; i++) {
      const l = lights[i];
      lp.set(l ? [l.x, l.y, l.z, l.r] : [0, -99, 0, .01], i*4); lc.set(l ? l.c : [0,0,0], i*3);
    }
    gl.uniform4fv(U.lp, lp); gl.uniform3fv(U.lc, lc);
    gl.uniform2f(U.snap, w*.4, h*.4);
    bind(stat.buf); gl.drawArrays(gl.TRIANGLES, 0, stat.n);
    bind(dyn.buf); gl.bufferData(gl.ARRAY_BUFFER, dyn.d.subarray(0, dyn.n*STRIDE), gl.DYNAMIC_DRAW);
    bind(dyn.buf);
    const world = split < 0 ? dyn.n : split;
    gl.drawArrays(gl.TRIANGLES, 0, world);
    if (split >= 0) { gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniform2f(U.snap, w*.6, h*.6); gl.drawArrays(gl.TRIANGLES, world, dyn.n - world); }
  }
  return { canvas, box, cyl, flat, panel, beam, begin, bake, draw, viewmodel, texture, push, pop, translate, rotX, rotY, rotZ, scale,
    set height(v) { height = v; }, get height() { return height; } };
})();
