/* Hayalî 3B karakterler: şekiller formülle modellenir, ışıkla bir kez çizilir, sonra resim olarak kullanılır. */
const MODEL = (() => {
  const c3 = h => 'vec3(' + [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2).toFixed(4)).join(',') + ')', F = v => (+v).toFixed(4);
  // sac: 0 uzun 1 küt 2 kısa kabarık 3 yana taralı 4 dalgalı 5 seyrek kır 6 atkuyruğu; giy: 0 V yaka 1 yuvarlak 2 ceket 3 balıkçı/kazak 4 hırka 5 önlük
  const K = {
    elif: { ad: 'Elif', k: 1, sac: 0, ten: '#e3a987', sr: '#3d2013', goz: '#6b4322', dud: '#b0444d', jw: .55, cw: .19, giy: 0, g1: '#7d1f36', g2: '#7d1f36', zin: 1 },
    defne: { ad: 'Defne', k: 1, sac: 1, ten: '#f0bfa0', sr: '#a56a2c', goz: '#4d7f9c', dud: '#c4565c', jw: .57, cw: .2, giy: 1, g1: '#1f5e6b', g2: '#1f5e6b' },
    nermin: { ad: 'Nermin', k: 1, sac: 2, ten: '#e6b194', sr: '#b9b4ae', goz: '#5b7060', dud: '#a94f52', jw: .59, cw: .22, giy: 4, g1: '#4b4580', g2: '#e9e2d8', gz: '#6b2620', yas: 1, inci: 1 },
    kerem: { ad: 'Kerem', k: 0, sac: 3, ten: '#d39770', sr: '#22150e', goz: '#4a2c17', dud: '#a5604f', jw: .64, cw: .27, giy: 2, g1: '#22365a', g2: '#eef1f6', sak: 1 },
    mert: { ad: 'Mert', k: 0, sac: 4, ten: '#e8b08c', sr: '#46280f', goz: '#4a6340', dud: '#b86c60', jw: .61, cw: .24, giy: 3, g1: '#4b6144', g2: '#4b6144', sak: .35 },
    orhan: { ad: 'Orhan', k: 0, sac: 5, ten: '#dba083', sr: '#c6c2bc', goz: '#4f6675', dud: '#a4655a', jw: .66, cw: .28, giy: 4, g1: '#6a4a30', g2: '#dfe8f2', gz: '#1d1d20', yas: 1.2, biy: 1 },
    cemil: { ad: 'Cemil', k: 0, sac: 5, ten: '#cf9672', sr: '#8b8680', goz: '#4a3320', dud: '#9c5c4e', jw: .66, cw: .27, giy: 2, g1: '#4d4a44', g2: '#c9d3c4', yas: 1, biy: 1, kas: '#5b5348' },
    zeynep: { ad: 'Zeynep', k: 1, sac: 6, ten: '#d9a07c', sr: '#1c110c', goz: '#3f2614', dud: '#b34a50', jw: .56, cw: .19, giy: 1, g1: '#d79a2b', g2: '#d79a2b' },
    deniz: { ad: 'Deniz', k: 0, sac: 4, ten: '#eab692', sr: '#8a5526', goz: '#4a6f8c', dud: '#bb7064', jw: .59, cw: .22, giy: 3, g1: '#b5482f', g2: '#b5482f' },
    hasan: { ad: 'Hasan', k: 0, sac: 3, ten: '#c98d66', sr: '#1d1410', goz: '#3d2615', dud: '#9c594a', jw: .65, cw: .27, giy: 5, g1: '#f0ede6', g2: '#8c2323', biy: 1, tep: 1 }
  };
  // sm ağız kavsi, op açıklık, mw genişlik, lid göz açıklığı, gx/gy bakış, by/ba kaş, ya/pi/ro baş dönüşü
  const H = {
    sakin: { sm: .30, op: 0, mw: 1, lid: 1, gx: 0, gy: .07, by: -.03, ba: 0, ya: 0, pi: .02, ro: 0 },
    dusun: { sm: -.05, op: 0, mw: .84, lid: .74, gx: .2, gy: -.34, by: .035, ba: -.1, ya: .24, pi: .16, ro: .09 },
    sevin: { sm: .62, op: 1, mw: 1.12, lid: .9, gx: .12, gy: .10, by: .05, ba: -.05, ya: -.14, pi: -.07, ro: -.06 },
    uzul: { sm: -.75, op: 0, mw: .9, lid: .72, gx: -.05, gy: -.3, by: .0, ba: .34, ya: -.1, pi: .14, ro: .05 },
    kirp: { sm: .28, op: 0, mw: 1, lid: -.12, gx: 0, gy: .07, by: -.01, ba: 0, ya: 0, pi: .02, ro: 0 },
    yuru: { sm: .25, op: 0, mw: 1, lid: .95, gx: 0, gy: -.05, by: 0, ba: 0, ya: 1.0, pi: .03, ro: 0, bya: .95, dik: 1 },
    izle: { sm: .26, op: 0, mw: .95, lid: .8, gx: 0, gy: -.36, by: .02, ba: 0, ya: .12, pi: .2, ro: .05, bya: .1, dik: 1 },
    don: { sm: .25, op: 0, mw: 1, lid: .9, gx: 0, gy: -.15, by: 0, ba: 0, ya: .5, pi: .1, ro: .02, bya: .55, dik: 1 },
    izkirp: { sm: .26, op: 0, mw: .95, lid: -.12, gx: 0, gy: -.36, by: .0, ba: 0, ya: .12, pi: .2, ro: .05, bya: .1, dik: 1 },
    gul: { sm: .6, op: 1, mw: 1.1, lid: .85, gx: 0, gy: -.1, by: .05, ba: 0, ya: .2, pi: .1, ro: -.05, bya: .1, dik: 1 }
  };
  const ORTAK = `#version 300 es
precision highp float; precision highp int; out vec4 O; uniform vec2 res; uniform vec2 jit;
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.55+ns(p*2.1+3.)*.28+ns(p*4.3+7.)*.17;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float el(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-4);}
float cap(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(ra,rb,h);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 tone(vec3 c){c*=1.0;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
`;
  const HU = k => h => [h.sm, h.op, h.mw * (k.k ? .94 : 1), h.lid, h.gx, h.gy, h.by, h.ba, h.ya, h.pi, h.ro, h.bya || h.ya * .18];
  function kod(kim, hal) {
    const k = K[kim], S = k.sac, G = k.giy, bw = k.k ? .84 : 1, D = H[hal].dik ? 1 : 0;
    const top = v => `#define ${v}\n`;
    return ORTAK + `
const float JW=${F(k.jw)},CW=${F(k.cw)},BW=${F(bw)},SAK=${F(k.sak || 0)},YAS=${F(k.yas || 0)},KD=${F(k.k)};
const vec3 TEN=${c3(k.ten)},SAC=${c3(k.sr)},GOZ=${c3(k.goz)},DUD=${c3(k.dud)},G1=${c3(k.g1)},G2=${c3(k.g2)};
uniform float hu[12];
#define SM hu[0]
#define OP hu[1]
#define MW hu[2]
#define LID hu[3]
#define BY hu[6]
#define BA hu[7]
#define SACT ${S}
#define GIY ${G}
#define DIK ${D}
${k.gz ? top('GZ') + `const vec3 GZR=${c3(k.gz)};` : ''}
${k.biy ? top('BIY') : ''}${k.kas ? top('KASKET') + `const vec3 KSR=${c3(k.kas)};` : ''}
${k.inci ? top('INCI') : ''}${k.zin ? top('ZIN') : ''}${k.tep && D ? top('TEP') : ''}
bool ince=false; vec3 PB=vec3(0,-1.05,-.15);
vec3 bas(vec3 p){vec3 q=p-PB;q.xz=rot(-hu[8])*q.xz;q.yz=rot(-hu[9])*q.yz;q.xy=rot(hu[10])*q.xy;return q+PB;}
vec3 govde(vec3 p){vec3 q=p-vec3(0,.17,0);q.xz=rot(-hu[11])*q.xz;return q;}
const vec3 EC=vec3(.315,.07,.565);
vec3 agz(vec3 q){float x2=q.x*q.x;return vec3(q.x,q.y-(SM+.42)*x2*(1.-x2*1.2),q.z+.85*x2);}
float yuz(vec3 q){
  vec3 s=vec3(abs(q.x),q.yz);
  float d=el(q-vec3(0,.28,-.12),vec3(.79,.87,.92));
  d=smin(d,el(q-vec3(0,-.40,.14),vec3(JW,.60,.60)),.32);
  d=smin(d,length(s-vec3(.40,-.20,.42))-(.235+max(SM-.3,0.)*.09),.24);
  d=smin(d,el(q-vec3(0,-.86,.45),vec3(CW,.14,.16)),.2);
  d=smin(d,cap(s,vec3(.13,.33,.74),vec3(.52,.30,.55),mix(.075,.045,KD),.05),.13);
  d=smax(d,-(length(s-vec3(.32,.08,.98))-.225),.17);
  d=smin(d,cap(q,vec3(0,.17,.735),vec3(0,-.10,.875),.056,.078),.12);
  d=smin(d,el(q-vec3(0,-.150,.885),vec3(mix(.122,.102,KD),.092,.115)),.09);
  d=smin(d,el(s-vec3(mix(.118,.098,KD),-.178,.815),vec3(.055,.056,.09)),.05);
  d=smax(d,-el(s-vec3(.060,-.243,.890),vec3(.024,.018,.045)),.02);
  d=smin(d,cap(s,vec3(.034,-.30,.775),vec3(.044,-.42,.79),.02,.02),.10);
  vec3 m=agz(q);
  d=smin(d,el(m-vec3(0,-.60,.70),vec3(.33,.19,.15)),.12);
  float ac=OP*.055;
  d=smin(d,el(vec3(abs(m.x)-.075,m.yz)-vec3(0,-.506+ac*.6,.838),vec3(.17*MW,.036+.008*KD,.05)),.035);
  d=smin(d,el(m-vec3(0,-.584-ac*1.35,.835),vec3(.185*MW,.043+.007*KD,.056)),.04);
  d=smax(d,-el(m-vec3(0,-.538-ac*.55,.93),vec3(.275*MW,.0035+ac*1.05,.16)),.018);
  d=smax(d,-(length(vec3(s.x,m.y,q.z)-vec3(.275*MW,-.538,.80))-.022),.05);
  float ya=length(vec2(s.x-.27-.12*(-.32-q.y),0.))-.018; // yanak çizgisi
  d=smax(d,-(cap(s,vec3(.17,-.27,.90),vec3(.345*MW,-.55+SM*.1,.79),.010,.010)-.006*(YAS+max(SM-.3,0.)*2.)+.012),.085+.03*YAS);
  d=smin(d,el(s-vec3(.80,-.02,-.08),vec3(.075,.21,.135)),.05);
  d=smax(d,-el(s-vec3(.885,.0,-.03),vec3(.04,.13,.07)),.04);
  // göz kapakları
  vec3 e=s-EC;e.xy=rot(-.07)*e.xy;float u=mix(-.42,.40,LID),l=mix(-.40,-.41,LID);
  float r=length(e);
  float up=max(r-.232,-(e.y*cos(u)-e.z*sin(u)));up=max(up,-(e.z+.02));
  float lo=max(r-.226,e.y*cos(l)-e.z*sin(l));lo=max(lo,-(e.z+.02));
  d=smin(d,up,.022);d=smin(d,lo,.03);
  if(ince){
    d+=(ns(q*70.)-.5)*.0022+(ns(q*33.)-.5)*.0022;
    float al=smoothstep(.36,.5,q.y)*smoothstep(.95,.7,q.y);d+=YAS*al*.007*sin(q.y*62.+ns(vec3(q.x*4.,1.,2.))*3.);
    float kz=smoothstep(.2,.02,length(s.xy-vec2(.64,.08)));d+=YAS*kz*.006*sin(atan(s.y-.07,s.x-.45)*26.);
    d+=YAS*.004*smoothstep(.10,.0,abs(length(s.xy-vec2(.315,.09))-.27))*step(s.y,.0)*sin(length(s.xy-vec2(.315,.09))*95.);
  }
  return d;}
float sacd(vec3 q){
  vec3 s=vec3(abs(q.x),q.yz);float d,u=atan(q.z+.22,abs(q.x)+.12)*sign(q.x+.0001);
#if SACT==0
  d=el(q-vec3(0,.33,-.17),vec3(.90,.95,1.0));
  d=smax(d,-el(q-vec3(0,-.14,1.02),vec3(.70,1.05,.80)),.10);
  float dal=.05*sin(q.y*5.+1.)*smoothstep(.1,-.6,q.y);
  vec3 w=vec3(s.x-dal,s.yz);
  d=smin(d,cap(w,vec3(.70,.55,.12),vec3(.80,-.25,.10),.20,.20),.16);d=smin(d,cap(w,vec3(.80,-.25,.10),vec3(.70,-1.55,.42),.20,.21),.14);
  d=smin(d,cap(w,vec3(.70,-1.55,.42),vec3(.62,-2.15,.55),.21,.07),.14);
  d=smin(d,el(q-vec3(0,-.75,-.55),vec3(.82,1.25,.36)),.2);
  d=smax(d,-(cap(q,vec3(.06,1.35,-.2),vec3(.06,1.12,.62),.0,.0)-.055),.09);
#elif SACT==1
  d=el(q-vec3(0,.34,-.17),vec3(.92,.96,1.01));
  d=smax(d,-el(q-vec3(-.03,-.26,1.02),vec3(.70,1.05,.78)),.10);
  d=smin(d,cap(s,vec3(.72,.5,.10),vec3(.84,-.25,.10),.20,.23),.18);d=smin(d,cap(s,vec3(.84,-.25,.10),vec3(.70,-.98,.26),.23,.21),.16);d=smax(d,-(q.y+.80+.10*q.z),.09);
  d=smin(d,el(q-vec3(0,-.35,-.5),vec3(.84,.72,.42)),.2);
  d=smin(d,cap(q,vec3(-.26,1.12,.40),vec3(.60,.62,.55),.09,.13),.14);d=smin(d,cap(q,vec3(-.26,1.10,.42),vec3(-.66,.55,.45),.08,.10),.12);
#elif SACT==2
  float kb=.055*(ns(q*4.2+2.)-.5)*2.;
  d=el(q-vec3(0,.38,-.16),vec3(.97,1.0,1.03))+kb;
  d=smax(d,-el(q-vec3(0,-.33,1.02),vec3(.72,.97,.78)),.12);
  d=smax(d,-(q.y+.30+.25*q.z),.16);
  d=smin(d,cap(q,vec3(-.35,1.02,.55),vec3(.5,.80,.62),.13,.16)+kb,.16);d=smin(d,cap(q,vec3(-.35,1.0,.52),vec3(-.68,.55,.42),.13,.12)+kb,.16);
#elif SACT==3
  d=el(q-vec3(0,.33,-.16),vec3(.845,.89,.965));
  d=smax(d,-el(q-vec3(0,-.27,1.0),vec3(.77,1.02,.77)),.05);
  d=smax(d,-(q.y+.02+.55*(q.z+.1)+.35*smoothstep(.2,-.6,q.z)*-1.),.05);
  d=smin(d,el(q-vec3(.03,1.03,.22),vec3(.60,.22,.58)),.2);d=smin(d,cap(q,vec3(-.42,.92,.52),vec3(.45,1.02,.50),.14,.17),.14);
  d=smin(d,cap(s,vec3(.775,.32,.18),vec3(.765,-.02,.16),.05,.03),.06);
#elif SACT==4
  float kv=.10*(ns(q*3.1+vec3(1.,4.,2.))-.5)*2.;
  d=el(q-vec3(0,.38,-.16),vec3(.90,.93,.99))+kv*.6;
  d=smax(d,-el(q-vec3(0,-.29,1.0),vec3(.76,.99,.77)),.07);
  d=smax(d,-(q.y-.02+.45*(q.z+.1)),.08);
  d=smin(d,cap(q,vec3(-.52,.90,.45),vec3(.10,1.00,.62),.16,.18)+kv,.16);d=smin(d,cap(q,vec3(.10,1.00,.62),vec3(.62,.80,.46),.18,.15)+kv,.16);
  d=smin(d,cap(q,vec3(-.30,.98,.72),vec3(-.06,.70,.80),.11,.05)+kv*.5,.08);d=smin(d,el(q-vec3(0,1.02,.05),vec3(.68,.24,.62))+kv,.2);
  d=smin(d,cap(s,vec3(.785,.34,.14),vec3(.77,.02,.14),.055,.03),.06);
#elif SACT==5
  d=el(q-vec3(0,.31,-.17),vec3(.845,.885,.955));
  d=smax(d,-el(q-vec3(0,-.16,1.02),vec3(.78,1.02,.92)),.09);
  d=smax(d,-(q.y+.02+.55*(q.z+.1)),.05);
  d=smin(d,cap(s,vec3(.79,.36,.10),vec3(.775,.0,.10),.055,.03),.07);
#else
  d=el(q-vec3(0,.32,-.16),vec3(.86,.91,.97));
  d=smax(d,-el(q-vec3(0,-.24,1.0),vec3(.77,1.02,.78)),.06);
  d=smax(d,-(q.y+.05+.6*(q.z+.1)),.06);
  d=smin(d,length(q-vec3(0,.55,-1.12))-.17,.1);d=smin(d,cap(q,vec3(.05,.55,-1.2),vec3(.42,-.7,-1.0),.24,.17),.12);d=smin(d,cap(q,vec3(.42,-.7,-1.0),vec3(.62,-1.5,-.5),.17,.05),.12);
  d=smin(d,cap(s,vec3(.70,.50,.20),vec3(.80,-.30,.20),.07,.02),.12);
#endif
  // tutamlar ve teller
#if SACT==3 || SACT==5 || SACT==6
  float c=q.x*(1.-.25*q.z)+.04*sin(q.z*5.);
  if(abs(q.x)>.66)c=q.y*.9+q.z*.35;
#else
  float c=u*.62;
#endif
  float wr=ns(vec3(c*4.,q.y*.9,q.z*.7));
  d+=.011*sin(c*26.+wr*4.)+.006*sin(c*61.+wr*7.);
  if(ince)d+=.0042*sin(c*118.+wr*9.)+.0050*(ns(vec3(c*95.,q.y*2.2,q.z*2.2))-.5)+.0036*(ns(vec3(c*210.,q.y*3.,q.z*3.))-.5);
  return d;}
float govd(vec3 b){vec3 s=vec3(abs(b.x),b.yz);
  float d=el(b-vec3(0,-2.85,-.2),vec3(.98*BW,1.35,.56));
  d=smin(d,length(s-vec3(.97*BW,-1.93,-.2))-.34,.34);d=smin(d,cap(s,vec3(.16,-1.32,-.26),vec3(.86*BW,-1.80,-.22),.17,.20),.24);
  d=smin(d,el(b-vec3(0,-2.38,.13),vec3(.74*BW,.50,.32+.05*KD)),.26);
  return d;}
vec2 kol(vec3 b){vec3 s=vec3(abs(b.x),b.yz);
#if DIK==1
  float d=cap(s,vec3(.93*BW,-1.95,-.2),vec3(1.10*BW,-3.05,-.18),.30,.23);
#ifdef TEP
  if(b.x<0.){d=min(d,smin(cap(s,vec3(1.10*BW,-2.75,-.15),vec3(.95,-2.75,.95),.22,.15),d,.1));}else
#endif
  d=smin(d,cap(s,vec3(1.10*BW,-3.05,-.18),vec3(1.05*BW,-4.3,.05),.23,.17),.08);
#else
  float d=cap(s,vec3(.93*BW,-1.95,-.2),vec3(1.22*BW,-3.0,.12),.30,.235);
  d=smin(d,cap(s,vec3(1.22*BW,-3.0,.12),vec3(.50,-3.30,1.12),.235,.165),.09);
#endif
  return vec2(d,1.);}
float eld(vec3 b){vec3 s=vec3(abs(b.x),b.yz);
#if DIK==1
#ifdef TEP
  vec3 t=vec3(-b.x,b.yz)-vec3(.92,-2.72,1.22);return smin(el(t,vec3(.17,.075,.2)),cap(vec3(-b.x,b.yz),vec3(.95,-2.75,.95),vec3(.92,-2.73,1.15),.10,.10),.05);
#else
  return 9.;
#endif
#else
  float d=el(s-vec3(.30,-3.33,1.27),vec3(.20,.10,.155));d=smin(d,cap(s,vec3(.46,-3.31,1.15),vec3(.34,-3.33,1.24),.115,.115),.06);
  vec3 f=b;f.x=abs(b.x);
  for(int i=0;i<4;i++){float z=1.16+float(i)*.082;d=smin(d,cap(f,vec3(.20,-3.27-float(i)*.018,z),vec3(.045,-3.30-float(i)*.02,z+.02),.052,.046),.022);}
  d=smin(d,cap(f,vec3(.30,-3.25,1.10),vec3(.09,-3.19,1.12),.055,.046),.03);
  return d;
#endif
}
float vk(vec3 b,float y0,float sl){return (abs(b.x)-(b.y-y0)*sl)/sqrt(1.+sl*sl);}
float yakad(vec3 b,float gv,float hb){float x=abs(b.x);vec2 p=vec2(x,b.y);
  float dik=max(max(abs(hb-.05)-.020,abs(b.y+1.47-.10*b.z)-.17),-max(vk(b,-1.72,.75),-b.z));
  float tr=max(max(dot(p-vec2(.10,-1.60),normalize(vec2(-.30,-.17))),dot(p-vec2(.42,-1.46),normalize(vec2(.44,-.13)))),dot(p-vec2(.10,-1.60),normalize(vec2(-.14,.32))));
  float kn=max(max(abs(min(gv,hb+.02)-.085)-.020,tr),-b.z+.1);return min(dik,kn);}
#ifdef KASKET
float ksk(vec3 q){vec3 t=q;t.yz=rot(-.16)*t.yz;float d=el(t-vec3(0,.74,-.02),vec3(.98,.36,1.08));d=smin(d,el(t-vec3(0,.92,.12),vec3(.86,.26,.92)),.1);d=smax(d,-(t.y-.60),.04);
 float br=max(el(t-vec3(0,.60,.70),vec3(.66,.09,.56)),-(t.z-.55));d=smin(d,br,.03);if(ince)d+=.003*sin(t.x*120.)*sin(t.z*120.);return d;}
#endif
#ifdef TEP
vec2 teps(vec3 b){vec3 t=b-vec3(-.86,-2.60,1.30);float d=max(length(t.xz)-.52,abs(t.y)-.018)-.008;d=min(d,length(vec2(length(t.xz)-.52,t.y-.03))-.026);vec2 r=vec2(d,20.);
 for(int i=0;i<3;i++){float a=float(i)*2.09+.5;vec3 g=t-vec3(cos(a)*.25,.0,sin(a)*.25);float tb=max(length(g.xz)-.15,abs(g.y-.035)-.008)-.006;if(tb<r.x)r=vec2(tb,21.);
  float y=g.y-.05;float w=.075+.028*cos((y-.02)*14.)+.03*smoothstep(.2,.32,y);float c=max(length(g.xz)-w,abs(y-.155)-.155)*.6;if(c<r.x)r=vec2(c,y<.235?22.:23.);}
 return r;}
#endif
vec2 kr;
void mn(inout vec2 r,float d,float m){if(d<r.x)r=vec2(d,m);}
vec2 map(vec3 p){
  vec3 q=bas(p),b=govde(p),s=vec3(abs(q.x),q.yz);vec2 r=vec2(1e3,0.);
  float f=length(q-vec3(0,-.02,0))-1.18;bool yk=f<.30;float ten=yk?yuz(q):f;
  float gv=govd(b);
  vec3 nb=mix(b,q,smoothstep(-1.5,-.8,p.y));
  float boy=cap(nb,vec3(0,-.62,-.10),vec3(0,-1.65,-.24),mix(.385,.30,KD),mix(.42,.33,KD));
  boy=smin(boy,cap(vec3(abs(nb.x),nb.yz),vec3(.30,-.6,-.1),vec3(.10,-1.62,.10),.045,.03),.18);
  float hb=boy;boy=smin(boy,gv+.02,.16);float sil=cap(b,vec3(0,-1.0,-.18),vec3(0,-2.0,.10),mix(.47,.44,KD),mix(.47,.50,KD));
  ten=smin(ten,boy,.09);mn(r,ten,1.);
  // gözler
  vec3 e=s-EC;if(yk){float g=length(e)-.212;mn(r,g,2.);
  // diş
  if(OP>.5){vec3 m=agz(q);float di=el(m-vec3(0,-.525,.755),vec3(.245*MW,.055,.075));if(ince)di+=.004*smoothstep(.012,.0,abs(fract(m.x*10.5+.5)-.5)/10.5);mn(r,di,3.);mn(r,el(m-vec3(0,-.62,.70),vec3(.2,.06,.10)),4.);}
  // kaş
  {vec3 k=s-vec3(.0,.365+BY,.0);float t=clamp((s.x-.12)/.46,0.,1.);float y=.060*sin(t*2.6)+.050*(1.-t)-.02*t+BA*(.5-t)*.30;float z=.80-.62*s.x*s.x-.05*t;float ka=mix(.050,.030,KD)*(1.-.68*t)*smoothstep(-.03,.16,t+.02);float d=max(length(vec2(k.y-y,max(max(.10-s.x,s.x-.61),0.)))-ka,abs(ten-.004)-.022);d=max(d,-q.z);
   if(ince)d+=.007*sin((s.x*1.3+k.y*1.2)*160.)+.004*sin(s.x*330.-k.y*90.);mn(r,d*.8,5.);}}
  float sb=el(q-vec3(0,-.28,-.2),vec3(1.32,2.15,1.45));float sc=sb<.3?sacd(q):sb;
#ifdef KASKET
  sc=max(sc,q.y-.62);mn(r,ksk(q),12.);
#endif
  mn(r,sc*.75,6.);
  // kirpik
  if(yk){float u=mix(-.42,.40,LID);vec3 w=e;w.xy=rot(-.07)*w.xy;float y=w.y*cos(u)-w.z*sin(u);float d=max(length(vec2(length(w)-.232,y+.004))-mix(.008,.0135,KD),-(w.z-.0));if(KD>.5){d=min(d,cap(w,vec3(.165,sin(u)*.18+.012,.155*cos(u)),vec3(.245,sin(u)*.2+.055,.12),.011,.003));}mn(r,d,7.);}
#ifdef BIY
  if(yk){vec3 m=vec3(s.x,q.y,q.z);float t=clamp(s.x/.36,0.,1.);float d=length(vec2(m.y-(-.405-.10*t*t-SM*-.10*t*t),(m.z-(.885-.75*s.x*s.x))*.8))-.062*(1.-.72*t*t);d=max(d,s.x-.37);if(ince)d+=.008*sin(s.x*120.+q.y*150.)+.005*sin(s.x*260.-q.y*60.);mn(r,d*.75,8.);}
#endif
  if(yk&&SAK>.6){float mk=smoothstep(.0,.12,mix(-.33,mix(-.44,.02,smoothstep(.36,.70,s.x)),smoothstep(.22,.36,s.x))-q.y)*smoothstep(-1.12,-.86,q.y)*smoothstep(.80,.74,s.x);vec3 m=agz(q);float ag=smoothstep(.0,.07,length((m.xy-vec2(0,-.555))/vec2(.29*MW,.105))-1.);float d=ten-.052*SAK*mk*ag+.016*(1.-mk*ag);if(q.y>-1.2&&q.z>-.12){if(ince)d+=.013*(ns(vec3(q.x*42.,q.y*17.,q.z*42.))-.5)+.008*(ns(q*vec3(95,40,95))-.5);mn(r,(d+.010)*.9,8.);}}
#ifdef GZ
  if(yk){vec3 c=s-vec3(.325,.055,.885);c.z+=.45*max(s.x-.3,0.)*max(s.x-.3,0.)*2.;vec2 a=abs(c.xy)-vec2(.225,.165)+.11;float o=length(max(a,0.))+min(max(a.x,a.y),0.)-.11;float d=length(vec2(o,c.z))-.021;d=min(d,cap(s,vec3(.545,.10,.83),vec3(.84,.08,-.05),.018,.018));vec3 kp=q-vec3(0,.085,.95);d=min(d,length(vec2(length(kp.xy*vec2(1.,1.4)-vec2(0,-.07))-.10,kp.z*1.))-.017+step(kp.y,-.02)*1.);mn(r,d,9.);}
#endif
  // giysi
  if(p.y>-.72){mn(r,p.y+.95,10.);return r;}
  vec2 ko=kol(b);float kum=ince?.004*(fb(b*vec3(60.,60.,60.))-.5):0.;
  float kiv=.022*sin(b.y*7.+fb(b*2.2)*7.+abs(b.x)*3.)*smoothstep(-1.7,-2.4,b.y);
  float gy=smin(gv-.045,ko.x-.015,.12)+kiv*.7;
  float bc=length(vec2(length(vec2(b.x,(b.z+.10)*1.05))-mix(.53,.44,KD),b.y+1.50-.18*b.z));
#if GIY==0
  gy=smax(gy,-max(vk(b,-2.32,.42),-b.z),.03);gy=smax(gy,-(sil+.07),.03);if(ince)gy+=kum+.0025*sin(b.x*110.);
  mn(r,gy,10.);float kn=abs(vk(b,-2.32,.42));float kz=max(max(kn-.028,abs(gv-.05)-.028),max(-b.z,-(sil+.05)));mn(r,kz*.8,10.);
  {vec3 z=b;float y=-1.62-.40*sqrt(max(0.,1.-pow(abs(b.x)/.36,2.)));}
#elif GIY==1
  gy=smax(gy,-sil,.04);if(ince)gy+=kum;mn(r,gy,10.);mn(r,max(abs(gv-.055)-.032,abs(sil-.02)-.05)*.8,14.);
#elif GIY==2
  {float gm=gv-.045;gm=smax(gm,-max(vk(b,-1.98,.44),-b.z),.02);gm=smax(gm,b.y+1.42,.04);mn(r,gm,11.);
   mn(r,yakad(b,gv,hb)*.8,11.);
   mn(r,length(b-vec3(0,-2.42,gv>.2?9.:.40))-.03,13.);
   float cl=gy-.05;cl=smax(cl,-max(vk(b,-3.25,.29),-b.z),.03);cl=smax(cl,b.y+1.40+.2*b.z,.04);if(ince)cl+=kum+.0022*sin((b.x+b.y)*170.);mn(r,cl,10.);
   float vv=vk(b,-3.25,.29);float lp=max(gy-.088,max(abs(vv-.11-.05*smoothstep(-2.6,-2.,b.y))-(.11+.05*smoothstep(-2.7,-2.0,b.y)),max(-b.z,max(b.y+1.52,-(b.y+3.2)))));lp=smax(lp,-(length(vec2(vv-.36,b.y+2.02))-.11),.02);mn(r,lp*.85,14.);}
#elif GIY==3
  gy=smin(gy,max(min(hb,gv+.05)-.075,b.y+1.13-.12*b.z),.10);if(ince)gy+=.008*sin(b.x*62.)*sin(b.y*48.+cos(b.x*62.)*1.2);mn(r,gy,10.);
  {float a=atan(b.x,b.z+.1);float d=max(hb-.105,abs(b.y+1.27-.12*b.z)-.14)-.014;if(ince)d+=.008*sin(a*58.);mn(r,d*.75,14.);}
#elif GIY==4
  {float gm=gv-.045;gm=smax(gm,-max(vk(b,-1.95,.44),-b.z),.02);gm=smax(gm,b.y+1.46,.04);mn(r,gm,11.);
   if(KD<.5){mn(r,yakad(b,gv,hb)*.8,11.);}
   float cl=gy-.045;float vv=vk(b,-3.0,.30);cl=smax(cl,-max(vv,-b.z),.03);cl=smax(cl,b.y+1.46+.15*b.z,.05);if(ince)cl+=.007*sin(b.x*75.);mn(r,cl,10.);
   float kz=max(max(abs(vv-.03)-.055,abs(gv-.075)-.045),max(-b.z,b.y+1.5));if(ince)kz+=.005*sin(b.y*85.);mn(r,kz*.8,14.);}
#else
  {float gm=gy;gm=smax(gm,-max(vk(b,-1.95,.44),-b.z),.02);gm=smax(gm,b.y+1.42,.04);if(ince)gm+=kum;mn(r,gm,11.);
   mn(r,yakad(b,gv,hb)*.8,11.);
   float ye=gv-.085+kiv*.5;ye=smax(ye,-max(vk(b,-2.75,.40),-b.z),.03);ye=smax(ye,abs(b.x)-.70*BW-.1*(b.y+1.9),.04);ye=smax(ye,b.y+1.45,.04);if(ince)ye+=kum;mn(r,ye,10.);}
#endif
#ifdef INCI
  {float a=atan(b.x,b.z+.1);float ra=.46;float yy=-1.52-.20*max(0.,cos(a));float id=floor(a*11.+.5)/11.;vec3 c=vec3(sin(id)*ra,-1.52-.20*max(0.,cos(id)),cos(id)*(ra+.02)-.10+.12*max(0.,cos(id)));mn(r,(length(b-c)-.043)*.8,15.);}
#endif
#ifdef ZIN
  {float zy=b.y-(-2.08+1.9*b.x*b.x);mn(r,max(length(vec2(boy-.010,zy))-.011,abs(b.x)-.42),20.);mn(r,length(vec3(b.x,b.y+2.12,boy-.02))-.038,20.);}
#endif
  if(KD>.5)mn(r,length(s-vec3(.845,-.235,-.0))-.04,15.);
  mn(r,eld(b),16.);
#ifdef TEP
  {vec2 t=teps(b);if(t.x<r.x)r=t;}
#endif
  return r;}
vec3 nor(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x);}
float golge(vec3 p,vec3 l){float t=.03,s=1.;for(int i=0;i<34;i++){float d=map(p+l*t).x;s=min(s,9.*d/t);t+=clamp(d,.02,.2);if(s<.01||t>3.5)break;}s=clamp(s,0.,1.);return s*s*(3.-2.*s);}
float ao(vec3 p,vec3 n){float a=0.,w=1.;for(int i=1;i<=6;i++){float h=.045*float(i)*float(i)*.45+.01;a+=(h-map(p+n*h).x)*w;w*=.72;}return clamp(1.-1.5*a,0.,1.);}
void main(){
  vec2 uv=(gl_FragCoord.xy+jit-.5*res)/res.y;
  vec3 ro=vec3(0,1.1,13.5),ta=vec3(0,-1.0,0),w=normalize(ta-ro),u=normalize(cross(w,vec3(0,1,0))),v=cross(u,w);
  vec3 rd=normalize(uv.x*u+uv.y*v+2.70*w);
  float t=9.5;vec2 r;bool hit=false;for(int i=0;i<190;i++){r=map(ro+rd*t);if(r.x<.0009){hit=true;break;}t+=r.x*.78;if(t>17.)break;}
  if(!hit){O=vec4(0);return;}
  vec3 p=ro+rd*t;float m=map(p).y;ince=true;vec3 n=nor(p,m==6.||m==8.||m==5.?.0022:.0016);ince=false;vec3 ng=nor(p,.012);
  vec3 q=bas(p),b=govde(p),s=vec3(abs(q.x),q.yz);
  vec3 c=vec3(.5);float sp=.15,gl=18.,ss=0.,an=0.;
  if(m==1.||m==16.){c=TEN;ss=1.;sp=.22;gl=22.;
    if(m==1.&&q.y>-1.25){
      float yn=exp(-dot(s-vec3(.44,-.20,.62),s-vec3(.44,-.20,.62))*11.);c=mix(c,c*vec3(1.06,.70,.64),yn*mix(.35,.55,KD));
      float bu=exp(-dot(q-vec3(0,-.2,1.0),q-vec3(0,-.2,1.0))*26.);c=mix(c,c*vec3(1.08,.70,.62),bu*.55);
      float ku=smoothstep(.76,.86,s.x);c=mix(c,c*vec3(1.1,.66,.58),ku*.5);
      vec3 a=agz(q);float ac=OP*.055;float ust=(abs(a.x)<.27*MW)?1.:0.;
      float yu=.047+.012*exp(-pow((abs(a.x)-.07)/.05,2.))-.010*exp(-pow(a.x/.03,2.));float ta=pow(max(0.,1.-pow(abs(a.x)/(.275*MW),2.)),.62);
      float dy=a.y+.538;float lu=smoothstep(.012,-.006,dy-(yu*ta+ac*.65))*smoothstep(-.012,.006,dy+(.098*ta+ac*2.0));lu*=smoothstep(.285*MW,.25*MW,abs(a.x))*step(.6,q.z);
      c=mix(c,DUD,lu*mix(.62,.9,KD));sp=mix(sp,.55,lu);gl=mix(gl,46.,lu);
      float ic=step(q.z,.765)*step(length((a.xy-vec2(0,-.545))/vec2(.26*MW,.09)),1.);c=mix(c,vec3(.09,.012,.012),ic*step(.5,OP));
      vec3 e=s-EC;float gk=smoothstep(.30,.22,length(e));c=mix(c,c*vec3(.86,.62,.56),gk*.45);
      if(KD>.5){float fr=smoothstep(.10,.0,abs(length(e.xy-vec2(0,-.02))-.24))*step(0.,e.y);c=mix(c,c*vec3(.62,.42,.40),fr*.5);}
      c*=.93+.12*fb(q*13.);
      if(SAK>0.&&SAK<.6||KD<.5&&SAK<.6){float mk=smoothstep(.0,.2,-(q.y+.24)-smoothstep(.25,.62,s.x)*-.26)*step(-.2,q.z);float ta2=smoothstep(.45,.62,ns(q*vec3(105,70,105)));c=mix(c,mix(SAC,vec3(.05,.045,.045),.25),mk*(1.-lu)*(SAK*.62+.10)*(.45+.75*ta2));}
    }}
  else if(m==2.){vec3 ec=vec3(sign(q.x)*EC.x,EC.yz),d=normalize(q-ec),g=normalize(vec3(hu[4]-sign(q.x)*.045,hu[5],1.));float a=acos(clamp(dot(d,g),-1.,1.));
    vec3 tu=normalize(cross(vec3(0,1,0),g)),tv=cross(g,tu);float an2=atan(dot(d,tv),dot(d,tu));
    c=mix(vec3(.80,.76,.72),vec3(.62,.36,.32),smoothstep(.55,1.2,a)*.6);float ir=.45;vec3 ic=GOZ*.62*(.75+1.1*ns(vec3(an2*9.,a*7.,1.))+.55*ns(vec3(an2*26.,a*3.,4.)));ic=mix(ic*1.35,ic,smoothstep(.18,.36,a));ic*=mix(1.,.18,smoothstep(ir-.10,ir,a));ic+=GOZ*.55*smoothstep(.2,-.9,dot(d,tv)/max(sin(a),.01))*smoothstep(ir,ir-.15,a);
    c=mix(ic,c,smoothstep(ir-.015,ir+.025,a));c=mix(vec3(.004),c,smoothstep(.185,.21,a));sp=.0;gl=260.;
    float ug=mix(-.42,.40,LID);vec3 e=s-EC;float yk=(e.y*cos(ug)-e.z*sin(ug));c*=mix(.42,1.,smoothstep(.0,-.085,yk));}
  else if(m==3.){c=vec3(.84,.80,.72);sp=.7;gl=70.;}
  else if(m==4.){c=vec3(.10,.015,.015);}
  else if(m==5.){c=mix(SAC,vec3(.03,.018,.012),${k.yas ? '.35' : '.45'});sp=.12;}
  else if(m==6.||m==8.){float u2=atan(q.z+.22,abs(q.x)+.12);c=SAC*(.45+.62*fb(vec3(u2*18.,q.y*1.5,q.z*1.5)));an=1.;sp=.0;if(m==8.){c=SAC*(.6+.8*ns(q*vec3(60,24,60)));an=.35;}}
  else if(m==7.){c=vec3(.012,.008,.007);sp=.3;}
#ifdef GZ
  else if(m==9.){c=GZR;sp=.9;gl=90.;}
#endif
  else if(m==10.||m==14.){c=G1*.62;${G === 5 ? 'c=G2*.7;' : ''}sp=.06;gl=9.;c*=.86+.28*fb(b*vec3(24.));if(m==14.)c*=${G === 4 ? '.78' : '1.12'};}
  else if(m==11.){c=${G === 5 ? 'G1' : 'G2'}*.80;sp=.08;gl=12.;}
#ifdef KASKET
  else if(m==12.){c=KSR*(.7+.5*fb(q*vec3(40.)))*(.9+.2*step(.5,fract(q.x*7.))*step(.5,fract(q.z*7.)));}
#endif
  else if(m==13.){c=vec3(.75);}
  else if(m==15.){c=vec3(.88,.82,.74);sp=1.;gl=80.;}
  else if(m==20.){c=${kim === 'elif' ? 'vec3(.72,.46,.12)' : 'vec3(.62,.60,.56)'};sp=1.2;gl=60.;}
  else if(m==21.){c=vec3(.85,.10,.08);sp=.7;gl=60.;}
  else if(m==22.){c=vec3(.42,.065,.012);sp=1.4;gl=160.;ss=.5;}
  else if(m==23.){c=vec3(.75,.78,.78);sp=1.5;gl=160.;}
  // ışıklar: sıcak ana ışık, serin dolgu, arkadan kenar ışığı
  vec3 L1=normalize(vec3(-.62,.78,.80)),L2=normalize(vec3(.85,.15,.75)),L3=normalize(vec3(.55,.55,-.9)),L4=normalize(vec3(-.8,.35,-.75));
  float o=ao(p,ng),sh=golge(p+ng*.02,L1);float d1=dot(n,L1),d2=max(dot(n,L2),0.);
  vec3 k1=vec3(1.,.91,.80)*1.95,k2=vec3(.66,.78,1.)*.50;
  vec3 df=vec3(max(d1,0.)*sh);
  if(ss>0.){vec3 wr=vec3(.42,.16,.10)*ss;df=max((d1+wr)/(1.+wr),0.)*mix(vec3(pow(sh,.55),sh,sh),vec3(sh),.35);df+=vec3(.10,.018,.008)*ss*(1.-sh)*o;}
  vec3 col=c*(df*k1+d2*k2*(.5+.5*o)+vec3(.40,.37,.36)*o*(.62+.38*n.y)+vec3(.30,.17,.09)*o*max(-n.y,0.)*.7);
  float fr=pow(1.-max(dot(n,-rd),0.),4.);
  vec3 h1=normalize(L1-rd),h2=normalize(L2-rd);
  col+=sp*(pow(max(dot(n,h1),0.),gl)*sh*k1*.42+pow(max(dot(n,h2),0.),gl)*k2*.5)*o;
  float rm=(pow(max(dot(n,L3),0.),1.)+pow(max(dot(n,L4),0.),1.)*.7)*pow(1.-max(dot(n,-rd),0.),2.2);col+=(c*.8+.10)*rm*vec3(1.,.82,.62)*1.5*o;
  if(ss>0.)col+=vec3(1.,.8,.65)*fr*.10*o;
  if(an>0.){vec3 T=normalize(cross(n,normalize(vec3(n.z*sign(q.x+.001),.0,-n.x*sign(q.x+.001))+vec3(.0001))));
#if SACT==3 || SACT==5 || SACT==6
    T=normalize(vec3(.12,.25,-1.)-n*dot(vec3(.12,.25,-1.),n));
#endif
    float a1=dot(T,h1),a2=dot(T,h2);float hs=pow(sqrt(max(0.,1.-a1*a1)),60.)*smoothstep(-.3,.5,d1)*sh,hh=pow(sqrt(max(0.,1.-a2*a2)),40.);col+=an*(mix(SAC,vec3(1.),.35)*hs*.62*k1*.32+mix(SAC,vec3(1.),.2)*hh*.10*k2)*o*(.5+ns(q*vec3(50,6,50)));}
  if(m==2.){vec3 rf=reflect(rd,n);float pn=smoothstep(.972,.982,dot(rf,normalize(vec3(-.40,.55,.75))));col+=pn*1.6;col+=.05*smoothstep(.3,.9,dot(rf,normalize(vec3(.6,-.1,.8))));}
  if(m==20.||m==9.){vec3 rf=reflect(rd,n);col+=vec3(1.,.9,.75)*.35*smoothstep(-.2,.9,rf.y)*sp;}
  O=vec4(tone(col*.84),1.);
}`;
  }
  // karo karo çizer: ekran kartını kilitlemez
  async function ciz(kim, haller, W, HH, spp, tile = 140, ozel) {
    const fs = ozel || kod(kim, haller[0]), son = {};
    const cv = document.createElement('canvas'); cv.width = W; cv.height = HH; const gl = cv.getContext('webgl2', { preserveDrawingBuffer: true, alpha: true, premultipliedAlpha: false, antialias: false, powerPreference: 'high-performance' }), sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('bağ: ' + gl.getProgramInfoLog(pr)); gl.useProgram(pr); gl.viewport(0, 0, W, HH); gl.uniform2f(gl.getUniformLocation(pr, 'res'), W, HH); const J = gl.getUniformLocation(pr, 'jit'); gl.enable(gl.SCISSOR_TEST);
    const HL = gl.getUniformLocation(pr, 'hu'), buf = new Uint8Array(W * HH * 4);
    for (const hal of haller) { const acc = new Float32Array(W * HH * 4); if (kim) gl.uniform1fv(HL, HU(K[kim])(H[hal]));
    for (let s = 0; s < spp; s++) { gl.uniform2f(J, ((s * .7549) % 1) - .5, ((s * .5698) % 1) - .5); for (let y = 0; y < HH; y += tile) for (let x = 0; x < W; x += tile) { gl.scissor(x, y, tile, tile); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish(); } gl.readPixels(0, 0, W, HH, gl.RGBA, gl.UNSIGNED_BYTE, buf); for (let i = 0; i < buf.length; i += 4) { const a = buf[i + 3]; acc[i] += buf[i] * a; acc[i + 1] += buf[i + 1] * a; acc[i + 2] += buf[i + 2] * a; acc[i + 3] += a; } }
    const o = document.createElement('canvas'); o.width = W; o.height = HH; const c = o.getContext('2d'), im = c.createImageData(W, HH); for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, j = ((HH - 1 - y) * W + x) * 4, a = acc[i + 3]; if (a) { im.data[j] = acc[i] / a; im.data[j + 1] = acc[i + 1] / a; im.data[j + 2] = acc[i + 2] / a; im.data[j + 3] = a / spp; } } c.putImageData(im, 0, 0); son[hal] = o; }
    gl.getExtension('WEBGL_lose_context')?.loseContext(); return son;
  }
  return { K, H, kod, ciz, ORTAK, cizKod: (fs, W, HH, s) => ciz(null, ['oda'], W, HH, s, 140, fs) };
})();
