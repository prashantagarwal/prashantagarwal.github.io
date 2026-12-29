// Draws the paper world: flat drawings standing in 3D, one folding sheet of paper, then the pencil that reveals them. Plain WebGL2, no libraries.
export const W3 = 2.1, H3 = 2.97;                             // the sheet of paper, A4 in its own units
export const V = { add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], unit: a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); } };
export const Q = { axis: (a, t) => { const s = Math.sin(t / 2); return [a[0] * s, a[1] * s, a[2] * s, Math.cos(t / 2)]; }, mul: (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]],
  slerp: (a, b, t) => { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; if (d < 0) { b = b.map(x => -x); d = -d; } if (d > .9995) { const q = a.map((x, i) => x + (b[i] - x) * t), l = Math.hypot(...q); return q.map(x => x / l); } const o = Math.acos(d), s = Math.sin(o), p = Math.sin((1 - t) * o) / s, r = Math.sin(t * o) / s; return a.map((x, i) => x * p + b[i] * r); },
  mat: ([x, y, z, w]) => [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)] };
// the eight facets the creases leave on the opened sheet, as shades of white
export const FACETS = [.985, .966, .994, .972, .978, 1, .962, .988];
// every corner carries the middle of its triangle, so a whole triangle folds to one side: creases stay straight and layers don't tear
const FOLD = `uniform vec4 fo;
vec3 over(vec3 p,vec2 A,vec2 n,float a){vec2 q=p.xy-A;float d=dot(q,n);vec2 k=q-n*d;float c=cos(a),s=sin(a);return vec3(A+k+n*(d*c-p.z*s),d*s+p.z*c);}
vec3 foldSheet(vec3 p,vec3 m){float sx=m.x<0.?-1.:1.;p.x*=sx;m.x*=sx;const vec2 A=vec2(0.,1.485),n=vec2(.70711,.70711),k=vec2(.92388,.38268);
float side=0.;if(dot(m.xy-A,n)>0.){side=.006*smoothstep(.6,1.,fo.x);p=over(p,A,n,fo.x*3.09);m=over(m,A,n,fo.x*3.09);}if(dot(m.xy-A,k)>0.){side=.006*smoothstep(.6,1.,fo.x);p=over(p,A,k,fo.y*3.05);m=over(m,A,k,fo.y*3.05);}
float c=.27,a=p.x-c,th=fo.z*1.46,ph=fo.w*1.36;if(m.x>c){p.x=c+a*cos(ph);p.z-=a*sin(ph);}p=vec3(p.x*cos(th)-p.z*sin(th),p.y,p.x*sin(th)+p.z*cos(th));p.z-=.2*fo.z;p.x=max(p.x,side)*sx;return p;}`;                   // the two halves press together but never cross
// the sheet as triangles, cut along every line it will fold on. u: out from the middle, w: down from the top
function sheetMesh(nx = 12, ny = 34) {
  let T = []; const at = (i, j) => [i / nx * W3 / 2, j / ny * H3]; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const [a, b, c, d] = [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)]; T.push([a, c, b], [b, c, d]); }
  const h = Math.SQRT1_2, t = Math.tan(Math.PI / 8);
  for (const [x, y, k] of [[1, -t, 0], [h, -h, 0], [t, -1, 0], [1, 0, .27], [-h, h, .27], [h, -h, .27], [0, 1, .27]]) T = T.flatMap(tri => {
    const f = ([u, w]) => u * x + w * y - k, P = [], M = []; tri.forEach((p, i) => { const q = tri[(i + 1) % 3], a = f(p), b = f(q), e = 1e-7; if (a > -e) P.push(p); if (a < e) M.push(p); if (a > e && b < -e || a < -e && b > e) { const s = a / (a - b), c = [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s]; P.push(c); M.push(c); } });
    return [P, M].flatMap(g => g.length < 3 ? [] : g.slice(2).map((_, i) => [g[0], g[i + 1], g[i + 2]])).filter(([a, b, c]) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) > 1e-9); });
  const o = []; for (const tri of T) for (const g of [1, -1]) { const v = (g > 0 ? tri : [tri[0], tri[2], tri[1]]).map(([u, w]) => [u * g, H3 / 2 - w]), m = [0, 1].map(i => (v[0][i] + v[1][i] + v[2][i]) / 3); for (const p of v) o.push(...p, ...m); } return new Float32Array(o);
}
const NOISE = `float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
    float hand(vec2 p){p=mat2(.63,-.777,.777,.63)*p;return n2(p*vec2(.0095,.135))*.72+n2(p*vec2(.03,.31)+9.)*.28;}`;   // noise stretched the way a hand shades
