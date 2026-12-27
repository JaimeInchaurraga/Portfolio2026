/* Living scenes made of dots. Each dot belongs to a part (a wheel, a wave, a tentacle...) that moves
   every frame in 3D; between scenes every dot flies to its next job.
   World units: 1 = the shorter side of the canvas, x right, y down, z towards you. */
(function(){
const P=.0099,TAU=6.2832,{sin,cos,sqrt,abs,min,max,PI,random,floor,hypot,atan2}=Math;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,sm=v=>{v=cl(v);return v*v*(3-2*v)},hash=n=>{const x=sin(n*127.1+11.7)*43758.5453;return x-floor(x)};
const back=k=>{k=cl(k);const c=1.9;return 1+(c+1)*(k-1)**3+c*(k-1)**2};

/* ---------- engine ---------- */
function Scene(o={}){this.N=0;this.parts=[];this.meta=[];this.L=0;this.keep=0;Object.assign(this,{pitch:0,sway:.2,pose:3,dy:0,push:.4,zoom:1},o)}
Scene.prototype={add(n,fn){const s=this.N;this.N+=n;this.meta.push([s,n,this.L,this.soft]);this.parts.push((t,e)=>fn(s,t,e));return this},
 frame(t,e){for(const p of this.parts)p(t,e)}};
const MAX=14000,X=new Float32Array(MAX),Y=new Float32Array(MAX),Z=new Float32Array(MAX),R=new Float32Array(MAX),C=new Uint8Array(MAX);
const put=(i,x,y,z,r,c)=>{X[i]=x;Y[i]=y;Z[i]=z;R[i]=r>0?r:0;C[i]=c};
const GN=180,GC=.0099,grid=new Uint8Array(GN*GN);
function occlude(s){grid.fill(0);const cell=i=>{const a=floor(X[i]/GC+GN/2),b=floor(Y[i]/GC+GN/2);return a<1||b<1||a>GN-2||b>GN-2?-1:b*GN+a};
 for(const[a,n,l,soft]of s.meta)if(l>1&&!soft)for(let i=a;i<a+n;i++){if(!R[i])continue;const c=cell(i);if(c<0)continue;for(let v=-GN;v<=GN;v+=GN)for(let u=-1;u<2;u++)if(grid[c+v+u]<l)grid[c+v+u]=l}
 for(const[a,n,l]of s.meta)for(let i=a;i<a+n;i++){if(!R[i])continue;const c=cell(i);if(c>=0&&grid[c]>l)R[i]=0}}
function Stage(cv){Object.assign(this,{cv,g:cv.getContext('2d'),vis:true,f:null,dy:0,zoom:1,cache:new Map,M:0,st:0,yaw:0,pitch:0,mx:-1e4,my:-1e4,q:new Float32Array(MAX*4),c:new Uint8Array(MAX),from:new Float32Array(MAX*4),wait:new Float32Array(MAX),sp:new Float32Array(MAX),perm:new Uint16Array(MAX)});
 cv.addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect();this.mx=e.clientX-b.left;this.my=e.clientY-b.top});cv.addEventListener('pointerleave',()=>this.mx=-1e4);
 new ResizeObserver(()=>this.size()).observe(cv);new IntersectionObserver(e=>this.vis=e[0].isIntersecting,{rootMargin:'60px'}).observe(cv);this.size();Dots.all.push(this)}
