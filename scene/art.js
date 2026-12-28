/* 星空和虫洞：两段着色器。 */
(function () {
  'use strict'

  const HEAD = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uT; uniform float uSeed; uniform float uAA; out vec4 outC;
#define PI 3.14159265
float h11(float n){return fract(sin(n*127.1)*43758.5453);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h22(vec2 p){return vec2(h21(p),h21(p+17.17));}
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec3 h33(vec3 p){return vec3(h31(p),h31(p+11.3),h31(p+27.7));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+3.1;a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec4 scene(vec2 frag);
void main(){int n=int(uAA);vec4 s=vec4(0);
 for(int y=0;y<n;y++)for(int x=0;x<n;x++)s+=scene(gl_FragCoord.xy+(vec2(x,y)+.5)/float(n)-.5);
 outC=s/float(n*n);}
`

  const SHADERS = {}

  SHADERS.stars = `
vec3 starLayer(vec2 uv,float sc,float dens,float size){vec2 g=uv*sc,i=floor(g),f=fract(g)-.5;vec3 c=vec3(0);
 vec2 r=h22(i+sc);if(r.x<dens){vec2 o=(h22(i+3.7)-.5)*.7;float d=length(f-o);float m=pow(r.y,5.);
 float tw=.8+.2*sin(uT*1.5+r.y*40.);
 vec3 tint=mix(vec3(.65,.85,1.),vec3(1.,.86,.62),step(.8,h21(i+9.1)));
 c+=tint*tw*(.35+m*1.6)*smoothstep(size*(1.+m*1.5),0.,d);
 if(m>.55){vec2 q=abs(f-o);c+=tint*m*.35*(smoothstep(.22,0.,q.x)*smoothstep(.012,0.,q.y)+smoothstep(.22,0.,q.y)*smoothstep(.012,0.,q.x));}}
 return c;}
vec4 scene(vec2 frag){vec2 uv=(frag-.5*uRes)/uRes.y;
 vec3 c=mix(vec3(.008,.015,.04),vec3(.015,.03,.07),uv.y+.5);
 vec3 q=vec3(uv*2.2,.3);float w=fbm(q+fbm(q*1.4+4.)*1.3);float w2=fbm(q*2.3+w*2.+9.);
 float a=smoothstep(1.05,.1,length(uv-vec2(-.72,.36))),b=smoothstep(1.,.1,length(uv-vec2(.74,-.36)));
 c+=vec3(.05,.42,.5)*a*pow(w,2.2)*1.5*(.4+w2);
 c+=vec3(.12,.16,.5)*a*pow(w2,3.)*1.2;
 c+=vec3(.62,.4,.14)*b*pow(w,2.4)*1.3*(.4+w2);
 c+=vec3(.4,.12,.25)*b*pow(w2,3.5)*.8;
 float calm=.45+.55*smoothstep(.05,.7,length(uv*vec2(.8,1.)));
 c*=mix(.6,1.,calm);
 c+=(starLayer(uv,55.,.35,.09)*.5+starLayer(uv,28.,.3,.07)*.8+starLayer(uv,11.,.3,.045)*1.3)*calm;
 return vec4(c,1.);}`

  SHADERS.warp = `
vec4 scene(vec2 frag){vec2 uv=(frag-.5*uRes)/min(uRes.x,uRes.y);
 float r=length(uv),a=atan(uv.y,uv.x)/(2.*PI)+.5;
 vec3 c=vec3(.006,.012,.035)+vec3(.02,.07,.13)*exp(-r*3.);
 float sw=fbm(vec3(cos(a*2.*PI)*2.,sin(a*2.*PI)*2.,.35/(r+.12)+uT*1.6));
 c+=mix(vec3(.02,.16,.24),vec3(.13,.08,.3),sw)*pow(sw,3.)*2.2*smoothstep(.02,.35,r);
 for(int k=0;k<8;k++){float fk=float(k),N=70.+fk*38.;float A=a*N+fk*.37;float id=floor(A),f=abs(fract(A)-.5);
  id=mod(id,N);float h=h21(vec2(id,fk*7.3+1.)),h2=h21(vec2(id,fk*3.1+5.));
  float z=fract(h+uT*(.5+h2*.5));float near=.045/(1.02-z);float len=(.35+.9*h2)*near+.02;
  float seg=smoothstep(near-.004,near+.02+len*.15,r)*smoothstep(near+len,near+len*.35,r);
  float wd=mix(.12,.42,h2*h2);float line=smoothstep(wd,wd*.15,f);
  vec3 col=mix(vec3(.5,.93,1.),vec3(.55,.5,1.),step(.72,h2));col=mix(col,vec3(1.,.76,.36),step(.88,h));
  c+=col*seg*line*(.3+2.6*smoothstep(.05,.7,r))*(.45+.55*h);
  c+=vec3(1)*seg*smoothstep(wd*.35,0.,f)*1.1*smoothstep(.1,.6,r);}
 c+=vec3(.45,.9,1.)*(.006/(r*r+.006))*.8;c+=vec3(.8,.97,1.)*smoothstep(.05,0.,r);
 c=1.-exp(-c*1.5);return vec4(mix(c,c*c*(3.-2.*c),.6),1.);}`

  const cache = new WeakMap()
  /** 把一个场景画到 canvas 上；同一个 canvas 会重复使用编译好的程序。 */
  function renderGL(canvas, name, options) {
    const o = Object.assign({ t: 0, seed: 1, aa: 1 }, options)
    let state = cache.get(canvas)
    if (!state) {
      const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false })
      if (!gl) throw new Error('WebGL2 不可用')
      state = { gl, programs: {} }
      cache.set(canvas, state)
    }
    const { gl, programs } = state
    if (!programs[name]) {
      const program = gl.createProgram()
      const add = (type, source) => {
        const shader = gl.createShader(type)
        gl.shaderSource(shader, source); gl.compileShader(shader)
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(name + ': ' + gl.getShaderInfoLog(shader))
        gl.attachShader(program, shader)
      }
      add(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}')
      add(gl.FRAGMENT_SHADER, HEAD + SHADERS[name])
      gl.linkProgram(program)
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(name + ': ' + gl.getProgramInfoLog(program))
      programs[name] = { program, u: Object.fromEntries(['uRes', 'uT', 'uSeed', 'uAA'].map(k => [k, gl.getUniformLocation(program, k)])) }
    }
    const { program, u } = programs[name]
    gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(program)
    gl.uniform2f(u.uRes, canvas.width, canvas.height); gl.uniform1f(u.uT, o.t); gl.uniform1f(u.uSeed, o.seed); gl.uniform1f(u.uAA, o.aa)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  globalThis.StarArt = { renderGL }
})()