export const picture = async (src, opt) => { const i = new Image; i.src = src; await i.decode(); return createImageBitmap(i, opt); };
export const N = 24;                                          // numbers per drawing: middle of its foot, across, up, place on sheet, [sheet, thing, kind, near fade], [flat colour, strength], [ink]
export function board(cv, small) {
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, '#version 300 es\nprecision highp float;precision highp sampler2D;\n' + s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const tex = (src, { mip = true, repeat = false, red = false } = {}) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); if (src) gl.texImage2D(gl.TEXTURE_2D, 0, red ? gl.R8 : gl.RGBA, red ? gl.RED : gl.RGBA, gl.UNSIGNED_BYTE, src); const w = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; for (const [k, v] of [[gl.TEXTURE_WRAP_S, w], [gl.TEXTURE_WRAP_T, w], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); if (mip) { gl.generateMipmap(gl.TEXTURE_2D); if (aniso) gl.texParameteri(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(16, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); } return t; };
  const target = () => { const t = tex(null, { mip: false }), f = gl.createFramebuffer(); return { t, f, size(w, h) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); } }; };
  const smooth = () => { const t = target(), f = gl.createFramebuffer(), c = gl.createRenderbuffer(), d = gl.createRenderbuffer(), n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)); let w = 1, h = 1; return { t: t.t, f, size(W, H) { w = W; h = H; t.size(w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, f); for (const [r, k, at] of [[c, gl.RGBA8, gl.COLOR_ATTACHMENT0], [d, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) { gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, k, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, r); } }, done() { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, t.f); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); } }; };
  const TW = target(), TP = smooth(), none = gl.createVertexArray();
  // ---- one quad, stamped once per drawing
  const quads = gl.createVertexArray(), qb = gl.createBuffer(); gl.bindVertexArray(quads); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, qb);
  [3, 3, 3, 4, 4, 4, 3].reduce((o, n, i) => { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, n, gl.FLOAT, false, N * 4, o * 4); gl.vertexAttribDivisor(i + 1, 1); return o + n; }, 0);
  const sheet = gl.createVertexArray(), tris = sheetMesh(); gl.bindVertexArray(sheet); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, tris, gl.STATIC_DRAW); for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 2, gl.FLOAT, false, 16, i * 8); }
  const CARD = prog(`layout(location=0) in vec2 a;layout(location=1) in vec3 c;layout(location=2) in vec3 r;layout(location=3) in vec3 u;layout(location=4) in vec4 uv;layout(location=5) in vec4 k;layout(location=6) in vec4 tint;layout(location=7) in vec3 ink;
    uniform vec3 eye;uniform mat3 look;uniform vec4 lens;out vec3 w;out vec2 t,q;flat out vec4 K,C,E;flat out vec3 J;out float dist;
    void main(){w=c+r*(a.x-.5)+u*a.y;q=a;t=uv.xy+vec2(a.x,1.-a.y)*uv.zw;K=k;C=tint;J=ink;E=vec4(length(r),length(u),0.,0.);vec3 p=(w-eye)*look;dist=-p.z;gl_Position=vec4(p.x*lens.x-p.z*lens.z,p.y*lens.y-p.z*lens.w,-p.z-.1,-p.z);}`, `
    in vec3 w;in vec2 t,q;flat in vec4 K,C,E;flat in vec3 J;in float dist;out vec4 o;uniform sampler2D c0,c1,c2,m0,m1,m2,hat;uniform vec3 eye,lampAt;uniform float park,lamp,on,haze;uniform float hot[6];${NOISE}
    const vec3 paper=vec3(.993,.989,.980);
    float strokes(vec2 p,float T){vec3 h=texture(hat,p).rgb;return max(h.r*smoothstep(.05,.30,T)*.55+h.g*smoothstep(.30,.60,T)*.55,h.b*smoothstep(.58,.95,T));}
    void main(){vec2 dx=dFdx(t),dy=dFdy(t);vec3 c=paper;float a=1.;int kind=int(K.z+.5);vec2 aa=fwidth(q);
      if(kind==0){                                             // a drawing cut out of its sheet
        if(K.x<.5){c=textureGrad(c0,t,dx,dy).rgb;a=textureGrad(m0,t,dx,dy).r;}else if(K.x<1.5){c=textureGrad(c1,t,dx,dy).rgb;a=textureGrad(m1,t,dx,dy).r;}else{c=textureGrad(c2,t,dx,dy).rgb;a=textureGrad(m2,t,dx,dy).r;}
      }else if(kind==1){                                       // the lawn, with the walk running through it
        float x=w.x-walk(w.z),e=abs(x)-1.55,far=smoothstep(230.,20.,dist);float patchy=n2(w.xz*.07)*.65+n2(w.xz*.23)*.35;float T=(.20+.42*smoothstep(.30,.80,patchy))*far;
        float s=max(strokes(w.xz*.21,T),strokes(w.zx*vec2(.47,.40)+.3,T*.8)*.7*smoothstep(40.,8.,dist));vec3 grass=mix(vec3(.80,.86,.70),vec3(.70,.80,.60),patchy);c=mix(paper,grass,.40*far);c=mix(c,vec3(.36,.46,.29),s*.95);
        float pave=1.-smoothstep(-.03,.03,e);vec3 st=mix(paper,vec3(.91,.89,.85),.8);float jo=min(abs(fract(w.z*.55)-.5)*3.6,1.);st=mix(vec3(.62,.60,.57),st,smoothstep(0.,.03+dist*.0012,abs(fract(w.z*.55)-.5)));c=mix(c,st,pave*far);
        float ln=1.-smoothstep(.02,.05+dist*.0011,abs(e+(n2(vec2(w.z*1.3,2.))-.5)*.10));c=mix(c,vec3(.30),ln*.75*far);
        float rd=abs(w.z+97.)-4.2;if(rd<.4){float r_=1.-smoothstep(-.05,.05,rd);c=mix(c,vec3(.80,.80,.80)-strokes(w.xz*.3,.34)*.16,r_);float dash=step(abs(w.z+97.),.10)*step(.45,fract(w.x*.22));c=mix(c,paper,dash*r_);c=mix(c,vec3(.33),(1.-smoothstep(.05,.13,abs(rd)))*.8);}
        c=mix(paper,c,smoothstep(135.,70.,abs(w.x)));
      }else if(kind==2){                                       // shade, laid down in strokes
        vec2 d=abs(q-.5)*2.;float f=J.x>.5?1.-smoothstep(.25,1.,length(d)):(1.-smoothstep(1.-J.y,1.,d.x))*(1.-smoothstep(1.-J.z,1.,d.y));float T=f*C.a;vec2 p=K.x<.5?w.xy*2.6:w.xz*(w.z>-108.05?.30:2.6);a=T*(.30+.70*strokes(p,T));c=C.rgb;
      }else if(kind==3){c=C.rgb*(1.06-.30*strokes(vec2((w.x+w.z)*3.1,w.y*.9+w.x*.3),.5));vec2 e=min(q,1.-q)/aa;a=C.a*clamp(min(e.x,e.y)+.5,0.,1.);}
      else if(kind==4){                                        // the walls and ceiling: shaded into the corners
        vec2 s=C.r<.5?w.xy:C.r<1.5?w.zy:w.xz,m=min(q,1.-q)*E.xy;float e=min(m.x,m.y),T=.12+(C.r>.5&&C.r<1.5?.09:0.)+.26*exp(-e*3.2)+.10*exp(-m.y*1.4);c=mix(vec3(.945,.930,.905),paper,.35);c=mix(c,vec3(.46,.44,.43),strokes(s*1.15,T)*.42);c*=1.-.10*exp(-e*5.);c=mix(c,vec3(.52,.50,.49),(1.-smoothstep(.004,.010+dist*.0016,e))*.75);
      }else if(kind==5){                                       // floorboards
        float b=w.x*4.2,j=floor(b);c=mix(vec3(.80,.72,.62),vec3(.72,.62,.52),h1(vec2(j,3.)));c=mix(c,vec3(.40,.33,.27),strokes(vec2(w.z*.9,w.x*2.6),.42)*.40);c=mix(c,vec3(.30,.25,.21),1.-smoothstep(0.,.05+dist*.004,min(fract(b),1.-fract(b))));c*=1.-.22*exp(-min(min(q.x,1.-q.x)*E.x,(1.-q.y)*E.y)*4.);
      }else{                                                   // the monitor's glass, coming on
        vec3 z=mix(vec3(.72,.80,.80),vec3(.90,.92,.89),q.y*.8+q.x*.2);c=mix(vec3(.90,.91,.91),z,smoothstep(0.,1.,on*1.9-length(q-.5)*1.1));vec2 e=min(q,1.-q)/aa;a=clamp(min(e.x,e.y)+.5,0.,1.);}
      if(a<.004)discard;
      if(w.z>-108.05&&kind==0&&K.x>.5)c=mix(c,c*c*c,.42);   // press harder on the pale sheet, which is seen from further off
      float l=dot(c,vec3(.30,.55,.15));vec3 g=paper*(.10+.90*pow(l,.80));int id=int(K.y+.5);float sat=park;vec3 warm=vec3(1.);
      if(kind==6)sat=1.;
      if(w.z<-108.05&&w.z>-113.&&kind!=6){vec3 dl=w-lampAt;float r=length(dl);float flood=smoothstep(0.,1.,(lamp*4.6-r+hand(vec2(w.x+w.z,w.y)*190.)*.55)*1.6);float near=hot[2]*exp(-r*r*34.);sat=max(max(flood,near),hot[id]);warm=mix(vec3(1.),vec3(1.05,.945,.77),clamp(hot[2]*.62*exp(-r*r*9.)+lamp*(.16+.84*exp(-r*r*3.2)),0.,1.));if(id==2)warm=mix(warm,vec3(1.03,1.,.94),.7);}
      c=mix(g,c,sat)*warm;float f=(1.-exp(-max(dist-22.,0.)/haze))*.80;c=mix(c,paper,f);a*=smoothstep(K.w,K.w*2.6+.02,dist);o=vec4(min(c,1.)*a,a);}`.replace('void main(){vec2 dx', 'float walk(float z){return 3.6*sin(z*.045+1.1)*smoothstep(-92.,-60.,z);}\n    void main(){vec2 dx'));
  const SHEET = prog(`layout(location=0) in vec2 a;layout(location=1) in vec2 m;${FOLD}uniform mat3 M;uniform vec3 at;uniform vec2 pj;out vec3 w;out vec2 v;void main(){v=a/vec2(${W3},${H3})+.5;vec3 p=M*foldSheet(vec3(a,0.),vec3(m,0.))+at;w=p;gl_Position=vec4(p.xy*pj,-p.z*1.0002-2.,-p.z);}`,
    `in vec3 w;in vec2 v;out vec4 c;uniform sampler2D map,hat;uniform float flat_,open_;uniform vec3 sun;uniform float fc[8];void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));float T=clamp(.80-.92*dot(n,sun),0.,1.)*(1.-flat_);vec3 h=texture(hat,v*vec2(2.1,2.97)*1.15).rgb;float s=max(h.r*smoothstep(.08,.34,T)*.8+h.g*smoothstep(.34,.62,T)*.5,h.b*smoothstep(.62,.95,T));
      float k=1.-texture(map,v,-.35).r;if(!gl_FrontFacing)k*=.10;vec2 q=(v-.5)*vec2(${W3},${H3});int id=int(min(3.,floor(atan(abs(q.x),1.4851-q.y)/.392699)))+(q.x<0.?4:0);float page=mix(1.,fc[id]-(abs(q.x)<.27?.012:0.),open_);
      c=vec4((1.-T*.10)*(1.-s*.40*(1.-open_))*page*(1.-k*.87*(1.-open_)),1.,dot(n,vec3(.34,.22,.13))+.5+(gl_FrontFacing?.12:0.),1.);}`);
  const DRAW = prog('out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}', `in vec2 v;out vec4 o;uniform sampler2D a,s;uniform float world,dpr,inside,quiet,edge;uniform vec2 R,ctr;uniform vec4 glass;${NOISE}
    // the drawn outline: where the paper ends, and where one fold meets another. Asked four times a pixel, or it comes out in steps
    float fold(vec4 a,vec4 b){return smoothstep(.035,.11,abs(a.b/max(a.a,.01)-b.b/max(b.a,.01))*min(a.a,b.a));}
    vec2 ink(vec2 p,vec2 e){vec4 a=texture(s,p+e*vec2(1,0)),b=texture(s,p-e*vec2(1,0)),c=texture(s,p+e*vec2(0,1)),d=texture(s,p-e*vec2(0,1));float r=smoothstep(.12,.9,max(abs(a.a-b.a),abs(c.a-d.a)));return vec2(max(r,max(fold(a,b),fold(c,d))),r);}
    void main(){vec2 px=gl_FragCoord.xy/dpr,asp=vec2(R.x/R.y,1.);const vec3 paper=vec3(.993,.989,.980);vec3 c=paper;
      if(world>0.){vec4 A=texture(a,v);vec3 k=A.rgb+paper*(1.-A.a);if(world<1.){float d=length((v-ctr)*asp),h=hand(px),l=1.-dot(k,vec3(.333));k=mix(paper,k,clamp((world*3.1-d-h*.75+l*.8-.35)*3.2,0.,1.));}
        vec2 m=min(v,1.-v)*R/dpr;c=mix(paper,k,mix(1.,smoothstep(2.,46.,min(m.x,m.y)-hand(px)*30.+6.),edge));}
      vec2 e=1.2*dpr/R;vec4 P=texture(s,v);vec4 S=P;float cover=S.a;
      if(inside>0.){vec2 g=vec2(v.x,1.-v.y),fw=1./R;vec2 i2=clamp((g-glass.xy)/fw+.5,0.,1.)*clamp((glass.zw-g)/fw+.5,0.,1.);cover*=mix(1.,i2.x*i2.y,inside);}
      vec3 sheet=paper*(S.r/max(S.a,.01));c=mix(c,sheet,cover);
      vec2 g=(ink(v+vec2(.4,.15)/R,e)+ink(v+vec2(-.15,.4)/R,e)+ink(v+vec2(-.4,-.15)/R,e)+ink(v+vec2(.15,-.4)/R,e))*.25;c=mix(c,vec3(.20,.20,.215),g.x*(1.-quiet)*(1.-inside)*.85);float rim=g.y*quiet;c=mix(c,vec3(.55),rim*.35);o=vec4(c,1.);}`);
  let W = 1, H = 1, dpr = 1, sw = 1, sh = 1; const T = {}, bind = (loc, t, i) => { if (!loc) return; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t ?? null); gl.uniform1i(loc, i); };
  const half = small ? { resizeWidth: 3072, resizeHeight: 3072, resizeQuality: 'high' } : {}, sheetOf = async i => { const [c, m] = await Promise.all([picture(`a${i}.webp`, half), picture(`m${i}.webp`, half)]); T['c' + i] = tex(c); T['m' + i] = tex(m, { red: true }); c.close(); m.close(); };
  return { gl, size(w, h, d, fine) { W = w; H = h; dpr = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); const k = fine ? Math.max(1, Math.min(1.4, Math.sqrt(6.5e6 / (cv.width * cv.height)))) : 1; sw = Math.round(cv.width * k); sh = Math.round(cv.height * k); TW.size(sw, sh); TP.size(sw, sh); },
    page(canvas) { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); const t = tex(canvas, { red: true }); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); return t; },
    async hatch() { T.hat = tex(await picture('hatch.webp'), { repeat: true }); }, sheetOf,
    // L: { eye, look (3x3), lens, data, n } what the camera sees; P: the paper; D: how it is drawn
    frame(L, P, D) {
      gl.disable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, TW.f); gl.viewport(0, 0, sw, sh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      if (L && D.world > 0) { const u = CARD.u; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(CARD.p); gl.bindVertexArray(quads); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, L.data.subarray(0, L.n * N), gl.DYNAMIC_DRAW); ['c0', 'c1', 'c2', 'm0', 'm1', 'm2', 'hat'].forEach((n, i) => bind(u[n], T[n], i)); gl.uniform3fv(u.eye, L.eye); gl.uniformMatrix3fv(u.look, false, L.look); gl.uniform4fv(u.lens, L.lens); gl.uniform3fv(u.lampAt, D.lampAt); for (const n of ['park', 'lamp', 'on', 'haze']) gl.uniform1f(u[n], D[n] ?? 0); gl.uniform1fv(u.hot, D.hot); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, L.n); gl.disable(gl.BLEND); }
      gl.enable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, TP.f); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (P) { const u = SHEET.u; gl.useProgram(SHEET.p); gl.bindVertexArray(sheet); gl.uniform4fv(u.fo, P.fold); gl.uniformMatrix3fv(u.M, false, Q.mat(P.q)); gl.uniform3fv(u.at, P.at); gl.uniform2fv(u.pj, P.pj); gl.uniform1f(u.flat_, P.flat); gl.uniform1f(u.open_, P.open); gl.uniform3fv(u.sun, [.541, .779, .520]); gl.uniform1fv(u.fc, FACETS); bind(u.map, P.map, 0); bind(u.hat, T.hat, 1); gl.drawArrays(gl.TRIANGLES, 0, tris.length / 4); }
      TP.done(); const u = DRAW.u; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.DEPTH_TEST); gl.useProgram(DRAW.p); gl.bindVertexArray(none); bind(u.a, TW.t, 0); bind(u.s, TP.t, 1); for (const n of ['world', 'inside', 'quiet', 'edge']) gl.uniform1f(u[n], D[n] ?? 0); gl.uniform1f(u.dpr, dpr); gl.uniform2f(u.R, cv.width, cv.height); gl.uniform2fv(u.ctr, D.ctr); gl.uniform4fv(u.glass, D.glass); gl.drawArrays(gl.TRIANGLES, 0, 3); } };
}