Stage.prototype={
 size(){const d=min(devicePixelRatio||1,2);this.w=this.cv.clientWidth;this.h=this.cv.clientHeight;this.cv.width=this.w*d;this.cv.height=this.h*d;this.g.setTransform(d,0,0,d,0,0)},
 set(f){this.f=f;const old=this.s,op=this.perm.slice(0,this.M),oM=this.M;let s=this.cache.get(f);if(!s)this.cache.set(f,s=f(this));this.s=s;this.st=0;const{q,from,perm}=this,keep=old&&s.actor&&s.actor===old.actor?min(s.keep,old.keep):0;
  while(this.M<s.N){const i=this.M++,a=random()*TAU,r=.2+sqrt(random())*.5;q[i*4]=cos(a)*r;q[i*4+1]=sin(a)*r;q[i*4+2]=random()-.5;q[i*4+3]=0}
  const M=this.M;for(let i=0;i<M;i++)perm[i]=i;for(let i=M-1;i>0;i--){const j=random()*(i+1)|0,v=perm[i];perm[i]=perm[j];perm[j]=v}
  from.set(q.subarray(0,M*4));for(let i=0;i<M;i++){this.wait[i]=random()*.45;this.sp[i]=.65+random()*.55}
  if(keep){const free=[];const rest=[];for(let i=0;i<M;i++){if(i<oM&&op[i]<keep){perm[i]=op[i];this.wait[i]=0;this.sp[i]=.55}else free.push(i)}for(let j=keep;j<M;j++)rest.push(j);for(let i=rest.length-1;i>0;i--){const j=random()*(i+1)|0,v=rest[i];rest[i]=rest[j];rest[j]=v}free.forEach((i,n)=>{perm[i]=rest[n];this.wait[i]*=.6;this.sp[i]*=.8})}},
 draw(dt){const{g,w,h,s,q,from,perm,M}=this;g.clearRect(0,0,w,h);if(!s)return;const still=Dots.still,t=still?s.pose:(this.st+=dt),H=min(w,h)*(this.zoom+=(s.zoom-this.zoom)*(still?1:min(1,dt*4))),cx=w/2,cy=h/2+this.dy*min(w,h),over=this.mx>-999&&!still;
  const e={over,mx:over?(this.mx-cx)/H:0,my:over?(this.my-cy)/H:0};s.frame(t,e);if(s.occ)occlude(s);
  const wy=still?0:over?e.mx*s.sway*2:sin(t*.7)*s.sway;this.yaw+=(wy-this.yaw)*min(1,dt*3);this.pitch+=(s.pitch-this.pitch)*(still?1:min(1,dt*4));this.dy+=(s.dy-this.dy)*(still?1:min(1,dt*4));
  const ca=cos(this.yaw),sa=sin(this.yaw),cb=cos(this.pitch),sb=sin(this.pitch),A=new Path2D,B=new Path2D,RR=62;
  for(let i=0;i<M;i++){const j=perm[i],live=j<s.N,n=live?j:j%s.N,o=i*4;let k=still?1:cl((t-this.wait[i])/this.sp[i]),tr=live?R[n]:0,x,y,z,r;
   if(k>=1){if(!tr){q[o]=X[n];q[o+1]=Y[n];q[o+2]=Z[n];q[o+3]=0;this.c[i]=C[n];continue}x=X[n];y=Y[n];z=Z[n];r=tr;this.c[i]=C[n]}
   else{const u=k*k*(3-2*k),b=sin(k*PI)*.13;x=mix(from[o],X[n],u);y=mix(from[o+1],Y[n],u);z=mix(from[o+2],Z[n],u)+b;const dx=X[n]-from[o],dy=Y[n]-from[o+1];x-=dy*b*2;y+=dx*b*2;r=mix(from[o+3],tr,u);if(k>.5)this.c[i]=C[n]}
   q[o]=x;q[o+1]=y;q[o+2]=z;q[o+3]=r;if(r*H<.14)continue;
   const xx=x*ca+z*sa,z1=-x*sa+z*ca,yy=y*cb+z1*sb,zz=z1*cb-y*sb,p=1/(1-zz*.55);let sx=cx+xx*H*p,sy=cy+yy*H*p;
   if(over){const ax=sx-this.mx,ay=sy-this.my,m2=ax*ax+ay*ay;if(m2<RR*RR){const m=sqrt(m2)||1,v=(1-m/RR)**2*RR*s.push;sx+=ax/m*v;sy+=ay/m*v}}
   const rr=r*H*p,V=this.c[i]?B:A;V.moveTo(sx+rr,sy);V.arc(sx,sy,rr,0,TAU)}
  const col=Dots.colours();g.fillStyle=col.t;g.fill(A);g.fillStyle=col.a;g.fill(B)}};

/* ---------- making parts ---------- */
/* Paint a small piece in world units and turn it into dots: [x, y, radius, colour]. */
function art(w,h,fn,p=P,lo=.2){const q=1400,c=document.createElement('canvas');c.width=w*q;c.height=h*q;let g=c.getContext('2d');g.scale(q,q);g.translate(w/2,h/2);g.lineCap=g.lineJoin='round';g.fillStyle=g.strokeStyle='#fff';fn(g);
 const n=max(1,Math.round(w/p)),m=max(1,Math.round(h/p)),s=document.createElement('canvas');s.width=n;s.height=m;const k=s.getContext('2d',{willReadFrequently:true});k.imageSmoothingQuality='high';k.drawImage(c,0,0,n,m);const d=k.getImageData(0,0,n,m).data,o=[];
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=d[(j*n+i)*4+3]/255;if(a>lo)o.push([(i+.5)/n*w-w/2,(j+.5)/m*h-h/2,sqrt(a)*p*.47,d[(j*n+i)*4+2]<128?1:0])}return o}
const cut=(g,fn)=>{g.globalCompositeOperation='destination-out';fn();g.globalCompositeOperation='source-over'},poly=(g,pts)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath()},disc=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fill()},line=(g,w,...p)=>{g.lineWidth=w;g.beginPath();p.forEach((a,i)=>i?g.lineTo(...a):g.moveTo(...a));g.stroke()};
/* A limb: rows of dots between two moving points. */
function limb(S,len,w,c,ends,r=P*.47){const n=max(2,Math.round(len/P)),m=max(1,Math.round(w/P));S.add(n*m,(s,t,e)=>{const[ax,ay,bx,by,z=0,on=1]=ends(t,e),dx=bx-ax,dy=by-ay,l=hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;for(let i=0,q=s;i<n;i++)for(let j=0;j<m;j++,q++){const u=n>1?i/(n-1):0,v=(j-(m-1)/2)*P;put(q,ax+dx*u+nx*v,ay+dy*u+ny*v,z,r*on,c)}})}
function ring(S,rad,w,c,at,r=P*.47,fd){const pts=[];for(let k=0;k<w;k++){const q=rad-k*P,n=Math.round(TAU*q/P);for(let i=0;i<n;i++)pts.push([q,i/n*TAU])}S.add(pts.length,(s,t,e)=>{const[x,y,a=0,z=0]=at(t,e);pts.forEach((p,i)=>{const yy=y+sin(p[1]+a)*p[0];put(s+i,x+cos(p[1]+a)*p[0],yy,z,fd?r*fd(yy):r,c)})})}
/* A painted piece that can move, turn, scale and spin like a coin. */
function piece(S,pts,at){S.add(pts.length,(s,t,e)=>{const o=at(t,e),k=o.k??1,a=cos(o.a||0)*k,b=sin(o.a||0)*k,f=cos(o.spin||0),v=sin(o.spin||0);for(let i=0;i<pts.length;i++){const p=pts[i],x=p[0]*f;put(s+i,o.x+x*a-p[1]*b,o.y+x*b+p[1]*a,(o.z||0)+p[0]*v*k,p[2]*(k<.02?0:min(1.1,.35+k*.65)),o.c??p[3])}})}
const knee=(ax,ay,bx,by,l,side)=>{const dx=bx-ax,dy=by-ay,d=min(hypot(dx,dy),l*1.99),h=sqrt(max(0,l*l-d*d/4))*side,q=hypot(dx,dy)||1;return[(ax+bx)/2-dy/q*h,(ay+by)/2+dx/q*h]};

