const ODA = `${MODEL.ORTAK}
bool ince=false;
void mn(inout vec2 r,float d,float m){if(d<r.x)r=vec2(d,m);}
float sil(vec3 p,float r,float h){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float cerceve(vec3 p,vec2 b){vec2 a=abs(p.xy)-b;float o=max(a.x,a.y);vec2 q=vec2(abs(o)-.07,abs(p.z-.09)-.07);float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.012;return min(d,length(vec2(abs(o)-.045,p.z-.17))-.022);}
vec2 raf(vec3 p){vec2 r=vec2(box(p-vec3(0,0,.36),vec3(1.12,.055,.36),.015),1.);vec3 s=vec3(abs(p.x)-.82,p.yz);mn(r,max(box(s-vec3(0,-.20,.16),vec3(.05,.17,.17),.01),dot(s.yz-vec2(-.28,.24),normalize(vec2(-1.,1.)))),1.);return r;}
vec2 kitap(vec3 p,float x0,int n,float se){vec2 r=vec2(9.,0.);float x=x0;for(int i=0;i<8;i++){if(i>=n)break;float a=h13(vec3(float(i),se,1.)),w=.055+.05*h13(vec3(float(i),se,2.)),h=.29+.17*a;x+=w;vec3 q=p-vec3(x,h+.055,.36);if(i==n-1){q.x-=.10;q.xy=rot(.22)*q.xy;}float d=box(q,vec3(w*.94,h,.23),.018);d=max(d,-box(q-vec3(0,0,-.03),vec3(w*.7,h+.1,.21),.0)+0.);d=min(d,box(q-vec3(0,0,-.02),vec3(w*.72,h*.95,.2),.0));mn(r,d,20.+float(i)+se*.0);x+=w;}return r;}
vec2 map(vec3 p){
  vec2 r=vec2(p.z,2.);
  // lambri
  float px=mod(p.x+.75,1.5)-.75;float lam=box(vec3(px,p.y-.55,p.z),vec3(.745,1.12,.07),.01);vec2 a=abs(vec2(px,p.y-.68))-vec2(.53,.72);float o=max(a.x,a.y);lam=max(lam,-(abs(o)-.035-.0)*.7+0.*o)-.0;lam=min(lam,max(o+.05,abs(p.z-.035)-.045));mn(r,lam,1.);
  mn(r,min(box(p-vec3(0,1.72,.09),vec3(9.,.055,.10),.02),length(p.yz-vec2(1.63,.10))-.045),1.);
  // sol raf: kitaplar, kupa
  vec3 l=p-vec3(-4.55,3.05,0);if(length(l.xy)<2.2){vec2 t=raf(l);if(t.x<r.x)r=t;t=kitap(l,-1.02,7,3.);if(t.x<r.x)r=t;
    vec3 k=l-vec3(.62,.055,.40);float d=sil(k-vec3(0,.07,0),.19,.07);mn(r,d-.01,3.);float y=k.y;float w=.035+.05*smoothstep(.30,.14,y);d=max(length(k.xz)-w,abs(y-.27)-.15);float cu=max(length(k.xz)-(.10+.17*sqrt(clamp((y-.38)/.42,0.,1.))),abs(y-.60)-.22);d=min(d,cu*.7);vec3 kk=vec3(abs(k.x)-.27,k.y-.64,k.z);d=min(d,length(vec2(length(kk.xy*vec2(1.,.8))-.10,kk.z))-.022);mn(r,d,4.);}
  // sol alt raf: tavla kutusu
  vec3 l2=p-vec3(-4.75,2.02,0);
  // sağ raf: çaydanlık, çay bardakları, saksı
  vec3 g=p-vec3(4.55,3.05,0);if(length(g.xy)<2.4){vec2 t=raf(g);if(t.x<r.x)r=t;
    vec3 c=g-vec3(-.62,.055,.40);float d=el(c-vec3(0,.23,0),vec3(.27,.23,.25));d=smin(d,sil(c-vec3(0,.02,0),.19,.02),.03);d=min(d,sil(c-vec3(0,.455,0),.13,.02)-.01);float d2=el(c-vec3(0,.62,0),vec3(.19,.16,.18));d2=min(d2,sil(c-vec3(0,.78,0),.09,.012)-.008);d2=min(d2,length(c-vec3(0,.83,0))-.035);d2=min(d2,cap(c,vec3(.16,.60,0),vec3(.33,.74,0),.04,.02));d=min(d,cap(c,vec3(.22,.20,0),vec3(.45,.40,0),.055,.025));vec3 h=c-vec3(-.27,.27,0);d=min(d,length(vec2(length(h.xy*vec2(1.1,.8))-.13,h.z))-.022);h=c-vec3(-.20,.64,0);d2=min(d2,length(vec2(length(h.xy*vec2(1.1,.85))-.10,h.z))-.018);mn(r,min(d,d2),5.);
    for(int i=0;i<2;i++){vec3 b=g-vec3(.02+float(i)*.27,.065,.46);mn(r,sil(b,.115,.006)-.006,6.);float y=b.y-.02;float w=.058+.022*cos((y-.02)*18.)+.022*smoothstep(.15,.25,y);mn(r,max(length(b.xz)-w,abs(y-.125)-.125)*.6,y<.185?7.:8.);}
    vec3 s=g-vec3(.72,.055,.38);d=max(length(s.xz)-(.17+.11*s.y/.36),abs(s.y-.18)-.18)*.9;d=min(d,length(vec2(length(s.xz)-.275,s.y-.34))-.03);mn(r,d,9.);
    if(length(s-vec3(0,.65,0))<1.3){float y=9.;for(int i=0;i<13;i++){float an=float(i)*2.4+.3,hh=.35+.52*h13(vec3(float(i),3.,3.)),ot=.18+.30*h13(vec3(float(i),5.,1.));vec3 u=vec3(cos(an)*ot,.34+hh,sin(an)*ot*.8);y=min(y,cap(s,vec3(0,.3,0),u*.92,.010,.008));vec3 q=s-u*1.04;vec3 di=normalize(u-vec3(0,.1,0));q.xz=rot(an)*q.xz;q.xy=rot(-.7+.4*sin(an*3.))*q.xy;y=min(y,el(q,vec3(.20,.022,.105))*.7);}mn(r,y,10.);}}
  // sarkan sarmaşık
  // tablolar
  vec3 t1=p-vec3(-2.55,3.75,0);mn(r,cerceve(t1,vec2(.62,.80)),11.);mn(r,box(t1-vec3(0,0,.04),vec3(.60,.78,.03),.0),12.);
  vec3 t2=p-vec3(-4.5,2.22,0);
  // saat
  vec3 s=p-vec3(2.55,3.95,0);float d=length(vec2(length(s.xy)-.62,s.z-.10))-.085;mn(r,d,11.);mn(r,max(length(s.xy)-.62,abs(s.z-.06)-.03),13.);{float a=atan(s.x,s.y);float ai=floor(a/.5236+.5)*.5236;vec2 c=vec2(sin(ai),cos(ai))*.49;vec2 q=s.xy-c;q=vec2(q.x*cos(ai)-q.y*sin(ai),q.x*sin(ai)+q.y*cos(ai));mn(r,max(max(abs(q.x)-.014,abs(q.y)-.045),abs(s.z-.09)-.012),14.);}
  // nazar boncuğu
  vec3 n=p-vec3(2.55,2.62,0);mn(r,length(vec2(n.x,n.z-.05))-.008+step(.62,n.y)*1.+step(n.y,.0)*1.,14.);mn(r,el(n-vec3(0,-.02,.07),vec3(.19,.19,.05)),15.);
  // aplikler
  vec3 m=vec3(abs(p.x)-3.45,p.y-4.35,p.z);d=el(m-vec3(0,-.30,.05),vec3(.12,.17,.05));d=min(d,cap(m,vec3(0,-.32,.08),vec3(0,-.34,.30),.022,.022));d=min(d,cap(m,vec3(0,-.34,.30),vec3(0,-.16,.32),.022,.03));mn(r,d,4.);vec3 ab=m-vec3(0,.06,.32);float ar=.20-.32*(ab.y);d=max(abs(length(ab.xz)-ar)-.008,abs(ab.y)-.20)*.8;mn(r,d,16.);
  return r;}
vec3 nor(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x);}
float gl(vec3 p,vec3 l,float mx){float t=.03,s=1.;for(int i=0;i<40;i++){float d=map(p+l*t).x;s=min(s,7.*d/t);t+=clamp(d,.02,.25);if(s<.01||t>mx)break;}s=clamp(s,0.,1.);return s*s*(3.-2.*s);}
float ao(vec3 p,vec3 n){float a=0.,w=1.;for(int i=1;i<=6;i++){float h=.02+.016*float(i*i);a+=(h-map(p+n*h).x)*w;w*=.7;}return clamp(1.-1.3*a,0.,1.);}
vec3 ahsap(vec3 p){float n=fb(vec3(p.x*1.2,p.y*.8,p.z));float g=.5+.5*sin((p.x*9.+n*7.)+fb(p*vec3(30.,1.6,30.))*5.);return mix(vec3(.105,.042,.017),vec3(.20,.088,.036),g*.6+.4*ns(p*vec3(70.,3.,70.)));}
vec3 ebru(vec2 u){vec2 q=u*2.2;for(int i=0;i<4;i++){q+=.45*vec2(sin(q.y*2.3+float(i)*1.7),cos(q.x*2.1+float(i)));}float v=fract(length(q)*1.6+.3*sin(q.x*3.));vec3 c=mix(vec3(.02,.13,.22),vec3(.03,.32,.36),smoothstep(.0,.35,v));c=mix(c,vec3(.75,.62,.36),smoothstep(.38,.42,v)*smoothstep(.62,.55,v));c=mix(c,vec3(.55,.10,.07),smoothstep(.68,.74,v)*smoothstep(.95,.9,v));return c;}
void main(){
  vec2 uv=(gl_FragCoord.xy+jit-.5*res)/res.y;vec3 ro=vec3(0,3.0,11.),rd=normalize(vec3(uv.x,uv.y,-2.115));float t=9.;vec2 r;for(int i=0;i<200;i++){r=map(ro+rd*t);if(r.x<.0012||t>14.)break;t+=r.x*.8;}
  vec3 p=ro+rd*t;float m=map(p).y;vec3 n=nor(p,.0025);vec3 c=vec3(.5);float sp=.1,g=20.;vec3 em=vec3(0);
  if(m==1.){c=ahsap(p);sp=.35;g=30.;}
  else if(m==2.){float de=smoothstep(.02,.0,abs(fract((p.x+p.y*.0)*1.4)-.5)-.0);vec2 u=fract(vec2(p.x*1.25,p.y*1.25+.5*step(1.,mod(p.x*1.25,2.))))-.5;float a=atan(u.y,u.x),l=length(u);float mo=smoothstep(.02,-.02,abs(l-.20-.06*cos(a*4.))-.022)+smoothstep(.02,-.02,l-.045);c=mix(vec3(.050,.125,.120),vec3(.075,.165,.150),mo*.8);c*=.85+.3*fb(p*9.);sp=.04;}
  else if(m==3.){c=vec3(.03,.02,.015);sp=.6;g=60.;}
  else if(m==4.){c=vec3(.62,.38,.10);sp=1.4;g=50.;}
  else if(m==5.){c=vec3(.55,.24,.12);sp=1.5;g=50.;}
  else if(m==6.){c=vec3(.7,.08,.06);sp=.6;}
  else if(m==7.){c=vec3(.42,.06,.012);sp=1.2;g=120.;em=vec3(.10,.012,.0);}
  else if(m==8.){c=vec3(.45,.5,.5);sp=1.2;g=120.;}
  else if(m==9.){c=mix(vec3(.08,.20,.42),vec3(.75,.72,.65),step(.5,fract(p.y*9.)));sp=.7;g=60.;}
  else if(m==10.){c=mix(vec3(.03,.15,.04),vec3(.09,.30,.08),ns(p*7.));sp=.35;g=25.;}
  else if(m==11.){c=mix(vec3(.45,.27,.08),vec3(.20,.09,.03),step(.0,p.x)*1.);c*=.8+.4*ns(p*vec3(40.,40.,4.));sp=.8;g=40.;}
  else if(m==12.){vec2 u=p.xy-vec2(-2.55,3.75);c=max(abs(u.x)/.60,abs(u.y)/.78)>.80?vec3(.72,.66,.54):ebru(u);sp=.25;g=60.;}
  else if(m==13.){c=vec3(.80,.75,.63);sp=.2;}
  else if(m==14.){c=vec3(.03,.025,.02);}
  else if(m==15.){float l=length(p.xy-vec2(2.55,2.60));c=l<.045?vec3(.01):l<.085?vec3(.10,.40,.75):l<.125?vec3(.85):vec3(.01,.045,.30);sp=1.2;g=120.;}
  else if(m==16.){c=vec3(.8,.6,.35);em=vec3(1.0,.60,.26)*(1.1-.8*abs(p.y-4.36));}
  else if(m>=20.){float i=m-20.;c=i<.5?vec3(.36,.05,.04):i<1.5?vec3(.05,.13,.25):i<2.5?vec3(.50,.36,.12):i<3.5?vec3(.05,.20,.11):i<4.5?vec3(.30,.10,.16):i<5.5?vec3(.10,.10,.12):vec3(.45,.20,.07);vec3 k=p-vec3(-4.55,3.05,0);float ba=smoothstep(.012,.0,abs(k.y-.17)-.012)+smoothstep(.012,.0,abs(k.y-.42)-.018);c=mix(c,vec3(.70,.48,.15),clamp(ba,0.,1.)*step(.5,n.z));if(n.y>.5)c=vec3(.75,.68,.52);sp=.25;}
  float o=ao(p,n);vec3 L=normalize(vec3(-.45,.75,.9));float sh=gl(p+n*.01,L,3.);vec3 col=c*(max(dot(n,L),0.)*sh*vec3(1.,.90,.76)*1.35+vec3(.34,.33,.35)*o*(.6+.4*n.y)+max(dot(n,normalize(vec3(.7,.2,.7))),0.)*vec3(.5,.6,.8)*.22*o);
  vec3 h=normalize(L-rd);col+=sp*pow(max(dot(n,h),0.),g)*sh*.45*vec3(1.,.9,.75);vec3 rf=reflect(rd,n);if(sp>1.)col+=c*(.25+.9*smoothstep(-.3,.8,rf.y))*.55*o;
  for(int i=0;i<2;i++){vec3 lp=vec3(i==0?-3.45:3.45,4.40,.55),d=lp-p;float l2=dot(d,d);vec3 dn=d/sqrt(l2);float s2=m==16.?1.:gl(p+n*.02,dn,sqrt(l2)-.35);float yon=.35+.65*pow(abs(dn.y),1.5);col+=c*vec3(1.,.62,.30)*1.5*max(dot(n,dn),0.)/(l2+.18)*yon*mix(.35,1.,s2);}
  col+=em;O=vec4(tone(col*.95),1.);
}`;
