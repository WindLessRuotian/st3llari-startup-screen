/* 写实陨石：真正的立体模型，实时打光。形状由 tools/bake-rocks.mjs 提前算好，存在 assets/rocks.bin。 */
(function () {
  'use strict'
  const VERTEX = `#version 300 es
in vec3 aP;in vec3 aN;in float aC;uniform mat3 uR;uniform vec3 uO;uniform float uS;uniform vec2 uF;out vec3 vP;out vec3 vN;out float vC;out float vZ;
void main(){vP=aP;vN=aN;vC=aC;vec3 w=uR*aP*uS+uO;vZ=w.z;gl_Position=vec4(w.x*uF.x,w.y*uF.y,(w.z-.12)*1.002-.12,w.z);}`
  const FRAGMENT = `#version 300 es
precision highp float;in vec3 vP;in vec3 vN;in float vC;in float vZ;uniform mat3 uR;uniform vec3 uO;uniform float uA;uniform float uK;uniform float uH;uniform vec4 uL;out vec4 o;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float pit(vec3 p){vec3 i=floor(p),f=fract(p)-.5;float r=.16+.26*h(i+4.);return smoothstep(r,r*.35,length(f-(vec3(h(i),h(i+7.),h(i+13.))-.5)*.4))*step(.45,h(i+21.));}
float d(vec3 p){return n(p*14.)*.50+n(p*31.)*.27+n(p*67.)*.15+n(p*140.)*.07-pit(p*8.)*.42-pit(p*19.+3.)*.22;}
void main(){vec3 g=normalize(vN);float e=.0035;float b=d(vP);vec3 k=vec3(d(vP+vec3(e,0,0))-b,d(vP+vec3(0,e,0))-b,d(vP+vec3(0,0,e))-b)/e;k-=g*dot(k,g);
 float far=clamp(9./vZ,.25,1.);vec3 N=normalize(uR*normalize(g-k*.036*far)),G=normalize(uR*g);vec3 L=normalize(vec3(-.80,-.44,-.34)),V=normalize(-(uO+uR*vP));
 float m0=max(dot(N,L),0.),m1=max(dot(N,V),.03);float lit=m0/(m0+m1*.75+.12)*1.5*smoothstep(-.06,.16,dot(G,L));
 float ao=clamp(1.-vC*.85,.22,1.12);float tone=n(vP*2.3+uK*9.)*.55+n(vP*9.)*.30+n(vP*41.)*.15;
 vec3 a=mix(vec3(.070,.063,.058),vec3(.215,.190,.165),tone);a=mix(a,vec3(.20,.135,.095),smoothstep(.55,.8,n(vP*1.7+uK*5.+20.))*.45);a*=.72+.5*b;a+=smoothstep(.02,.22,-vC)*.045;
 vec3 c=a*(lit*vec3(1.,.95,.88)*1.8+vec3(.030,.045,.075)*(.6+.4*N.x*.5+.5*max(N.x,0.))*1.6)*ao;
 vec3 q=uL.xyz-(uO+uR*vP);float qd=dot(q,q);c+=a*max(dot(N,q/sqrt(qd)),0.)*vec3(1.,.52,.2)*uL.w*34./(1.+qd*1.4);
 float crack=pow(1.-abs(n(vP*4.6+uK)*2.-1.),9.)+pow(1.-abs(n(vP*10.+uK*3.)*2.-1.),9.)*.6;c+=vec3(4.2,1.15,.18)*(crack*smoothstep(.0,.5,uH)+pow(uH,3.)*.35)*uH;
 c=pow(1.-exp(-c*1.35),vec3(.4545));c=mix(c,c*c*(3.-2.*c),.3);o=vec4(c*uA,uA);}`

  const DOT_V = `#version 300 es
layout(location=0) in vec4 aP;layout(location=1) in vec4 aC;layout(location=2) in vec2 aK;uniform vec2 uF;uniform float uP;out vec4 vC;flat out vec2 vK;
void main(){vC=aC;vK=aK;gl_Position=vec4(aP.x*uF.x,aP.y*uF.y,(aP.z-.12)*1.002-.12,aP.z);gl_PointSize=clamp(aP.w*2.*uP/aP.z,1.2,900.);}`
  const DOT_F = `#version 300 es
precision highp float;in vec4 vC;flat in vec2 vK;out vec4 o;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 p){return n(p)*.5+n(p*2.1+3.)*.27+n(p*4.3+7.)*.15+n(p*8.7+1.)*.08;}
void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);if(r>1.)discard;
 if(vK.x<.5){float g=exp(-r*r*4.5)*(1.-r*r);o=vec4(vC.rgb*vC.a*g*1.5,0.);return;}
 if(vK.x>2.5){float d=f(p*1.9+vK.y);float m=smoothstep(.30,.68,d*(1.3-r))*(1.-smoothstep(.55,1.,r));o=vec4(vC.rgb*vC.a*m*(.5+d*1.1),vC.a*m*.10);return;}
 if(vK.x<1.5){float d=f(p*1.7+vK.y),e=f(p*1.7+vK.y+vec2(-.22,-.14));float a=smoothstep(.22,.72,d*(1.25-r*.95))*(1.-smoothstep(.6,1.,r))*vC.a;float lit=clamp(.62+(d-e)*3.4-dot(p,vec2(.55,.32))*.42,.12,1.35);o=vec4(vC.rgb*lit*a*1.5,a);return;}
 float edge=.42+.5*n(vec2(atan(p.y,p.x)*1.4+vK.y*3.,vK.y));float a=smoothstep(edge,edge*.8,r)*vC.a;float l=clamp(.55-dot(p,vec2(.7,.45))*.75,.08,1.2);o=vec4(vC.rgb*l*a,a);}`
  const LINE_V = `#version 300 es
layout(location=0) in vec3 aA;layout(location=1) in vec3 aB;layout(location=2) in vec3 aE;layout(location=3) in vec3 aC;uniform vec2 uF;uniform vec2 uS;out vec2 vU;out vec3 vC;
void main(){vec3 a=aA,b=aB;a.z=max(a.z,.2);b.z=max(b.z,.2);vec2 pa=a.xy*uF/a.z*uS,pb=b.xy*uF/b.z*uS;vec2 d=pb-pa;float l=length(d);d=l>.001?d/l:vec2(1,0);vec3 w=aE.x<.5?a:b;vec2 p=aE.x<.5?pa:pb;float half_=max(aE.z*uF.x*uS.x/w.z,.8);p+=vec2(-d.y,d.x)*aE.y*half_;vU=vec2(aE.x,aE.y);vC=aC;gl_Position=vec4(p/uS*w.z,(w.z-.12)*1.002-.12,w.z);}`
  const LINE_F = `#version 300 es
precision highp float;in vec2 vU;in vec3 vC;out vec4 o;
void main(){float v=abs(vU.y);if(vC.z<.5){float q=vC.x;vec3 c=vec3(min(1.,q*2.6),pow(q,1.3)*.78,pow(q,3.)*.6);o=vec4(c*(1.-v*v)*(1.-vU.x)*vC.y*1.6,0.);return;}
 float w=.82+.18*sin(vU.x*60.-vC.x*2.);float core=exp(-v*v*150.),mid=exp(-v*v*26.),glow=exp(-v*v*5.)*(1.-v);o=vec4((vec3(1.)*core*1.5+vec3(.25,.85,1.)*mid*1.0*w+vec3(.02,.32,.75)*glow*.55)*vC.y,0.);}`

  /** 准备画布和形状。file 是 rocks.bin 的内容。 */
  function create(file) {
    const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true })
    if (!gl) return null
    const link = (vertex, fragment) => { const program = gl.createProgram()
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(program, s) }
    if (vertex === VERTEX) ['aP', 'aN', 'aC'].forEach((name, i) => gl.bindAttribLocation(program, i, name)); gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program))
    return program }
    const program = link(VERTEX, FRAGMENT), dots = link(DOT_V, DOT_F), lines = link(LINE_V, LINE_F)
    const stream = (stride, parts) => { const vao = gl.createVertexArray(), buffer = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); let offset = 0; parts.forEach((size, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, size, gl.FLOAT, false, stride * 4, offset * 4); offset += size }); return { vao, buffer } }
    const dotStream = stream(10, [4, 4, 2]), lineStream = stream(12, [3, 3, 3, 3])
    const u = Object.fromEntries(['uR', 'uO', 'uS', 'uF', 'uA', 'uK', 'uH', 'uL'].map(name => [name, gl.getUniformLocation(program, name)]))
    const [count, vertices, nearCount, lowCount, lowIndex] = new Uint32Array(file, 0, 5)
    const nearIndex = new Uint16Array(file, 20, nearCount), farIndex = new Uint16Array(file, 20 + nearCount * 2, lowIndex), packed = new Int16Array(file, 20 + (nearCount + lowIndex) * 2, count * vertices * 7)
    const unpack = kind => { const data = new Float32Array(vertices * 7), from = kind * vertices * 7; for (let i = 0; i < data.length; i++) data[i] = packed[from + i] / 32767 * (i % 7 < 3 ? 2 : i % 7 < 6 ? 1 : 4); return data }
    const upload = (data, index) => {
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
      ;[[3, 0], [3, 12], [1, 24]].forEach(([size, offset], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, size, gl.FLOAT, false, 28, offset) })
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW); return { vao, count: index.length }
    }
    // 细分时先加的点就是粗模型的点，所以远处用的粗模型直接截取前面一段
    const shapes = Array.from({ length: count }, (_, i) => { const data = unpack(i); return { near: upload(data, nearIndex), far: upload(data.slice(0, lowCount * 7), farIndex) } })
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    /** rocks: [{x,y,z,r,k,axis,turn,alpha}]，从远到近排好；x/y 已经减去机甲的位置。focal 是焦距（像素）。 */
    function draw(w, h, focal, rocks, scene) {
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(program); gl.uniform2f(u.uF, focal * 2 / w, -focal * 2 / h); gl.uniform4f(u.uL, ...(scene?.light ?? [0, 0, 0, 0]))
      for (const { x, y, z, r, k, axis: [a, b, c], turn, alpha, heat } of rocks) {
        const s = Math.sin(turn), q = Math.cos(turn), t = 1 - q
        gl.uniformMatrix3fv(u.uR, false, [t * a * a + q, t * a * b + s * c, t * a * c - s * b, t * a * b - s * c, t * b * b + q, t * b * c + s * a, t * a * c + s * b, t * b * c - s * a, t * c * c + q])
        gl.uniform3f(u.uO, x, y, z); gl.uniform1f(u.uS, r); gl.uniform1f(u.uA, alpha); gl.uniform1f(u.uK, k); gl.uniform1f(u.uH, heat ?? 0)
        const mesh = r / z * focal > 24 ? shapes[k].near : shapes[k].far; gl.bindVertexArray(mesh.vao); gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0)
      }
      if (scene) { // 粒子不写深度：会被陨石挡住，但互相不挡
        gl.depthMask(false); gl.disable(gl.CULL_FACE); const fx = focal * 2 / w, fy = -focal * 2 / h
        if (scene.pointCount) { gl.useProgram(dots); gl.uniform2f(gl.getUniformLocation(dots, 'uF'), fx, fy); gl.uniform1f(gl.getUniformLocation(dots, 'uP'), focal); gl.bindVertexArray(dotStream.vao); gl.bindBuffer(gl.ARRAY_BUFFER, dotStream.buffer); gl.bufferData(gl.ARRAY_BUFFER, scene.points.subarray(0, scene.pointCount * 10), gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, scene.pointCount) }
        if (scene.lineCount) { gl.useProgram(lines); gl.uniform2f(gl.getUniformLocation(lines, 'uF'), fx, fy); gl.uniform2f(gl.getUniformLocation(lines, 'uS'), w / 2, h / 2); gl.bindVertexArray(lineStream.vao); gl.bindBuffer(gl.ARRAY_BUFFER, lineStream.buffer); gl.bufferData(gl.ARRAY_BUFFER, scene.lines.subarray(0, scene.lineCount * 12), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, scene.lineCount) }
        gl.depthMask(true); gl.enable(gl.CULL_FACE)
      }
      return canvas
    }
    return { canvas, draw, count, dispose() { gl.getExtension('WEBGL_lose_context')?.loseContext() } }
  }
  globalThis.StarRocks = { create }
})()