/* ---------- 1. This is me: a portrait that breathes, crossed by a soft light ---------- */
function me(st){const pts=Dots.portrait(Stage.photo,st.w,min(st.w,st.h)<400?128:156),S=new Scene({sway:.07,pose:.2,push:.12}),edge=new Map;let top=1,bot=-1;
 pts.forEach(p=>{const k=Math.round(p[1]*90);if(!edge.has(k)||edge.get(k)[0]<p[0])edge.set(k,p);top=min(top,p[1])});
 const dep=pts.map(p=>p[2]*.45);
 S.add(pts.length,(s,t)=>{const b=((t-1.1)*.42%2.1)-.75;for(let i=0;i<pts.length;i++){const p=pts[i],d=abs(p[0]*.35+p[1]-b),k=t>1.1&&d<.09?sm(1-d/.09):0;put(s+i,p[0],p[1]+sin(t*1.3)*.004,dep[i],p[3]*(1+k*.14),p[4])}});
 const E=[...edge.values()].filter(p=>p[1]<.32),n=300;
 S.add(n,(s,t)=>{for(let i=0;i<n;i++){const p=E[i%E.length],l=(t*(.1+hash(i)*.1)+hash(i+.5))%1;put(s+i,p[0]+l*l*.34*(.4+hash(i+.2)),p[1]-l*.16+sin(t*1.4+i)*.012*l,(hash(i+.7)-.5)*.3*l,.0042*sm(l*9)*(1-l),i%9==0?1:0)}});return S}

