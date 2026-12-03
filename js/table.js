/* The living table: a reservation you can see.
   One WebGL fragment shader, no libraries. Seen from above: linen, porcelain, silver, glass,
   lit by a candle the visitor carries, or by window light at lunch.
   app.js talks to it through MarchalTable.set(), .serve() and .motion(). */
const MarchalTable = (() => {
  'use strict';
  const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FRAG = `
precision highp float;
uniform vec2 uRes, uL, uS[8];            // light position; seat (angle, presence)
uniform float uT, uDay, uFl, uR, uRs, uLift, uFill;
uniform sampler2D uDish, uCard;
const float SPAN = 2.72, H = .46;
const vec3 LINEN = vec3(.80,.755,.655), PORC = vec3(.93,.915,.87), OLIVE = vec3(.0175,.034,.0222),
           MOSS = vec3(.0987,.133,.0677), TAUPE = vec3(.40,.335,.21), WARM = vec3(1.,.80,.56);
const vec3 SUN = vec3(.5,.38,.78);

float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y); }
float box(vec2 p, vec2 b, float r){ p=abs(p)-b+r; return length(max(p,0.))+min(max(p.x,p.y),0.)-r; }
float cov(float d, float w){ return 1.-smoothstep(-w,w,d); }

// Tall sash windows, thrown across the table
float panes(vec2 p){
  vec2 u = mat2(.86,.5,-.5,.86)*p + vec2(.12,.2);
  float x = abs(fract(u.x/.66)-.5), y = abs(fract(u.y/1.02+.5)-.5);
  return (.25+.75*smoothstep(.49,.44,x))*(.25+.75*smoothstep(.494,.462,y))*smoothstep(1.02,.92,abs(u.x))*smoothstep(1.3,1.1,abs(u.y));
}
// Where something of height z would have to stand to shade the point p
vec2 toward(vec2 p, float z){ return p + mix((uL-p)*z/H, SUN.xy*z*1.7, uDay); }

vec3 light(vec2 p, vec3 alb, vec3 n, float sh){
  vec3 d = vec3(uL-p,H); float d2 = dot(d,d);
  float c = max(dot(n,normalize(d)),0.)*.64/(.27+d2)*uFl;
  vec3 night = vec3(.135,.138,.124) + WARM*(c*sh*1.26 + .10);
  vec3 day = vec3(.43,.45,.44) + vec3(.82,.77,.66)*max(dot(n,normalize(SUN)),0.)*panes(p)*sh;
  return alb*mix(night,day,uDay);
}
float gloss(vec2 p, vec3 n, float k){
  vec3 hn = normalize(normalize(vec3(uL-p,H))+vec3(0,0,1)), hd = normalize(normalize(SUN)+vec3(0,0,1));
  return mix(pow(max(dot(n,hn),0.),k)*uFl, pow(max(dot(n,hd),0.),k)*(.25+.75*panes(p)), uDay);
}
// The room, as polished silver sees it
vec3 room(vec3 r, vec2 p){
  float up = max(r.z,0.), l = length(r.xy), a = atan(r.y,r.x);
  vec3 night = mix(vec3(.035,.043,.034), vec3(.20,.185,.145), up*up);
  night += WARM*1.5*smoothstep(.045,.0,abs(l-.52))*pow(.5+.5*cos(a*8.),14.);
  float w = smoothstep(.12,.17,r.x)*smoothstep(.78,.7,r.x)*smoothstep(.66,.6,abs(r.y))*smoothstep(.015,.04,abs(r.y))*smoothstep(.012,.03,abs(r.x-.42));
  vec3 day = mix(vec3(.15,.17,.15), vec3(.42,.44,.41), up) + vec3(.95,.95,.9)*w;
  vec2 q = p + r.xy*.35;
  vec3 cloth = light(q, LINEN, vec3(0,0,1), 1.)*smoothstep(1.2,.9,length(q));
  return mix(cloth*.85, mix(night,day,uDay), smoothstep(-.12,.10,r.z));
}
vec3 metal(vec2 p, vec3 n){
  vec3 r = 2.*n.z*n - vec3(0,0,1);
  return room(r,p)*vec3(.95,.94,.90) + mix(WARM,vec3(1.),uDay)*gloss(p,n,220.)*1.6;
}

void main(){
  vec2 p = (gl_FragCoord.xy-.5*uRes)/uRes.y*SPAN;
  float px = SPAN/uRes.y, r = length(p), a = atan(p.y,p.x);

  // Floor and the light that spills onto it
  vec3 col = OLIVE + mix(vec3(.026,.024,.0145),vec3(.016,.019,.014),uDay)*exp(-max(r-1.,0.)*5.);
  col *= 1.-.62*smoothstep(1.16,.98,length(p+vec2(.03,.05)));

  // Chairs, tucked under the cloth
  for(int i=0;i<8;i++){
    float on = uS[i].y; if(on<.01) continue;
    vec2 d = vec2(cos(uS[i].x),sin(uS[i].x)), rt = vec2(-d.y,d.x);
    vec2 q = vec2(dot(p,rt), dot(p,d)-1.06-.14*(1.-on));
    q.y += q.x*q.x*.55;
    float w = min(uR*1.02,.25), e = box(q,vec2(w,.15),.075);
    float m = cov(e,px)*on;
    vec3 n = normalize(vec3(rt*q.x*1.6+d*(q.y-.02)*4.,1.));
    vec3 ch = light(p, MOSS*1.5, n, 1.)*(.75+.25*smoothstep(0.,-.05,e));
    ch = mix(ch, light(p,LINEN,vec3(0,0,1),1.)*.62, cov(abs(e+.014)-.0035,px));
    col = mix(col,ch,m);
  }

  // Cloth
  float fold = sin(a*13.+sin(a*3.)*1.7)*.6+sin(a*22.+2.+sin(a*5.))*.4;
  float edge = 1.034+.0022*fold;
  float tm = cov(r-edge,px);
  if(tm>0.){
    vec3 n = vec3(0,0,1);
    vec2 cr = (abs(p)-.37)/.013;
    n.xy += sign(p)*cr*exp(-cr*cr)*.20;                               // pressed creases
    n.xy += vec2(-sin(a),cos(a))*fold*smoothstep(.95,1.04,r)*.34;
    n.xy += normalize(p+1e-4)*smoothstep(.985,1.03,r)*1.1;            // the fall of the cloth
    n.xy += vec2(noise(p*vec2(210.,46.)),noise(p*vec2(46.,210.)))*.11-.055;
    n.xy += (vec2(noise(p*3.1),noise(p*3.1+9.))-.5)*.13;
    n = normalize(n);

    float sh = 1.;
    for(int i=0;i<8;i++){
      float on = uS[i].y; if(on<.01) continue;
      vec2 d = vec2(cos(uS[i].x),sin(uS[i].x)), rt = vec2(-d.y,d.x), c = d*uRs;
      if(length(p-c)>uR*3.4+.25) continue;
      vec2 s = toward(p,.022)-c, q = vec2(dot(s,rt),-dot(s,d))/uR;
      sh *= 1.-.55*on*cov(length(q)-1.,.07);
      sh *= 1.-.45*on*cov(min(box(q-vec2(-1.22,-.13),vec2(.07,.62),.06),box(q-vec2(1.22,-.13),vec2(.06,.62),.06)),.035);
      s = toward(p,.10)-c; q = vec2(dot(s,rt),-dot(s,d))/uR;
      float g = length(q-vec2(.92,1.22));
      sh *= 1.-on*(.30*cov(g-.32,.07)-.34*cov(g-.11,.10));            // glass: a shadow with light inside it
      float lf = 1.-smoothstep(.5,1.,uLift);
      s = toward(p,.07+.22*uLift)-c; q = vec2(dot(s,rt),-dot(s,d))/uR-vec2(0.,-2.1*uLift*uLift);
      sh *= 1.-.62*on*lf*cov(length(q)-1.02-.3*uLift,.10+.3*uLift);
    }
    vec3 alb = LINEN*(.965+.07*noise(p*vec2(300.,60.))*noise(p*vec2(60.,300.)));
    vec3 cl = light(p,alb,n,sh);
    cl *= 1.-.45*smoothstep(1.0,1.045,r);
    col = mix(col,cl,tm);
  }

  // Place settings
  for(int i=0;i<8;i++){
    float on = uS[i].y; if(on<.01) continue;
    vec2 d = vec2(cos(uS[i].x),sin(uS[i].x)), rt = vec2(-d.y,d.x), c = d*uRs;
    vec2 v = p-c; if(length(v)>uR*2.3) continue;
    vec2 q = vec2(dot(v,rt),-dot(v,d))/(uR*(.82+.18*on));
    float w = px/uR, l = length(q);

    // plate
    float m = cov(l-1.,w)*on;
    if(m>0.){
      vec2 dir = (rt*q.x-d*q.y)/max(l,1e-3);
      float s = .85*smoothstep(.60,.65,l)*(1.-smoothstep(.66,.73,l))+.12*smoothstep(.70,.80,l)-1.5*smoothstep(.972,1.,l);
      vec3 n = normalize(vec3(-dir*s,1.));
      vec3 food = pow(texture2D(uDish,q*.5+.5).rgb,vec3(2.2));
      vec3 alb = mix(PORC,TAUPE*1.15,cov(abs(l-.935)-.007,w*.8)*.9);
      float ss = 1.; vec2 k = toward(p,.016)-p; ss -= .35*smoothstep(.0,.05,length(k))*smoothstep(.62,.72,length(q+vec2(dot(k,rt),-dot(k,d))/uR))*(1.-smoothstep(.60,.70,l));
      vec3 pl = light(p,alb*food,n,ss) + mix(WARM,vec3(1.),uDay)*gloss(p,n,120.)*.20*dot(food,vec3(.333));
      col = mix(col,pl,m);
    }

    // fork: handle, neck, four tines
    vec2 f = q-vec2(-1.22,-.13);
    float hw = mix(.046,.024,smoothstep(-.6,.12,f.y));
    float fd = max(abs(f.x)-hw,abs(f.y+.2)-.46);
    float hd = box(f-vec2(0.,.42),vec2(.086,.24),.075);
    float sl = min(min(abs(f.x),abs(f.x-.043)),abs(f.x+.043))-.0105;
    hd = max(hd,-max(sl,.36-f.y));
    fd = min(fd,hd);
    float fm = cov(fd,w*.7)*on;
    if(fm>0.){ vec3 n = normalize(vec3(rt*f.x*9.-d*f.y*.35,1.)); col = mix(col,metal(p,n)*1.05+light(p,vec3(.17,.168,.16),n,1.),fm); }

    // knife
    f = q-vec2(1.22,-.13);
    float kd = box(f+vec2(0.,.33),vec2(.046,.31),.045);
    float bl = max(box(f-vec2(0.,.30),vec2(.058,.36),.05), -f.x-.058+.10*smoothstep(.38,.66,f.y));
    float km = cov(min(kd,bl),w*.7)*on;
    if(km>0.){ vec3 n = normalize(vec3(rt*(f.y<-.02?f.x*11.:(f.x-.03)*5.)-d*.06,1.)); col = mix(col,metal(p,n)*1.05+light(p,vec3(.17,.168,.16),n,1.),km); }

    // wine glass, from above
    f = q-vec2(.92,1.22); l = length(f);
    if(l<.36){
      vec2 dir = (rt*f.x-d*f.y)/max(l,1e-3);
      float g = cov(l-.32,w)*on;
      vec3 wine = light(p,vec3(.74,.64,.36),vec3(0,0,1),1.)*1.12;
      float lvl = .265*smoothstep(0.,1.,uFill);
      col = mix(col,mix(col*.9,wine,.82),cov(l-lvl,w)*on*step(.01,uFill));
      vec3 n = normalize(vec3(dir*mix(.2,2.4,smoothstep(.16,.32,l)),1.));
      col = mix(col,col*.80+metal(p,n)*.14,g);
      col += mix(WARM,vec3(1.),uDay)*(cov(abs(l-.305)-.010,w)*.20+cov(abs(l-.255)-.004,w)*.05*uFill)*on*(.35+.9*gloss(p,normalize(vec3(dir*.75,1.)),14.));
      col += mix(WARM,vec3(1.),uDay)*gloss(p,n,60.)*.55*g;
      col *= 1.-.16*cov(abs(l-.075)-.012,w)*on*(1.-uFill);
    }

    // the host's place card
    if(i==0){
      f = q-vec2(-.20,1.40);
      float cd = box(f,vec2(.62,.205),.006);
      col *= 1.-.28*cov(box(f+vec2(.02,.03),vec2(.62,.205),.02),.05)*(1.-cov(cd,w))*on;
      vec3 ct = pow(texture2D(uCard,f/vec2(1.24,.41)+.5).rgb,vec3(2.2));
      col = mix(col,light(p,ct,normalize(vec3(-d*(f.y>0.?.10:-.05),1.)),1.)*1.1,cov(cd,w)*on);
    }
  }

  // Silver domes, lifted together
  float lf = 1.-smoothstep(.55,1.,uLift);
  if(lf>0.) for(int i=0;i<8;i++){
    float on = uS[i].y; if(on<.01) continue;
    vec2 d = vec2(cos(uS[i].x),sin(uS[i].x)), rt = vec2(-d.y,d.x), v = p-d*uRs;
    float sc = uR*.90*(1.+.45*uLift);
    vec2 q = (vec2(dot(v,rt),-dot(v,d))+vec2(0.,uR*2.1*uLift*uLift))/sc;
    float l = length(q); if(l>1.02) continue;
    float w = px/sc;
    vec2 dir = rt*q.x-d*q.y;
    vec3 n = normalize(vec3(dir*.93,sqrt(max(1.-l*l*.865,0.))));
    if(l>.90) n = normalize(vec3(dir/l*sin((l-.95)*60.)*.75,1.));      // rolled lip
    vec3 m = metal(p,n);
    m *= 1.-.45*cov(abs(l-.895)-.006,w);
    m *= 1.-.55*cov(l-.175,.03);
    if(l<.125) m = metal(p,normalize(vec3(dir/.125,sqrt(max(1.-l*l/.0156,0.))+.02)));
    col = mix(col,m,cov(l-1.,w)*lf*on);
  }

  // The candle
  vec2 f = p-uL; float l = length(f), nt = 1.-uDay;
  vec2 cs = p-uL;
  if(l<.11){
    col = mix(col,metal(p,normalize(vec3(f*mix(5.,-9.,smoothstep(.05,.07,l)),1.))),cov(l-.078,px));
    col = mix(col,mix(vec3(.80,.77,.68),vec3(1.5,1.2,.82),nt*smoothstep(.034,.0,l)),cov(l-.034,px));
    col = mix(col,vec3(.05),cov(l-.004,px)*uDay);
  }
  f.y -= .012; f.y *= .72;
  col += nt*uFl*(vec3(2.4,1.8,1.0)*exp(-dot(f,f)*2600.)+WARM*.20*exp(-l*l*34.)+WARM*.05*exp(-l*3.6));

  col = col*(1.+col*.08)/(1.+col*.24);
  col = pow(max(col,0.),vec3(1./2.2));
  col += (hash(gl_FragCoord.xy+fract(uT))-.5)*.012;
  col = mix(col,vec3(40.,55.,45.)/255.,smoothstep(1.2,1.34,r));         // dissolve into the page
  gl_FragColor = vec4(col,1.);
}`;

  let cv, gl, U, tex = {}, ok = false, visible = false, still = false, raf = 0, last = 0, t = 0, q = 1, slow = 0;
  let cardText = '', want = null, busy = 0;
  const S = { n: 2, day: 0, fill: 0, lift: 0 };                                       // targets
  const C = { day: 0, fill: 0, lift: 0, R: .28, Rs: .65, x: 0, y: 0, seats: [] };     // current values
  const home = { x: 0, y: 0 }, hand = { x: 0, y: 0, on: false };
  for (let i = 0; i < 8; i++) C.seats.push({ a: -Math.PI / 2 + Math.PI * Math.min(i, 2), p: i < 2 ? 1 : 0 });

  const layout = n => {
    let R = .28;
    for (let k = 0; k < 4; k++) R = Math.min(.28, 2 * (1 - R - .075) * Math.sin(Math.PI / Math.max(n, 2)) * .318);
    return { R, Rs: 1 - R - .075 };
  };

  /* Plated food, photographed from above, drawn in plate coordinates on white. */
  const DISH = {
    scallop: { src: 'scallop', cut: [196, 135, 630, 630], r: .74 },
    turbot: { src: 'turbot', cut: [132, 20, 1372, 1040], r: 1.02 },
    terrine: { src: 'terrine', cut: [144, 587, 480, 480], r: .64 },
  };
  const pics = {};
  function plate(k) {
    return pics[k] ??= new Promise((res, rej) => {
      const im = new Image(); im.onload = () => {
        const d = DISH[k], c = document.createElement('canvas'), N = 512; c.width = c.height = N;
        const x = c.getContext('2d'), s = N * d.r;
        x.imageSmoothingQuality = 'high';
        x.drawImage(im, ...d.cut, (N - s) / 2, (N - s) / 2, s, s);
        x.globalCompositeOperation = 'destination-in';
        const g = x.createRadialGradient(N / 2, N / 2, s * .40, N / 2, N / 2, s * .5);
        g.addColorStop(0, '#000'); g.addColorStop(1, d.r > 1 ? '#000' : 'transparent');
        x.fillStyle = g; x.fillRect(0, 0, N, N);
        x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#fff'; x.fillRect(0, 0, N, N);
        res(c);
      }; im.onerror = rej; im.src = `assets/img/dish-${DISH[k].src}-1500.webp`;
    });
  }
  function upload(name, unit, src) {
    tex[name] ??= gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex[name]);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  function card(text) {
    if (!ok) return;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    const x = c.getContext('2d'); x.scale(1, 512 / 338);
    x.fillStyle = '#FAF8F2'; x.fillRect(0, 0, 1024, 338);
    x.fillStyle = '#28372D'; x.textAlign = 'center'; x.textBaseline = 'middle';
    let s = 190; do { x.font = `italic ${s}px Playfair, Georgia, serif`; s -= 8; } while (x.measureText(text).width > 900 && s > 50);
    x.fillText(text, 512, 176); x.strokeStyle = x.fillStyle; x.lineWidth = 3.5; x.strokeText(text, 512, 176);
    upload('card', 1, c);
  }

  function init() {
    gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return false;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
    U = {}; for (const n of ['uRes', 'uL', 'uS', 'uT', 'uDay', 'uFl', 'uR', 'uRs', 'uLift', 'uFill', 'uDish', 'uCard']) U[n] = gl.getUniformLocation(pr, n);
    gl.uniform1i(U.uDish, 0); gl.uniform1i(U.uCard, 1);
    const w = document.createElement('canvas'); w.width = w.height = 2; const x = w.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 2, 2);
    tex = {}; upload('dish', 0, w); upload('card', 1, w);
    ok = true;
    (document.fonts?.load('italic 100px Playfair') ?? Promise.resolve()).then(() => card(cardText));
    return true;
  }

  function draw() {
    const px = Math.max(2, Math.min(1400, Math.round(cv.clientWidth * Math.min(devicePixelRatio || 1, 2) * q)));
    if (cv.width !== px) cv.width = cv.height = px;
    gl.viewport(0, 0, px, px);
    gl.uniform2f(U.uRes, px, px); gl.uniform2f(U.uL, C.x, C.y); gl.uniform1f(U.uT, t % 100);
    gl.uniform1f(U.uDay, C.day); gl.uniform1f(U.uR, C.R); gl.uniform1f(U.uRs, C.Rs); gl.uniform1f(U.uLift, C.lift); gl.uniform1f(U.uFill, C.fill);
    gl.uniform1f(U.uFl, still ? 1 : 1 + .035 * Math.sin(t * 7.3) * Math.sin(t * 2.9) + .025 * Math.sin(t * 13.7 + 1));
    gl.uniform2fv(U.uS, new Float32Array(C.seats.flatMap(s => [s.a, s.p])));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function step(dt) {
    const to = (a, b, k) => Math.abs(b - a) < 1e-4 ? b : a + (b - a) * (still ? 1 : 1 - Math.exp(-k * dt));
    const g = layout(S.n);
    C.day = to(C.day, S.day, 2.2); C.fill = to(C.fill, S.fill, 1.6); C.R = to(C.R, g.R, 4.5); C.Rs = to(C.Rs, g.Rs, 4.5);
    const sp = dt / 1.25;
    C.lift = still ? S.lift : C.lift < S.lift ? Math.min(S.lift, C.lift + sp) : Math.max(S.lift, C.lift - sp * 1.35);
    C.seats.forEach((s, i) => {
      // Seated guests shuffle round; a new place appears at its own seat; a leaving one fades where it is.
      if (i < S.n) { const a = -Math.PI / 2 + Math.PI * 2 * i / S.n; s.a = s.p < .02 ? a : to(s.a, a, 4.5); }
      s.p = to(s.p, i < S.n ? 1 : 0, i < S.n ? 4 : 9);
    });
    const tx = hand.on ? hand.x : home.x + (still ? 0 : .035 * Math.sin(t * .5)), ty = hand.on ? hand.y : home.y + (still ? 0 : .03 * Math.cos(t * .37));
    C.x = to(C.x, tx, 7); C.y = to(C.y, ty, 7);
  }
  const ease = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;

  function loop(now) {
    raf = 0; if (!ok || !visible) return;
    const gap = (now - (last || now)) / 1000, dt = Math.max(0, Math.min(1, gap));   // real time, so a slow device still finishes on cue
    // Candle flicker needs no more than 30 frames a second; movement gets all of them.
    const moving = hand.on || C.lift !== S.lift || Math.abs(C.day - S.day) > .002 || Math.abs(C.R - layout(S.n).R) > .0005 || C.seats.some((s, i) => Math.abs(s.p - (i < S.n ? 1 : 0)) > .002);
    if (!moving && now - last < 30) { raf = requestAnimationFrame(loop); return; }
    last = now; t += dt; step(dt);
    const raw = C.lift; C.lift = ease(raw); draw(); C.lift = raw;
    if (moving && gap > .03 && gap < .2) { if (++slow > 12 && q > .55) { q *= .82; slow = 0; } } else if (slow > 0) slow -= .5;   // ease off on slower machines
    if (!still) raf = requestAnimationFrame(loop);
  }
  const wake = () => {
    if (!ok || !visible) return;
    if (still) { step(1); draw(); } else if (!raf) { last = performance.now() - 31; raf = requestAnimationFrame(loop); }
  };

  return {
    mount(canvas, host) {
      cv = canvas;
      const point = e => {
        const b = cv.getBoundingClientRect(); let x = ((e.clientX - b.left) / b.width - .5) * 2.72, y = -((e.clientY - b.top) / b.height - .5) * 2.72;
        const l = Math.hypot(x, y), m = .94; if (l > m) { x *= m / l; y *= m / l; }
        Object.assign(hand, { x, y, on: true }); wake();
      };
      host.addEventListener('pointermove', point);
      host.addEventListener('pointerleave', () => { hand.on = false; wake(); });
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); ok = false; });
      cv.addEventListener('webglcontextrestored', () => { init(); if (want) this.show(want); wake(); });
      let tried = false;
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !tried) {
          tried = true;
          try { init(); } catch (err) { console.warn('Table scene unavailable:', err.message); ok = false; }
          host.classList.toggle('flat', !ok);
        }
        visible = e.isIntersecting; wake();
      }, { rootMargin: '300px' }).observe(host);
      new ResizeObserver(wake).observe(cv);
    },
    set({ guests, day, name, done }) {
      S.n = Math.max(1, Math.min(8, guests)); S.day = day ? 1 : 0; S.fill = done ? 1 : 0;
      const c = (name || '').trim().slice(0, 28) || 'Marchal';
      if (c !== cardText) { cardText = c; card(c); }
      wake();
    },
    async show(k) { want = k; const c = await plate(k); if (ok && want === k) { upload('dish', 0, c); wake(); } },
    /* Domes down, plates changed out of sight, domes up together. */
    async serve(k) {
      const id = ++busy, down = ok && visible && C.lift > .02 && !still;
      plate(k).catch(() => {});
      S.lift = 0; wake();
      if (down) await new Promise(r => setTimeout(r, 1050));
      if (id !== busy) return;
      await this.show(k).catch(() => {});
      if (!still && ok) await new Promise(r => setTimeout(r, 120));
      if (id === busy) { S.lift = 1; wake(); }
    },
    motion(off) { still = off; wake(); },
    get ready() { return ok; },
    frame() { if (ok) { step(1); draw(); } return cv; },
  };
})();
