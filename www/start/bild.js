// Bildmaschine der Reise: eine Leinwand, drei Zeichner. Erde (live gerechnet), Stadtflug (wenige Bilder plus Bewegung), Fotos (mit Tiefe).
(() => {
  'use strict';
  const KOPF = '#version 300 es\nprecision highp float;precision highp sampler2D;\n';
  const ECKE = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

  const HIMMEL = `
  uniform vec2 uR; uniform float uZeit, uAbend; out vec4 aus;
  float zufall(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  vec3 hex(float r,float g,float b){return vec3(r,g,b)/255.;}
  float klecks(vec2 p,vec2 m,float r){vec2 d=p-m;return exp(-dot(d,d)/(r*r));}
  vec3 himmel(vec2 px){
    vec2 p=px/uR;float s=uR.x/uR.y;vec2 q=vec2(p.x*s,p.y);float z=uZeit;
    vec3 tag=mix(hex(84.,138.,214.),hex(140.,168.,230.),smoothstep(0.,.62,p.y));tag=mix(tag,hex(206.,196.,232.),smoothstep(.5,1.05,p.y));
    tag=mix(tag,hex(138.,120.,216.),.70*klecks(q,vec2(s*(.12+.05*sin(z*.11)),.34+.05*cos(z*.09)),.46));
    tag=mix(tag,hex(92.,156.,226.),.55*klecks(q,vec2(s*(.62+.06*cos(z*.07)),.70+.04*sin(z*.12)),.40));
    tag=mix(tag,hex(140.,196.,206.),.50*klecks(q,vec2(s*(.30+.05*sin(z*.08+2.)),.96),.36));
    tag=mix(tag,hex(240.,176.,170.),.58*klecks(q,vec2(s*(.94+.03*cos(z*.1)),.98+.03*sin(z*.13)),.44));
    vec3 gold=mix(hex(96.,118.,214.),hex(196.,150.,222.),smoothstep(0.,.55,p.y));gold=mix(gold,hex(255.,186.,150.),smoothstep(.45,1.,p.y));
    vec3 nacht=mix(hex(13.,20.,46.),hex(38.,44.,96.),smoothstep(0.,.8,p.y));nacht=mix(nacht,hex(122.,84.,132.),.7*smoothstep(.7,1.15,p.y));
    return uAbend<.5?mix(tag,gold,uAbend*2.):mix(gold,nacht,uAbend*2.-1.);
  }`;

  const ERDE = KOPF + HIMMEL + `
  uniform vec4 uF; uniform float uFL,uE,uWd,uHell,uBel,uNah,uKugel; uniform vec3 uC,uV,uRe,uOb,uS;
  uniform sampler2D uTag,uNw,uET,uEN;
  const float PI=3.14159265;
  vec3 lin(vec3 c){return pow(c,vec3(2.2));}
  void main(){
    vec2 px=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y);vec3 bg=himmel(px);
    if(uKugel<.5){aus=vec4(bg+(zufall(gl_FragCoord.xy)-.5)/255.,1.);return;}
    vec2 x=((px-uR*.5)/uF.x-vec2(uF.z,uF.w*uF.y/uF.x))/uFL;
    vec3 d=normalize(uV+uRe*x.x-uOb*x.y);
    float b=dot(d,uC),r=length(uC-d*b),dis=b*b-(dot(uC,uC)-1.);
    float rand=clamp((1.-r)/max(fwidth(r),1e-6)+.5,0.,1.);
    vec3 pa=uC-d*b;float muA=dot(pa/r,uS),h=max(r-1.,0.);
    // Schein der Lufthülle: tags hell und weich, abends blau mit warmer Kante
    float hell=1.-smoothstep(.0,.62,uAbend);
    vec3 luft=mix(bg,vec3(1.),.72*exp(-h/.030)*hell+.30*exp(-h/.10)*hell);
    float s1=exp(-h/.0065)*smoothstep(-.24,.32,muA)*1.15,s2=exp(-h/.022)*smoothstep(-.24,.32,muA)*.34;
    vec3 gl=(vec3(.30,.56,1.)*s1+vec3(.10,.27,.80)*s2+vec3(1.,.46,.20)*exp(-h/.009)*smoothstep(-.30,-.02,muA)*(1.-smoothstep(-.02,.22,muA))*.95)*(1.-hell);
    luft+=pow(1.-exp(-gl*1.55),vec3(1./2.2))*(1.-hell)*.9;
    if(rand<=0.){aus=vec4(luft+(zufall(gl_FragCoord.xy)-.5)/255.,1.);return;}
    vec3 N=normalize(uC+d*(-b-sqrt(max(dis,0.))));
    float lon=atan(N.y,N.x),lat=asin(clamp(N.z,-1.,1.));
    vec2 uv=vec2(lon/(2.*PI)+.5,.5-lat/PI),dx=dFdx(uv),dy=dFdy(uv);dx.x-=round(dx.x);dy.x-=round(dy.x);
    vec3 boden=lin(textureGrad(uTag,uv,dx,dy).rgb);
    vec2 ge=vec2(degrees(lon),degrees(lat)),ue=vec2((ge.x+14.)/48.,(62.-ge.y)/24.);
    float we=uE*clamp(min(min(ge.x+14.,34.-ge.x),min(ge.y-38.,62.-ge.y))/4.,0.,1.);
    vec2 ex=dFdx(ue),ey=dFdy(ue);float dreh=step(abs(ex.x)+abs(ey.x),1.);we*=dreh;
    if(we>.003)boden=mix(boden,lin(textureGrad(uET,ue,ex,ey).rgb),we);
    float cs=max(cos(lat),.2);
    vec2 uw=uv+vec2(uWd,0.);
    vec4 nw=textureGrad(uNw,uw,dx,dy);float wo=nw.g*nw.g,li=textureGrad(uNw,uv,dx,dy).r;li*=li;
    if(we>.003){float e=textureGrad(uEN,ue,ex,ey).r;li=mix(li,e*e,we);}
    float sch=textureGrad(uNw,uw-vec2(.45/cs/360.,0.),dx*1.5,dy*1.5).g;sch*=sch;
    wo*=1.-.82*smoothstep(26.,44.,uNah);sch*=1.-smoothstep(20.,38.,uNah);
    float mu=dot(N,uS),sicht=clamp(-dot(d,N),0.,1.);
    float grau=dot(boden,vec3(.3,.59,.11));
    boden=clamp(mix(vec3(grau),boden,mix(.85,1.22,uHell)),0.,1.)*mix(1.5,1.85,uHell);
    float tag=smoothstep(-.07,.30,mu);
    vec3 rot=vec3(1.,.50+.50*smoothstep(-.02,.30,mu),.52+.48*smoothstep(-.02,.36,mu));
    vec3 licht=pow(max(mu+.06,0.),.85)*rot*1.25;
    licht=mix(licht,max(licht,vec3(.40,.47,.66)*(.75+.25*N.z))+vec3(.05,.07,.12),uHell);
    vec3 gz=d-2.*dot(d,N)*N;float meer=smoothstep(.004,.03,boden.b-boden.r)*(1.-wo);
    vec3 f=boden*licht*(1.-.55*sch)+pow(clamp(dot(gz,uS),0.,1.),26.)*meer*.55*rot;
    f=mix(f,licht*.92,wo);
    vec3 warm=vec3(1.,.66,.36)*(1.-.35*li)+vec3(0.,.16,.34)*li;
    float nacht=1.-smoothstep(-.10,.035,mu),nah=smoothstep(20.,46.,uNah);
    vec3 mond=(boden*vec3(.45,.62,1.)*.013+vec3(.0010,.0024,.0070))*(1.-.4*wo)+wo*vec3(.0065,.0105,.020);
    vec3 fn=f*tag+mond*(1.-tag*.8)+li*warm*nacht*(2.5*(1.-nah)+(1.25-.5*smoothstep(44.,54.,uNah))*nah)*(1.-smoothstep(55.,62.5,uNah))*(1.-.72*wo);
    f=mix(fn,f,uHell);
    float dunst=pow(1.-sicht,3.2);
    vec3 fa=f*(1.-.75*dunst*smoothstep(-.2,.2,mu))+dunst*smoothstep(-.22,.28,mu)*.80*vec3(.24,.47,1.)+dunst*smoothstep(-.28,-.04,mu)*(1.-smoothstep(-.04,.2,mu))*.5*vec3(1.,.42,.2);
    vec3 fb=mix(f,vec3(.62,.80,1.05),.62*pow(1.-sicht,2.4));
    f=mix(fa,fb,uHell);
    vec3 e=pow(clamp(1.-exp(-f*uBel),0.,1.),vec3(1./2.2));
    e=mix(e,luft,uHell*.55*pow(1.-sicht,5.));
    aus=vec4(mix(luft,e,rand)+(zufall(gl_FragCoord.xy)-.5)/255.,1.);
  }`;

  const FLUG = KOPF + `
  uniform vec2 uR; uniform vec4 uA; uniform vec3 uZ; uniform float uT,uAlpha,uHelle; uniform sampler2D uB0,uB1,uFl; out vec4 aus;
  float drin(vec2 u){vec2 m=min(u,1.-u);return clamp(min(m.x,m.y)/.035,.0005,1.);}
  void main(){
    vec2 px=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y),uv=(px-uR*.5)/uA.xy+.5;
    uv=uZ.xy+(uv-uZ.xy)/uZ.z;
    vec4 f=texture(uFl,uv);float t=uT;
    vec2 ua=uv-(1.-t)*t*f.xy+t*t*f.zw,ub=uv+(1.-t)*(1.-t)*f.xy-t*(1.-t)*f.zw;
    float wa=(1.-t)*drin(ua),wb=t*drin(ub);vec3 c=(texture(uB0,ua).rgb*wa+texture(uB1,ub).rgb*wb)/max(wa+wb,1e-5);
    aus=vec4(c*uHelle,uAlpha);
  }`;

  const FOTO = KOPF + `
  uniform vec2 uR; uniform mat3 uHi; uniform vec4 uAus; uniform vec3 uKam; uniform vec2 uFok; uniform vec4 uDof; uniform float uAlpha,uHelle,uZeit; uniform vec4 uKerze,uTuer; uniform sampler2D uB,uTi; out vec4 aus;
  float tief(vec2 u){return textureLod(uTi,u,0.).r;}
  float kasten(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
  void main(){
    vec2 px=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y);vec3 q=uHi*vec3(px,1.);vec2 p=q.xy/q.z,u0=p/vec2(1672.,941.);
    float al=uAlpha;
    if(uTuer.z>0.){float k=kasten(px-uTuer.xy,uTuer.zw,uTuer.z*.12);al*=1.-smoothstep(-uTuer.z*.16-1.,1.,k);if(al<=.002)discard;}
    vec2 zug=uKam.xy+(u0-uFok)*uKam.z;float d0=uDof.z,vor=1.,hv=1.;vec2 uv=u0;bool da=false;
    if(dot(abs(zug),vec2(1.))>.00005){                  // von vorn nach hinten durch die Tiefe tasten: Vorderes verdeckt Hinteres
      for(int i=0;i<=16;i++){float d=1.-float(i)/16.;vec2 v=u0-zug*(d-d0);float t=tief(v);if(t>=d-.001){float n=t-d,o=vor-hv;float k=clamp(n/max(n+o,1e-4),0.,1.);uv=u0-zug*(mix(d,vor,i==0?0.:k)-d0);da=true;break;}vor=d;hv=t;}
      if(!da)uv=u0-zug*(0.-d0);
    }
    float t=tief(uv);vec2 w=vec2((uv.x*1672.-uAus.x)/(uAus.y-uAus.x),uv.y);
    vec3 c=texture(uB,w,clamp(uDof.x*(abs(t-uDof.y)-uDof.w),0.,3.6)).rgb;
    float fl=.5+.5*sin(uZeit*7.3+sin(uZeit*3.1)*2.);vec2 kd=(uv*vec2(1672.,941.)-uKerze.xy)/uKerze.z;c*=1.+uKerze.w*(fl-.5)*exp(-dot(kd,kd));
    aus=vec4(c*uHelle,al);
  }`;

  // Freigestelltes Bild (vormultipliziert), zum Beispiel die Stadt am Tag
  const TAFEL = KOPF + `
  uniform vec2 uR; uniform vec4 uO; uniform float uAlpha; uniform sampler2D uB; out vec4 aus;
  void main(){vec2 u=(vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)-uO.xy)/uO.zw;if(min(u.x,u.y)<0.||max(u.x,u.y)>1.)discard;aus=texture(uB,u)*uAlpha;}`;

  // Stadt von oben, maßstäblich um das Café: der Kreis auf dem Handydisplay wird zum Loch, durch das die echte Stadt erscheint
  const OBEN = KOPF + `
  uniform vec2 uR,uW; uniform vec4 uS,uLoch; uniform float uRing,uKraft,uWelle,uSchub,uAlpha,uE; uniform sampler2D uA,uG,uO; out vec4 aus;
  float drin(vec2 u,float b){vec2 m=min(u,1.-u);return smoothstep(0.,b,min(m.x,m.y));}
  void main(){
    vec2 px=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y),d=px-uS.xy,g=vec2(d.x*uS.z+d.y*uS.w,d.x*uS.w-d.y*uS.z),ug=vec2(g.x,-g.y)/uW.y+.5,ua=vec2(g.x,-g.y)/uW.x+.5;
    float zl=uLoch.z-length(px-uLoch.xy),al=uAlpha*clamp(zl+.5,0.,1.)*drin(ug,.12);if(al<=.002)discard;
    vec3 c=mix(texture(uG,ug).rgb,texture(uA,ua).rgb,drin(ua,.08));
    float r=length(g),w=length(uS.zw),pm=w*uE;
    if(uKraft>.001){
      float innen=smoothstep(uRing,uRing-26.*pm,r),kante=exp(-pow((r-uRing)/(1.2*pm),2.)),hof=exp(-abs(r-uRing)/(8.*pm)),wl=exp(-pow((r-uWelle)/(uRing*.11+5.*pm),2.))*step(r,uRing);
      c=mix(c,c*vec3(1.22,1.20,1.42)+vec3(.014,.018,.052),innen*uKraft)+(vec3(.86,.93,1.)*kante*.95+vec3(.45,.46,1.)*hof*.30)*uKraft+vec3(.40,.44,1.)*wl*uSchub*.8;
      float o=texture(uO,vec2(g.x,-g.y)/2200.+.5).r*80./pm,an=smoothstep(uWelle,uWelle-uRing*.08,r)*smoothstep(uRing+2.*pm,uRing-4.*pm,r),bl=an*smoothstep(uWelle-uRing*.42,uWelle-uRing*.06,r)*uSchub;
      c+=(vec3(1.,.98,.92)*exp(-pow(o/(1.9+1.6*bl),2.))*(.85+.6*bl)+vec3(.52,.58,1.)*exp(-o/(3.6+7.*bl))*(.42+.75*bl))*an*uKraft;
    }
    c=mix(c,vec3(.80,.91,1.),uLoch.w*exp(-pow((zl-1.4*uE)/(1.1*uE),2.)));c+=vec3(.40,.46,1.)*uLoch.w*exp(-max(zl,0.)/(13.*uE))*.30;
    aus=vec4(c,al);
  }`;

  // Wolken beim Sturzflug: zwei Schichten in echter Höhe, live gerechnet. Von unten leuchtet die Stadt hinein, in der Mitte reißen sie auf
  const WOLKE = KOPF + `
  uniform vec2 uR,uM; uniform vec4 uL,uK; uniform float uDeck,uLoch,uGlut; uniform sampler2D uN; out vec4 aus;
  // q: wie nah die Schicht ist. Weit weg zählen nur die großen Felder, nah kommen die feinen Ränder dazu
  float n(vec2 p,float q){return texture(uN,p*.11+.61).r*(.62-.34*q)+texture(uN,p*.31+.13).r*(.38-.10*q)+q*(texture(uN,p).r*.34+texture(uN,p*2.07+.37).r*.17+texture(uN,p*4.3+.71).r*.11);}
  void main(){
    vec2 px=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y),d=px-uM;float g=max(uR.x,uR.y),r=length(d)/g;vec3 c=vec3(0.);float a=0.;
    for(int k=0;k<2;k++){
      vec4 l=k==0?uL:uK;if(l.w<.004)continue;float q=smoothstep(.12,1.5,l.x/g);vec2 p=d/l.x+l.yz;p+=(vec2(texture(uN,p*.43+.2).r,texture(uN,p*.43+.7).r)-.5)*.16;
      float h=n(p,q),u=n(p+vec2(.030,.050)*mix(2.2,.7,q),q),fein=texture(uN,p*2.9+.5).r*.6+texture(uN,p*7.3+.2).r*.4,s=.98-uDeck*.70;
      float dichte=smoothstep(s-.10,s+.20,h-(fein-.5)*.16*q);dichte*=smoothstep(uLoch-.10,uLoch+.24,r+(h-.55)*.42+(fein-.5)*.10*q);
      float licht=clamp(.40+(h-u)*mix(2.0,3.4,q)+(fein-.5)*.34*q,0.,1.);vec3 w=mix(vec3(.050,.068,.128),vec3(.222,.252,.372),licht);
      w+=vec3(.98,.66,.42)*uGlut*exp(-r*r/.026)*(.16+.50*(1.-dichte)+.20*licht);
      float o=dichte*l.w;c+=(1.-a)*o*w;a+=(1.-a)*o;
    }
    aus=vec4(c/max(a,1e-4),a);
  }`;
  // Kachelbares Rauschen für die Wolken, einmal beim Start gerechnet (256 x 256)
  function rauschen() {
    const N = 256, f = new Float32Array(N * N); let samen = 7; const z = () => (samen = (samen * 16807) % 2147483647) / 2147483647;
    for (const [n, g] of [[5, 1], [10, .5], [20, .25], [40, .125], [80, .06]]) {
      const w = new Float32Array(n * n).map(z), q = v => v * v * v * (v * (6 * v - 15) + 10);
      for (let y = 0; y < N; y++) { const v = y / N * n, y0 = v | 0, y1 = (y0 + 1) % n, b = q(v - y0); for (let x = 0; x < N; x++) { const u = x / N * n, x0 = u | 0, x1 = (x0 + 1) % n, a = q(u - x0); f[y * N + x] += g * ((w[y0 * n + x0] * (1 - a) + w[y0 * n + x1] * a) * (1 - b) + (w[y1 * n + x0] * (1 - a) + w[y1 * n + x1] * a) * b); } }
    }
    let lo = 9, hi = -9; for (const v of f) { lo = Math.min(lo, v); hi = Math.max(hi, v); } const d = new Uint8Array(N * N); for (let i = 0; i < d.length; i++) d[i] = 255 * (f[i] - lo) / (hi - lo); return d;
  }

  // Abdunkeln hinter dem Text, von links nach rechts
  const SCHLEIER = KOPF + `
  uniform vec2 uR; uniform float uAlpha; out vec4 aus;
  void main(){float x=gl_FragCoord.x/uR.x;aus=vec4(.039,.063,.149,uAlpha*(x<.26?mix(.90,.69,x/.26):mix(.69,0.,smoothstep(.26,.60,x))));}`;

  // Glas: bricht das fertige Bild an der gewölbten Kante, streut es leicht und trägt eine feine Lichtkante. Vorbild: github.com/shuding/liquid-glass (MIT), hier als eigener Zeichner für alle Browser
  const GLAS = KOPF + `
  uniform vec2 uR; uniform vec4 uK,uP,uT,uU,uQ; uniform vec3 uE; uniform sampler2D uB; out vec4 aus;
  float kasten(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
  vec3 hol(vec2 p,float l){return textureLod(uB,vec2((p.x-uQ.x)/uQ.z,1.-(p.y-uQ.y)/uQ.w),l).rgb;}
  void main(){
    vec2 px=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y),p=px-uK.xy;float e=uE.x,d=kasten(p,uK.zw,uP.x),da=clamp(.5-d,0.,1.);
    float s=exp(-pow(max(kasten(p-vec2(0.,7.*e),uK.zw-3.*e,uP.x-3.*e)+3.*e,0.)/(15.*e),1.5))*uE.y;
    if(da<=0.){aus=vec4(.07,.09,.30,s*uE.z);return;}
    vec2 n=vec2(kasten(p+vec2(1.,0.),uK.zw,uP.x)-kasten(p-vec2(1.,0.),uK.zw,uP.x),kasten(p+vec2(0.,1.),uK.zw,uP.x)-kasten(p-vec2(0.,1.),uK.zw,uP.x));n/=max(length(n),1e-4);
    float t=clamp(-d/uP.y,0.,1.),w=1.-t,wo=1.-sqrt(max(1.-w*w,0.)),l=uP.w,st=exp2(l)*.62;
    vec2 q=px-n*uP.z*wo-p*.05;vec3 c=vec3(0.);
    for(int k=0;k<4;k++){vec2 o=vec2(k==0||k==3?1.:-1.,k<2?1.:-1.)*st,fa=n*wo*uP.z*.10;c+=vec3(hol(q+o+fa,l).r,hol(q+o,l).g,hol(q+o-fa,l).b);}
    c*=.25;float h=dot(c,vec3(.3,.59,.11));c=mix(vec3(h),c,1.28);
    float ve=clamp(.5+.5*(p.x/uK.z*.8+p.y/uK.w*.2),0.,1.);vec4 to=mix(uT,uU,ve);c=mix(c,to.rgb,to.a);
    float li=dot(n,vec2(-.50,-.866)),saum=exp(-pow((d+.95*e)/(.72*e),2.)),oben_=pow(max(li,0.),2.2),unten=pow(max(-li,0.),3.2),hell=dot(c,vec3(.3,.59,.11));
    c*=1.-w*w*(.05+.13*hell)*(1.-oben_*.8);                                 // die Kante schluckt Licht, dadurch steht das Glas auch vor hellem Himmel
    c+=saum*(.10+.72*oben_+.40*unten)+w*w*w*(.015+.16*oben_+.07*unten);
    aus=mix(vec4(.07,.09,.30,s),vec4(clamp(c,0.,1.),1.),da);aus.a*=uE.z;
  }`;

  const mal3 = (a, b) => { const c = new Array(9); for (let r = 0; r < 3; r++) for (let s = 0; s < 3; s++) c[r * 3 + s] = a[r * 3] * b[s] + a[r * 3 + 1] * b[3 + s] + a[r * 3 + 2] * b[6 + s]; return c; };
  const kehr = m => { const [a, b, c, d, e, f, g, h, i] = m, A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, D = a * A + b * B + c * C; return [A / D, (c * h - b * i) / D, (b * f - c * e) / D, B / D, (a * i - c * g) / D, (c * d - a * f) / D, C / D, (b * g - a * h) / D, (a * e - b * d) / D]; };
  // Vier Punkte auf vier Punkte (projektiv), Zeilenordnung
  const quadrat = p => { const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = p, dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, n = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / n, h = (dx1 * dy3 - dx3 * dy1) / n; return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h, 1]; };
  const vier = (von, nach) => mal3(quadrat(nach), kehr(quadrat(von)));
  const wende = (m, x, y) => { const w = m[6] * x + m[7] * y + m[8]; return [(m[0] * x + m[1] * y + m[2]) / w, (m[3] * x + m[4] * y + m[5]) / w, w]; };

  function Maschine(leinwand) {
    const gl = leinwand.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    if (!gl) return null;
    const scharf = gl.getExtension('EXT_texture_filter_anisotropic');
    let weg = false, B = 1, H = 1;
    const programm = q => {
      const p = gl.createProgram();
      for (const [a, t] of [[gl.VERTEX_SHADER, ECKE], [gl.FRAGMENT_SHADER, q]]) { const s = gl.createShader(a); gl.shaderSource(s, t); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error(gl.getProgramInfoLog(p));
      const o = { p }; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; o[n] = gl.getUniformLocation(p, n); } return o;
    };
    const erde = programm(ERDE), flug = programm(FLUG), foto = programm(FOTO), tafel = programm(TAFEL), oben = programm(OBEN), glas = programm(GLAS), schleier = programm(SCHLEIER), wolke = programm(WOLKE), kopien = {}; let rausch = null;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    leinwand.addEventListener('webglcontextlost', e => { e.preventDefault(); weg = true; leinwand.dispatchEvent(new Event('verloren')); });
    const M = {
      gl, mal3, kehr, vier, wende,
      get weg() { return weg || gl.isContextLost(); },
      groesse(b, h) { if (leinwand.width !== b || leinwand.height !== h) { leinwand.width = b; leinwand.height = h; } B = b; H = h; gl.viewport(0, 0, b, h); },
      // Textur aus Bild, Bitmap oder Zahlenfeld
      textur(quelle, o = {}) {
        const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t);
        if (o.halb) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, o.b, o.h, 0, gl.RGBA, gl.HALF_FLOAT, quelle); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, quelle);
        if (o.stufen) { gl.generateMipmap(gl.TEXTURE_2D); if (scharf) gl.texParameterf(gl.TEXTURE_2D, scharf.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.stufen ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, o.rund ? gl.REPEAT : o.spiegel ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, o.spiegel ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE);
        return t;
      },
      // gleiche Größe wiederverwenden, spart das Anlegen neuer Texturen
      ersetze(t, quelle) { gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, quelle); return t; },
      frei(t) { if (t) gl.deleteTexture(t); },
      wolkenbereit() { if (rausch) return; rausch = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, rausch); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, rauschen()); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); },   // einmal in Ruhe anlegen, damit der Flug nicht hakt
      binde(u, n, t) { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, n); },
      male(alpha) { if (alpha < .999) gl.enable(gl.BLEND); else gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, 0, 3); },
      erde(o, tx) {
        gl.useProgram(erde.p); gl.uniform2f(erde.uR, B, H); gl.uniform1f(erde.uZeit, o.zeit); gl.uniform1f(erde.uAbend, o.abend); gl.uniform1f(erde.uKugel, o.kugel && tx.tag ? 1 : 0);
        if (o.kugel && tx.tag) {
          gl.uniform4f(erde.uF, o.fb, o.fh, o.vx, o.vy); gl.uniform1f(erde.uFL, o.fl); gl.uniform1f(erde.uE, tx.et && tx.en ? o.europa : 0); gl.uniform1f(erde.uWd, o.wd); gl.uniform1f(erde.uHell, o.hell); gl.uniform1f(erde.uBel, o.bel); gl.uniform1f(erde.uNah, o.i);
          for (const [n, v] of [['uC', o.C], ['uV', o.V], ['uRe', o.re], ['uOb', o.ob], ['uS', o.S]]) gl.uniform3f(erde[n], v[0], v[1], v[2]);
          M.binde(erde.uTag, 0, tx.tag); M.binde(erde.uNw, 1, tx.nw || tx.leer); M.binde(erde.uET, 2, tx.et || tx.leer); M.binde(erde.uEN, 3, tx.en || tx.leer);
        }
        M.male(1);
      },
      flug(o) {
        gl.useProgram(flug.p); gl.uniform2f(flug.uR, B, H); gl.uniform4f(flug.uA, o.fb, o.fh, 0, 0); gl.uniform3f(flug.uZ, o.zx, o.zy, o.zoom); gl.uniform1f(flug.uT, o.t); gl.uniform1f(flug.uAlpha, o.alpha); gl.uniform1f(flug.uHelle, o.helle);
        M.binde(flug.uB0, 0, o.a); M.binde(flug.uB1, 1, o.b); M.binde(flug.uFl, 2, o.fluss); M.male(o.alpha);
      },
      foto(o) {
        gl.useProgram(foto.p); gl.uniform2f(foto.uR, B, H); const m = o.zurueck; gl.uniformMatrix3fv(foto.uHi, false, [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]);
        gl.uniform4f(foto.uAus, o.x0, o.x1, 0, 0); gl.uniform3f(foto.uKam, o.kx, o.ky, o.kz); gl.uniform2f(foto.uFok, o.fx, o.fy); gl.uniform4f(foto.uDof, o.dof, o.scharf, o.d0, o.tiefe || .12); gl.uniform1f(foto.uAlpha, o.alpha); gl.uniform1f(foto.uHelle, o.helle); gl.uniform1f(foto.uZeit, o.zeit);
        gl.uniform4f(foto.uKerze, ...(o.kerze || [0, 0, 1, 0])); gl.uniform4f(foto.uTuer, ...(o.tuer || [0, 0, 0, 0])); M.binde(foto.uB, 0, o.bild); M.binde(foto.uTi, 1, o.tief); M.male(o.tuer ? .5 : o.alpha);
      },
      // Bild mit Durchsichtigkeit: x, y, Breite, Höhe in Leinwandpunkten
      tafel(o) { gl.useProgram(tafel.p); gl.uniform2f(tafel.uR, B, H); gl.uniform4f(tafel.uO, o.x, o.y, o.b, o.h); gl.uniform1f(tafel.uAlpha, o.alpha); M.binde(tafel.uB, 0, o.bild); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); M.male(.5); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); },
      // o.x,o.y: Café im Bild, o.s: Bildpunkte je Meter, o.w: Drehung
      oben(o) {
        gl.useProgram(oben.p); gl.uniform2f(oben.uR, B, H); gl.uniform2f(oben.uW, 1700, 6400); gl.uniform4f(oben.uS, o.x, o.y, Math.cos(o.w) / o.s, Math.sin(o.w) / o.s); gl.uniform4f(oben.uLoch, ...(o.loch || [0, 0, 1e6, 0]));
        gl.uniform1f(oben.uE, o.e); gl.uniform1f(oben.uRing, o.ring || 1); gl.uniform1f(oben.uKraft, o.kraft || 0); gl.uniform1f(oben.uWelle, o.welle || 0); gl.uniform1f(oben.uSchub, o.schub || 0); gl.uniform1f(oben.uAlpha, o.alpha); M.binde(oben.uA, 0, o.nah); M.binde(oben.uG, 1, o.weit); M.binde(oben.uO, 2, o.orte); M.male(.5);
      },
      // Sturzflug durch die Wolken. km: Breite des Ausschnitts am Boden, x,y: Bildmitte, deck: Bedeckung, loch: Öffnung in der Mitte
      wolken(o) {
        M.wolkenbereit();
        const g = Math.max(B, H), schicht = (hoehe, kachel, sx, sy) => { const weg = o.km - hoehe, a = Math.max(0, Math.min(1, (weg / hoehe - .10) / .55)); return [weg > 0 ? g * kachel / weg : 1, sx + o.zeit * .0011, sy, weg > 0 ? a : 0]; };
        gl.useProgram(wolke.p); gl.uniform2f(wolke.uR, B, H); gl.uniform2f(wolke.uM, o.x, o.y); gl.uniform4f(wolke.uL, ...schicht(6.4, 22, .21, .43)); gl.uniform4f(wolke.uK, ...schicht(3.4, 13, .67, .11)); gl.uniform1f(wolke.uDeck, o.deck); gl.uniform1f(wolke.uLoch, o.loch); gl.uniform1f(wolke.uGlut, o.glut); M.binde(wolke.uN, 0, rausch); M.male(.5);
      },
      schleier(a) { gl.useProgram(schleier.p); gl.uniform2f(schleier.uR, B, H); gl.uniform1f(schleier.uAlpha, a); M.male(.5);
      },
      // Alle Gläser eines Bildes. g: Gruppe (teilt sich eine Kopie des Hintergrunds), Mitte x,y, halbe Maße b,h, Radius r, zwei Tönungen, e: Bildpunkte je CSS-Punkt
      glas(liste, e) {
        const gruppen = {}; for (const k of liste) if (k.alpha > .004) (gruppen[k.g] ||= []).push(k); gl.enable(gl.SCISSOR_TEST); gl.useProgram(glas.p); gl.uniform2f(glas.uR, B, H);
        for (const n in gruppen) {
          const L = gruppen[n], rand = 26 * e; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const k of L) { x0 = Math.min(x0, k.x - k.b - rand); x1 = Math.max(x1, k.x + k.b + rand); y0 = Math.min(y0, k.y - k.h - rand); y1 = Math.max(y1, k.y + k.h + rand); }
          const b = Math.min(B, Math.ceil((x1 - x0) / 64 + .5) * 64), h = Math.min(H, Math.ceil((y1 - y0) / 32 + .5) * 32); x0 = Math.max(0, Math.min(B - b, Math.floor(x0))); y0 = Math.max(0, Math.min(H - h, Math.floor(y0))); y1 = y0 + h;
          for (const k of L) { gl.activeTexture(gl.TEXTURE0); let c = kopien[n]; if (!c || c.b !== b || c.h !== h) { if (c) gl.deleteTexture(c.t); c = kopien[n] = { b, h, t: gl.createTexture() }; gl.bindTexture(gl.TEXTURE_2D, c.t); gl.texStorage2D(gl.TEXTURE_2D, Math.min(6, Math.floor(Math.log2(Math.max(b, h))) + 1), gl.RGB8, b, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
            else gl.bindTexture(gl.TEXTURE_2D, c.t);
            if (k === L[0] || k.neu) { gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, x0, H - y1, b, h); gl.generateMipmap(gl.TEXTURE_2D); }
            const wb = Math.min(k.woelbung || .72, .98) * Math.min(k.b, k.h, k.r * 1.2); gl.uniform1i(glas.uB, 0); gl.uniform4f(glas.uQ, x0, y0, b, h); gl.uniform4f(glas.uK, k.x, k.y, k.b, k.h); gl.uniform4f(glas.uP, Math.min(k.r, k.b, k.h), wb, (k.brechung ?? .62) * wb, k.streuung ?? 2);
            gl.uniform4f(glas.uT, ...k.ton); gl.uniform4f(glas.uU, ...(k.ton2 || k.ton)); gl.uniform3f(glas.uE, e, k.schatten ?? .20, k.alpha);
            const sx = Math.max(0, Math.floor(k.x - k.b - rand)), sy = Math.max(0, Math.floor(H - k.y - k.h - rand)); gl.scissor(sx, sy, Math.ceil(2 * (k.b + rand)), Math.ceil(2 * (k.h + rand))); M.male(.5);
          }
        }
        gl.disable(gl.SCISSOR_TEST);
      }
    };
    return M;
  }
  window.Bildmaschine = Maschine; Maschine.rechnen = { mal3, kehr, vier, wende }; Object.assign(Maschine, { mal3, kehr, vier, wende });
})();