/* ---------- 3. An eye: it looks at you, blinks and measures again ---------- */
function eye(){const S=new Scene({sway:.1,pose:1.4,dy:.055}),A=.45,EY=.05,RI=.168,SP=60,V=new Float32Array(SP);let gx=0,gy=0,lt=0,o=1,br=0,LX=0,LY=0;
 const GZ=[[0,0],[-.13,.0],[.12,-.03],[.02,.03],[.0,0],[-.1,-.03]],BL=2.3;
 const Lw=x=>EY+.165*max(0,1-(x/A)**2)**.8+x*-.03,Uo=x=>EY-.225*max(0,1-(x/A)**2)**.72+x*-.03,Up=x=>mix(Lw(x)-.004,Uo(x),o);
 const vis=(x,y,m=.006)=>abs(x)<A&&y>Up(x)+m+.012&&y<Lw(x)-m;
 const upd=(t,e)=>{const dt=cl(t-lt,0,.05);if(t<lt||t-lt>.5){gx=gy=0;V.fill(0)}lt=t;const n=floor(t/BL),f=t-n*BL,g=GZ[n%GZ.length];o=1-sm(1-abs(f-.09)/.11)*(n>0?1:0);if(n%3==2)o=min(o,1-sm(1-abs(f-.42)/.1));
  LX=e.over?cl(e.mx*.42,-.17,.17):g[0];LY=e.over?cl((e.my-EY)*.35,-.07,.06):g[1];const k=min(1,dt*11);gx+=(LX-gx)*k;gy+=(LY-gy)*k;br+=((f>.2&&f<1.1?1:0)-br)*min(1,dt*7);
  for(let i=0;i<SP;i++){const c=i/SP,w=.5+.5*sin(c*TAU*(2+n%3)+n*1.7),z=mix(hash(i+n*31),w,cl(.25+n*.2,0,.85));V[i]+=(.42+.58*z-V[i])*min(1,dt*(5+hash(i)*6))}};
 S.add(1,(s,t,e)=>{upd(t,e);put(s,0,0,0,0,0)});
 /* iris: every ray is one measurement */
 const RN=11;S.add(SP*RN,(s,t)=>{const fx=cos(gx*3.4),fy=cos(gy*3.4),pu=.058+.008*sin(t*1.7);for(let i=0;i<SP;i++){const a=i/SP*TAU+.02*sin(t),L=V[i]*RN;for(let j=0;j<RN;j++){const r=pu+.01+(RI-pu-.01)*j/(RN-1),x=gx+cos(a)*r*fx,y=EY-.02+gy+sin(a)*r*fy;put(s+i*RN+j,x,y,.13-r*.4,vis(x,y)?(.0026+.0036*r/RI)*cl(L-j):0,1)}}});
 /* measuring dial around it */
 for(const[rad,n,sp,big]of[[RI+.017,150,.0,0],[RI+.036,72,.35,6]])S.add(n,(s,t)=>{const fx=cos(gx*3.4),fy=cos(gy*3.4);for(let i=0;i<n;i++){const a=i/n*TAU+t*sp,x=gx+cos(a)*rad*fx,y=EY-.02+gy+sin(a)*rad*fy;put(s+i,x,y,.06,vis(x,y)?(big?(i%big==0?.0062:.0026):.0046):0,0)}});
 /* light in the pupil */
 const gl=art(.05,.05,g=>disc(g,0,0,.02));S.add(gl.length,(s,t)=>gl.forEach((p,i)=>{const x=gx*.92-.022+p[0],y=EY-.045+gy*.92+p[1];put(s+i,x,y,.14,vis(x,y)?p[2]:0,0)}));
 /* white of the eye */
 const W=[];for(let y=-.2;y<.24;y+=.0165)for(let x=-A;x<A;x+=.0165)W.push([x+(Math.round(y/.0165)&1)*.008,y+EY]);
 S.add(W.length,s=>W.forEach((p,i)=>{const d=hypot(p[0]-gx,p[1]-EY+.02-gy);put(s+i,p[0],p[1],.02,vis(p[0],p[1],.012)&&d>RI+.052?.0019+.0022*sm((p[1]-Up(p[0]))/.2):0,0)}));
 /* lids, lashes and an expressive brow */
 const nl=100;S.add(nl*5,(s)=>{for(let i=0;i<nl;i++){const u=i/(nl-1)*2-1,x=u*A,w=(1-abs(u)**2.4)*3.2+1.2+max(0,u)*.8;for(let j=0;j<5;j++)put(s+i*5+j,x,Up(x)+.004-j*.0088,.05,.0051*cl(w-j),0)}});
 S.add(nl*2,s=>{for(let i=0;i<nl;i++){const u=i/(nl-1)*2-1,x=u*A;for(let j=0;j<2;j++)put(s+i*2+j,x,Lw(x)+j*.0095,.04,.0046*cl((1-u*u)*3-j+.3),0)}});
 S.add(80,s=>{for(let i=0;i<80;i++){const u=i/79*2-1,x=u*A*.86;put(s+i,x,mix(Uo(x)+.03,Uo(x)-.062,.35+.65*o)+.012*u*u,.03,.0044*(1-u**6)*(1-o),0)}});
 for(let k=0;k<11;k++){const u=-.86+k*.172,x=u*A,n=9;S.add(n*2,s=>{const y=Up(x),l=.05+.03*(1-u*u)+max(0,u)*.03;for(let i=0;i<n;i++)for(let j=0;j<2;j++){const v=i/(n-1);put(s+i*2+j,x+u*(v*.55+v*v*.75)*l*1.25+j*.0085*(1-v),y-.024-(v*l-(1-o)*v*l*2.1)*(1.15-.38*v),.07+v*.05,.0047*(1-v*.5)*(j&&v>.6?0:1),0)}})}
 const bn=74;S.add(bn*6,(s,t)=>{for(let i=0;i<bn;i++){const u=i/(bn-1),x=-.39+u*.78,y=-.335-br*.04-.075*sin(u*2.5+.25)+u*.05,w=mix(5.8,1,u**1.3)*sm(u*9+.35);for(let j=0;j<6;j++)put(s+i*6+j,x+j*.004,y+(j-2.5)*.0096*(1-.35*u),.06,.0049*cl(w-j),1)}});return S}

