/* Dots: every picture is a grid of dots, and each dot travels to its place in the next one. */
(function(){
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,all=[];let col={};
function theme(){const c=getComputedStyle(document.body);col={a:c.getPropertyValue('--tm-accent').trim(),t:c.getPropertyValue('--tm-text').trim(),light:document.body.classList.contains('theme-light')}}
function sheet(W,H,draw){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';draw(x);return[c,x.getImageData(0,0,W,H).data]}
function portrait(img,w,n){const cw=n||((devicePixelRatio||1)<1.5||w<500?116:150),ch=Math.round(cw*img.height/img.width),d=sheet(cw,ch,x=>x.drawImage(img,0,0,cw,ch))[1],o=[],m=.80;
 for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){const q=(j*cw+i)*4,a=d[q+3]/255;if(a<.45)continue;const v=d[q]/255,k=col.light?1-v*.93:.04+v*.96,e=Math.min(1,(ch-j)/16,(i+1)/14,(cw-i)/14),r=Math.sqrt(k)*.58*e*a;if(r<.07)continue;o.push([(i-cw/2)/ch*m,(j-ch/2)/ch*m,(v-.5)*.07,r/ch*m,0])}return o}
function picture(draw,W,H,n){const m=Math.round(n*H/W),src=sheet(W,H,x=>{x.textAlign='center';x.textBaseline='middle';x.lineCap=x.lineJoin='round';draw(x)})[0],d=sheet(n,m,x=>x.drawImage(src,0,0,n,m))[1],o=[];
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const q=(j*n+i)*4,a=d[q+3]/255;if(a<.22)continue;o.push([(i+.5-n/2)/n,(j+.5-m/2)/n,((i*7+j*3)%5-2)*.006,.46*Math.sqrt(a)/n,d[q+2]<128?1:0])}return o}
function Dots(cv,o={}){Object.assign(this,{cv,g:cv.getContext('2d'),W:o.W||480,HH:o.H||480,n:o.n||104,tiltBy:o.tilt??.26,P:[],z:null,cache:new Map,T:Math.random()*9,tilt:0,mx:-1e4,my:-1e4,vis:true,rep:o.repel||65});
 const over=o.hover||cv;over.addEventListener('pointermove',e=>{const b=cv.getBoundingClientRect();this.mx=e.clientX-b.left;this.my=e.clientY-b.top});over.addEventListener('pointerleave',()=>this.mx=-1e4);
 new ResizeObserver(()=>this.size()).observe(cv);new IntersectionObserver(e=>{this.vis=e[0].isIntersecting;o.onview&&this.vis&&o.onview()},{rootMargin:'60px'}).observe(cv);this.size();all.push(this)}
Dots.prototype={
 size(){const d=Math.min(devicePixelRatio||1,2);this.w=this.cv.clientWidth;this.h=this.cv.clientHeight;this.cv.width=this.w*d;this.cv.height=this.h*d;this.g.setTransform(d,0,0,d,0,0)},
 set(f,quiet){this.f=f;let z=this.cache.get(f);if(!z){z=typeof f==='function'?picture(f,this.W,this.HH,this.n):portrait(f,this.w);for(let i=z.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[z[i],z[j]]=[z[j],z[i]]}this.cache.set(f,z)}this.z=z;
  while(this.P.length<z.length){const a=Math.random()*6.28,r=Math.sqrt(Math.random())*.42;this.P.push({x:Math.cos(a)*r,y:Math.sin(a)*r*this.HH/this.W,z:0,s:.0012,c:0,wait:0,e:.08+Math.random()*.07,p:Math.random()*6.28})}
  for(const p of this.P)p.wait=quiet?0:Math.random()*.32},
 burst(){for(const p of this.P){const a=Math.random()*6.28,r=.04+Math.random()*.16;p.x+=Math.cos(a)*r;p.y+=Math.sin(a)*r;p.z+=(Math.random()-.5)*.3;p.wait=Math.random()*.12}},
 draw(dt){const{g,w,h,P,z}=this;g.clearRect(0,0,w,h);if(!z||!z.length)return;const T=this.T+=dt,H=Math.min(h*this.W/this.HH,w)*.98,cx=w/2,cy=h/2,over=this.mx>-999,want=still?0:over?(this.mx-cx)/w*.6:Math.sin(T*.6)*this.tiltBy;this.tilt+=(want-this.tilt)*Math.min(1,dt*3);const c=Math.cos(this.tilt),s=Math.sin(this.tilt),A=new Path2D,B=new Path2D,R=this.rep;
  for(let i=0;i<P.length;i++){const p=P[i],t=z[i%z.length],ts=i<z.length?t[3]:0;if((p.wait-=dt)<0){const e=still?1:1-Math.pow(1-p.e,dt*60);p.x+=(t[0]-p.x)*e;p.y+=(t[1]-p.y)*e;p.z+=(t[2]-p.z)*e;p.s+=(ts-p.s)*e;p.c=t[4]}else{p.x+=Math.sin(p.p+T)*dt*.05;p.y+=Math.cos(p.p+T*1.3)*dt*.05}
   if(p.s*H<.16)continue;const X=p.x*c+p.z*s,q=-p.x*s+p.z*c,k=1/(1-q*.6);let x=cx+X*H*k,y=cy+(p.y+(still?0:Math.sin(T*1.4+p.x*7)*.0016))*H*k;
   if(over&&!still){const mx=x-this.mx,my=y-this.my,m2=mx*mx+my*my;if(m2<R*R){const m=Math.sqrt(m2)||1,u=(1-m/R)**2*R*.5;x+=mx/m*u;y+=my/m*u}}
   const r=p.s*H*k,V=p.c?B:A;V.moveTo(x+r,y);V.arc(x,y,r,0,6.2832)}
  g.fillStyle=col.t;g.fill(A);g.fillStyle=col.a;g.fill(B)}};
theme();let L=col.light;new MutationObserver(()=>{theme();if(L!==col.light){L=col.light;for(const d of all){d.cache.clear();d.f&&d.set(d.f)}}}).observe(document.body,{attributes:true,attributeFilter:['class']});
let last=0;window.__ms=[];(function loop(t){const dt=Math.min(.05,(t-last)/1000||.016);last=t;if(!document.hidden){const a=performance.now();for(const d of all){if(d.vis){d.draw(dt);d.tick&&d.tick(dt)}}__ms.push(performance.now()-a);__ms.length>240&&__ms.shift()}requestAnimationFrame(loop)})(0);
Dots.still=still;Dots.all=all;Dots.portrait=portrait;Dots.colours=()=>col;window.Dots=Dots;
/* A span that behaves like a button: the site theme restyles every real button. */
window.tap=(cls,label,fn)=>{const b=document.createElement('span');b.className=cls;b.tabIndex=0;b.setAttribute('role','button');if(label)b.setAttribute('aria-label',label);b.onclick=fn;b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();b.click()}};return b};
window.fontsReady=()=>Promise.all([['900','Free','\uf0eb'],['400','Brands','\uf379']].map(a=>document.fonts.load(`${a[0]} 20px "Font Awesome 5 ${a[1]}"`,a[2])).concat(document.fonts.load('700 20px "Space Grotesk"'))).catch(()=>{});
/* Section titles end in a yellow dot that drops into place. */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.6});document.querySelectorAll('.dotted').forEach(e=>io.observe(e));
})();