/* ---------- 4. A paper boat: alone, with four stars, with a fleet, and a party ---------- */
function boat(o={}){const T={star:2.9,fleet:5.6,fire:8.3,sail:1,n:24,ring:0,...o},S=new Scene({pitch:.4,sway:.2,pose:o.pose||7.8,dy:.03,actor:'boat'}),SEA=.17,wave=(x,z,t)=>.016*sin(x*8+t*1.7)+.013*sin(z*9-t*1.3+x*4)+.007*sin(x*19-z*13+t*2.6);
 const hx=t=>T.sail?-.42*(1-sm(t/2.6))*(t<2.6?1:0):0,cx=92,cz=38;S.add(cx*cz,(s,t)=>{for(let j=0;j<cz;j++)for(let i=0;i<cx;i++){const z=-.95+j*.0385,x=(i-(cx-1)/2)*.0172+(j&1)*.0086,q=s+j*cx+i,f=sm((1-(x/.76)**2-((z+.24)/.74)**2)*2.2);if(f<=0){put(q,x,SEA,z,0,0);continue}const h=wave(x,z,t),bx=(x-hx(t))/.27,bz=(z+.03)/.24,near=1-.62*sm((1-bx*bx-bz*bz)*1.6),far=mix(.4,1,sm((z+.95)/1.05));put(q,x,SEA-h,z,(.0022+.0052*sm(.5+h*19))*f*near*far,0)}});
 const paint=(k,p)=>art(.46*k,.34*k,g=>{g.scale(k,k);poly(g,[[-.082,.03],[0,-.155],[0,.03]]);g.fill();g.globalAlpha=.5;poly(g,[[0,-.155],[.082,.03],[0,.03]]);g.fill();g.globalAlpha=1;cut(g,()=>{line(g,.016,[-.22,-.045],[-.075,.035],[.075,.035],[.22,-.045]);if(k>.5)line(g,.007,[0,-.15],[0,.03])});poly(g,[[-.215,-.035],[-.075,.045],[.075,.045],[.215,-.035],[.125,.125],[-.125,.125]]);g.fill();if(k>.5)cut(g,()=>{line(g,.008,[-.075,.045],[-.125,.125]);line(g,.008,[.075,.045],[.125,.125])})},p);
 const big=paint(1,P),small=paint(.33,.0098);
 S.add(big.length,(s,t)=>{const x=hx(t)+sin(t*.6)*.02,z=.1,h=wave(x,z,t),a=(wave(x+.1,z,t)-wave(x-.1,z,t))*-3.4+.03,hop=t>T.fire?abs(sin((t-T.fire)*4.2))*.05:0,c=cos(a),d=sin(a);big.forEach((p,i)=>put(s+i,x+p[0]*c-p[1]*d,SEA-h-.095-hop+p[0]*d+p[1]*c,z+(abs(p[0])<.084&&p[1]<.034?.0:.05*(1-(p[0]/.215)**2)),p[2],1))});
 /* the fleet */
 const FL=[];for(let i=0;i<24;i++){const k=i&1?1:-1,r=floor(i/2)%4,c=floor(i/8);FL.push([k*(.27+c*.155+(r&1)*.075-r*.03)+(hash(i)-.5)*.03,.04-r*.165+(hash(i+.7)-.5)*.05,hash(i+.4)])}
 FL.forEach((f,i)=>S.add(small.length,(s,t)=>{const k=i<T.n?back((t-T.fleet-f[2]*1.5)/.7)*(t>T.fleet+f[2]*1.5?1:0):0,q=T.ring&&i<T.n?PI*(1.08+.84*i/(T.n-1)):0,x=(T.ring?cos(q)*.45:f[0])+sin(t*.5+i)*.012,z=T.ring?.02+sin(q)*.42:f[1],h=wave(x,z,t),a=(wave(x+.05,z,t)-wave(x-.05,z,t))*-5,c=cos(a)*k,d=sin(a)*k;small.forEach((p,n)=>put(s+n,x+p[0]*c-p[1]*d,SEA-h-.034*k+p[0]*d+p[1]*c,z+.01,p[2]*1.05*cl(k),1))}));
 /* the stars, which end as fireworks */
 const star=art(.12,.12,g=>{const q=[];for(let i=0;i<10;i++){const a=i*PI/5-PI/2,r=i&1?.024:.055;q.push([cos(a)*r,sin(a)*r])}poly(g,q);g.fill()});
 [[-.3,-.235],[-.105,-.315],[.105,-.315],[.3,-.235]].forEach((c,k)=>{const n=170;S.add(n,(s,t)=>{const t0=T.star+k*.38,K=back((t-t0)/.6)*(t>t0?1:0),b=t-T.fire-k*.33,sp=.95*sin((t-t0)*1.7+k*.5),y=c[1]+sin(t*1.6+k)*.012;
   if(b<0)for(let i=0;i<n;i++){const p=star[i%star.length];put(s+i,c[0]+p[0]*K*cos(sp),y+p[1]*K,.0+p[0]*K*sin(sp),i<star.length?p[2]*cl(K):0,1)}
   else{const L=1.35,m=floor(b/L),l=(b%L)/L,ox=c[0]+(m?(hash(k+m*7)-.5)*.2:0),oy=c[1]+(m?(hash(k+m*3)-.15)*.12:0),ez=1-(1-l)**3;for(let i=0;i<n;i++){const u=hash(i*1.3+k)*2-1,a=i*2.39996,q=sqrt(1-u*u),R0=.165*ez*(i%4==0?.55:1);put(s+i,ox+cos(a)*q*R0,oy+u*R0+.1*l*l,sin(a)*q*R0,.0052*(1-l*l)*sm(l*5),(k+m+(i%4==0?1:0))&1)}}})});S.keep=S.N;S.SEA=SEA;S.wave=wave;T.more&&T.more(S);return S}

/* ---------- 5. An octopus with too many good ideas ---------- */
function octo(o={}){const W={l:'chat',r:'write',j:1,...o},S=new Scene({sway:.15,pose:4,dy:.03,actor:'octo'}),HY=-.09,RX=.165,RY=.185,bob=t=>sin(t*1.9)*.014;let lx=0,ly=0,lt=0,bl=1;const EX=.062,E0=HY+.055;
 S.add(1,(s,t,e)=>{const d=cl(t-lt,0,.05);lt=t;const g=[[.0,.3],[1,-.7],[1,-.4],[-1,-.5],[-.9,.5],[.9,.6]][floor(t/1.35)%6],a=e.over?cl(e.mx*4,-1,1):g[0],b=e.over?cl((e.my-E0)*4,-1,1):g[1];lx+=(a-lx)*min(1,d*9);ly+=(b-ly)*min(1,d*9);bl=1-sm(1-abs(t%2.9-2.6)/.1);put(s,0,0,0,0,0)});
 /* head: halftone sphere, eyes cut out */
 const H=[];for(let y=-.21;y<.2;y+=P)for(let x=-.2;x<.2;x+=P){const X0=x+((Math.round(y/P)&1)*P/2),sh=1-.16*sm((y+.02)/.16)+.05*sm((y-.1)/.08),u=X0/(RX*sh),v=y/RY,q=1-u*u-v*v;if(q>0)H.push([X0,y,sqrt(q),u,v])}
 const spots=[[-.075,-.125,.017],[-.035,-.15,.011],[-.105,-.085,.01],[.09,-.115,.013]];
 S.add(H.length,(s,t)=>{const B=bob(t),sq=1+sin(t*3.8)*.012;H.forEach((p,i)=>{const l=cl(-p[3]*.42-p[4]*.5+p[2]*.8,.16,1),e=min(hypot(p[0]-EX,p[1]-.055),hypot(p[0]+EX,p[1]-.055)),m=abs(p[1]-(.122+.012*(1-(p[0]/.03)**2)))<.0062&&abs(p[0])<.03,sp=spots.some(q=>hypot(p[0]-q[0],p[1]-q[1])<q[2]);put(s+i,p[0]*sq,HY+p[1]/sq+B,p[2]*.15,e<.051||m?0:P*.52*sqrt(l),sp?1:0)})});
 for(const k of[-1,1]){ring(S,.044,1,0,t=>[k*EX,E0+bob(t),0,.17],.0046);const pu=art(.06,.06,g=>{disc(g,0,0,.027);cut(g,()=>disc(g,-.008,-.009,.0085))},.0085);S.add(pu.length,(s,t)=>pu.forEach((p,i)=>put(s+i,k*EX+lx*.0085+p[0],E0+bob(t)+ly*.0085+p[1]*bl,.18,p[2]*(bl<.25&&abs(p[1])>.006?0:1),1)))}
 /* arms */
 const NU=54;function arm(base,ctl,w0,z0=0){const px=new Float32Array(NU+1),py=new Float32Array(NU+1),m=5;S.add(NU*(m+1),(s,t,e)=>{ctl(t,px,py,base);for(let i=0;i<NU;i++){const u=i/(NU-1),dx=px[i+1]-px[i],dy=py[i+1]-py[i],l=hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,w=mix(w0,.0052,u**.8);for(let j=0;j<m;j++){const v=(j-(m-1)/2)*.0094,k=cl((w-abs(v))/.005+.35);put(s+i*(m+1)+j,px[i]+nx*v,py[i]+ny*v,z0+.03*(1-u),k*(.0036+.0014*cl(.5-ny*v/w-nx*v/w*.5)),0)}
    const g=i%4==1&&u<.94,q=(w+.0045)*(base[3]||1);put(s+i*(m+1)+m,px[i]+nx*q,py[i]+ny*q,z0+.04,g?.0062*(1-u*.55):0,1)}})}
 const bez=(b,c1,c2,to,amp=.012)=>(t,X,Y)=>{const p=to(t),B=bob(t),x0=b[0],y0=b[1]+B;for(let i=0;i<=NU;i++){const u=i/NU,v=1-u,a=v*v*v,q=3*v*v*u,c=3*v*u*u,d=u*u*u,s=sin(t*2.1+u*5+b[2])*amp*sin(u*PI);X[i]=a*x0+q*c1[0]+c*c2[0]+d*p[0]+s;Y[i]=a*y0+q*c1[1]+c*c2[1]+d*p[1]+s}};
 const curl=(b,a0,L,k)=>(t,X,Y)=>{let x=b[0],y=b[1]+bob(t);for(let i=0;i<=NU;i++){X[i]=x;Y[i]=y;const u=i/NU,a=a0+sin(t*1.5+b[2]-u*3.4)*.42*u+k*(u*u*u*4.6+u*.35);x+=cos(a)*L/NU;y+=sin(a)*L/NU}};
 const A=(b,f,w=.024,z)=>arm(b,f,w,z);
 let b;b=[-.05,.075,0,1];A(b,curl(b,2.0,.36,1),.025,.02);b=[.05,.075,2,-1];A(b,curl(b,1.38,.3,-1),.025,.02);
 b=[-.092,.07,4,1];A(b,curl(b,2.62,.4,.92),.024);b=[-.016,.08,5,-1];A(b,curl(b,1.66,.235,-1.0),.022,-.05);
 const PX=.3,PY=-.225,LN=5,wr=t=>{const T=(t*.42)%1.18,l=min(LN-.001,T*LN),n=floor(l),f=T>=1?1:l-n,len=[.15,.13,.15,.1,.07][n];return{n,f,done:T>=1,x:PX-.074+len*f,y:PY-.075+n*.036+sin(f*46)*.006}};
 const bubAt=t=>[-.345,-.285+sin(t*1.7)*.012],brush=t=>{const T=(t*.3)%1.25,l=min(.999,T)*5,n=floor(l),f=l-n;return{T,x:PX-.09+.18*(n&1?1-f:f),y:PY-.085+.17*(min(1,T))}},hold=t=>[.31+sin(t*1.2)*.012,-.225+sin(t*1.5+1)*.014];
 const rt=t=>{if(W.r=='write'){const w=wr(t);return[w.x+.075,w.y-.062]}if(W.r=='paint'){const w=brush(t);return[w.x+.095,w.y+.08]}const h=hold(t);return W.r=='wrench'?[h[0]-.012,h[1]+.105]:[h[0]+.02,h[1]+.12]};
 b=[-.115,.045,1,-1];A(b,bez(b,[-.3,.13],[-.47,-.05],t=>[bubAt(t)[0]+.02,bubAt(t)[1]+.085]),.022);
 b=[.115,.045,3,1];A(b,bez(b,[.27,.09],[.49,.03],rt),.021,.06);
 const JX=.31,JY=.315;b=[.092,.07,6,-1];A(b,bez(b,[.13,.3],[.22,.42],t=>{const l=(t*1.86)%1;return[JX+mix(.085,-.085,sm(l))*1,JY+.052+abs(l-.5)*.012]},.008),.023);S.keep=S.N;
 /* it answers: a speech bubble */
 const bub=ch=>art(.24,.19,g=>{g.beginPath();g.roundRect(-.105,-.075,.21,.12,.045);g.fill();poly(g,[[.02,.03],[.075,.08],[.07,.02]]);g.fill();cut(g,()=>{if(ch)type(g,ch,.11,0,-.012);else{g.beginPath();g.roundRect(-.078,-.043,.156,.056,.028);g.fill()}})});
 const L=t=>({x:bubAt(t)[0],y:bubAt(t)[1],z:.05,a:sin(t*1.7)*.05}),HO=t=>({x:hold(t)[0],y:hold(t)[1],z:.05,a:sin(t*1.5)*.06}),half=(t,n)=>back(((t%3.2)-n*1.6)/.4)*((t%3.2)>=n*1.6?1:0);
 if(W.l=='chat'){piece(S,bub(),L);const dt=art(.03,.03,g=>disc(g,0,0,.0145));[-.05,0,.05].forEach((x,i)=>piece(S,dt,t=>({x:bubAt(t)[0]+x,y:bubAt(t)[1]-.015-max(0,sin(t*6-i*.9))*.012,z:.06,c:1})))}
 if(W.l=='hi')piece(S,art(.27,.2,g=>{g.beginPath();g.roundRect(-.12,-.08,.24,.13,.045);g.fill();poly(g,[[.02,.035],[.08,.088],[.075,.02]]);g.fill();cut(g,()=>type(g,'Hi!',.1,0,-.015))}),L);
 if(W.l=='ask'){piece(S,bub('?'),t=>({...L(t),k:1.12}));piece(S,bub('!').map(p=>[-p[0]*1,p[1],p[2],1]),t=>({...HO(t),k:1.12*max(.0,half(t,1))||0}))}
 if(W.l=='flask'){const f=art(.2,.24,g=>{poly(g,[[-.024,-.1],[.024,-.1],[.024,-.02],[.082,.095],[-.082,.095],[-.024,-.02]]);g.fill();g.fillRect(-.036,-.112,.072,.018);cut(g,()=>{poly(g,[[-.012,-.09],[.012,-.09],[.012,-.015],[.03,.022],[-.03,.022],[-.012,-.015]]);g.fill()});g.fillStyle='#ff0';poly(g,[[-.034,.03],[.034,.03],[.062,.084],[-.062,.084]]);g.fill()});piece(S,f,L);S.add(36,(s,t)=>{for(let i=0;i<36;i++){const l=(t*(.35+hash(i)*.3)+hash(i+.3))%1;put(s+i,bubAt(t)[0]+(hash(i+.6)-.5)*.05+sin(t*3+i)*.02*l,bubAt(t)[1]-.12-l*.13,.06,.0072*sm(l*6)*(1-l),1)}})}
 if(W.l=='palette'){const h=art(.2,.18,g=>{g.beginPath();g.ellipse(0,0,.09,.07,-.2,0,TAU);g.fill();cut(g,()=>{disc(g,.045,.03,.017);disc(g,-.045,.0,.02);disc(g,-.01,-.035,.02);disc(g,.04,-.025,.018)});g.fillStyle='#ff0';disc(g,-.045,.0,.014);disc(g,-.01,-.035,.014)});piece(S,h,L)}
 if(W.l=='mail'){const m=art(.22,.16,g=>{g.beginPath();g.roundRect(-.1,-.065,.2,.13,.012);g.fill();cut(g,()=>line(g,.012,[-.1,-.06],[0,.022],[.1,-.06]))});piece(S,m,L);const n=art(.06,.06,g=>disc(g,0,0,.026));piece(S,n,t=>({x:bubAt(t)[0]+.1,y:bubAt(t)[1]-.07,z:.08,c:1,k:.8+.25*max(0,sin(t*4))}))}
 /* it writes: a pencil that fills the page */
 if(W.r=='write'){const page=art(.24,.28,g=>{g.lineWidth=.0099;g.beginPath();g.roundRect(-.1,-.12,.2,.24,.012);g.stroke()});piece(S,page,t=>({x:PX,y:PY,z:-.03,a:.05}));
 const lw=17;S.add(LN*lw,(s,t)=>{const w=wr(t);for(let n=0;n<LN;n++)for(let i=0;i<lw;i++){const len=[.15,.13,.15,.1,.07][n],x=i*.0094,on=x<=len&&(n<w.n||(n==w.n&&(w.done||x<=w.f*len)));put(s+n*lw+i,PX-.074+x,PY-.075+n*.036+sin(x/len*46)*.0035,-.02,on?.0046:0,0)}});
 const pen=art(.2,.05,g=>{poly(g,[[-.095,0],[-.066,-.016],[-.066,.016]]);g.fill();g.fillRect(-.057,-.016,.115,.032);g.beginPath();g.roundRect(.067,-.016,.024,.032,.008);g.fill()});piece(S,pen,t=>{const w=wr(t),a=-.85+sin(t*9)*.05;return{x:w.x+cos(a)*.095,y:w.y+sin(a)*.095,z:.09,a}})}
 if(W.r=='paint'){const fr=art(.27,.25,g=>{g.lineWidth=.0198;g.strokeRect(-.115,-.105,.23,.21)});piece(S,fr,()=>({x:PX,y:PY,z:-.03}));
 const pic=art(.2,.18,g=>{g.fillStyle='#ff0';disc(g,.045,-.04,.027);g.fillStyle='#fff';poly(g,[[-.1,.09],[-.035,-.03],[.01,.045],[.035,.01],[.1,.09]]);g.fill()});S.add(pic.length,(s,t)=>{const w=brush(t);pic.forEach((p,i)=>put(s+i,PX+p[0],PY+p[1],-.02,p[1]<w.y-PY?p[2]:0,p[3]))});
 const br=art(.2,.06,g=>{g.fillStyle='#ff0';g.beginPath();g.ellipse(-.07,0,.03,.017,0,0,TAU);g.fill();g.fillStyle='#fff';g.fillRect(-.034,-.013,.12,.026)});piece(S,br,t=>{const w=brush(t),a=.72+sin(t*7)*.08;return{x:w.x+cos(a)*.09,y:w.y+sin(a)*.09,z:.09,a}})}
 if(W.r=='wrench'){const w=art(.12,.27,g=>{g.fillRect(-.0165,-.06,.033,.17);disc(g,0,-.08,.046);cut(g,()=>g.fillRect(-.016,-.14,.032,.06));disc(g,0,.11,.0165)});piece(S,w,t=>({...HO(t),y:hold(t)[1]+.01,c:1,a:.35+sin(t*5)*.35}))}
 if(W.r=='cal'){const c=art(.24,.24,g=>{g.lineWidth=.0149;g.beginPath();g.roundRect(-.1,-.085,.2,.185,.014);g.stroke();g.fillRect(-.1,-.085,.2,.035);g.fillRect(-.06,-.11,.018,.04);g.fillRect(.042,-.11,.018,.04)});piece(S,c,t=>({...HO(t),a:0}));const d=art(.035,.035,g=>g.fillRect(-.0135,-.0135,.027,.027));for(let i=0;i<12;i++)piece(S,d,t=>({x:hold(t)[0]-.063+(i%4)*.042,y:hold(t)[1]-.024+floor(i/4)*.043,z:.06,c:((t*2.4)%16)>i+1?1:0,k:((t*2.4)%16)>i+1?1:.55}))}
 /* it organises: three blocks in the air, always caught */
 const box=art(.075,.075,g=>{g.beginPath();g.roundRect(-.029,-.029,.058,.058,.011);g.fill()});
 if(W.j)[0,1,2].forEach(i=>piece(S,box,t=>{const l=(t*.62+i/3)%1,u=l<.72?l/.72:(l-.72)/.28,up=l<.72;return{x:JX+(up?mix(-.085,.085,u):mix(.085,-.085,u)),y:JY-(up?sin(u*PI)*.15:-sin(u*PI)*.018),z:.05,a:t*2.4*(i&1?-1:1),c:i==1?0:1}}));return S}
/* Lettering, in world units. */
function type(g,str,size,x=0,y=0){g.save();g.translate(x,y);g.scale(.001,.001);g.font=`700 ${size*1000}px "Space Grotesk",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(str,0,size*40);g.restore()}
window.DK={Scene,P,TAU,cl,mix,sm,hash,back,put,art,cut,poly,disc,line,limb,ring,piece,knee,type};
window.Stage=Stage;window.SCENES={me,eye,boat:()=>boat(),octo:()=>octo()};window.DK.boat=boat;window.DK.octo=octo;
})();
