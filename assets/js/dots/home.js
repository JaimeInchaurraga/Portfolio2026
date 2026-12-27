(function(){
const Q=new URLSearchParams(location.search),$=s=>document.querySelector(s),V=SCENES,img=new Image();img.src=FACE;Stage.photo=img;
const S=[
 {q:'Each dot is something I learned.',t:'This is me',d:'Product, data and AI. From Madrid.',l:'interactive-cv.html',f:V.me,s:7},
 {q:'New place, new colours. Still me.',t:'7+ years building products',d:'In <em>entertainment</em>, <em>banking</em>, <em>mobility</em> and <em>social impact</em>.',l:'interactive-cv.html',f:V.chameleon,s:11.6,beats:[1.5,4.1,6.7,9.3]},
 {q:'Small details hide the big answers.',t:'Data before opinions',d:'I trained in data science. I test, measure and improve, with real results the data can prove.',l:'data-cases.html',f:V.eye,s:8.5},
 {q:'It all started on a piece of paper.',t:'I co-founded a company',d:'<em>An idea</em>, <em>four awards</em>, <em>dozens of clients</em> and <em>a sale</em>.',l:'interactive-cv.html#lazzaro',f:V.boat,s:12,beats:[.2,2.9,5.6,8.3]},
 {q:'Two hands are good. Eight are faster.',t:'I build my own AI tools',d:'They answer, write and organise. I automate processes to make them faster and more efficient.',l:'automation-cases.html',f:V.octo,s:10}];
const info=$('.info'),steps=$('.steps'),cv=$('.stage canvas'),stage=new Stage(cv);let c=0,tm=0,wait=0;
const bt=S.map((s,i)=>{const b=tap('step',s.t,()=>go(i));steps.append(b);return b});
function go(i){c=i;tm=0;const s=S[i];bt.forEach((b,n)=>{b.classList.toggle('on',n===i);b.style.setProperty('--p',n===i&&Dots.still?1:0)});stage.set(s.f);
 info.classList.remove('in');void info.offsetWidth;info.innerHTML=`<q>${s.q}</q><b>${s.t}</b><span>${s.d}</span><a href="${s.l}">See more</a>`;info.classList.add('in');beat()}
function beat(){const s=S[c];if(s.beats)info.querySelectorAll('em').forEach((e,n)=>e.classList.toggle('on',Dots.still||tm>=s.beats[n]))}
cv.onclick=()=>go((c+1)%S.length);
/* Hovering the text or its link holds the scene, so nobody loses the link they were about to press. */
info.addEventListener('pointerenter',()=>wait=1);info.addEventListener('pointerleave',()=>wait=0);info.addEventListener('focusin',()=>wait=1);info.addEventListener('focusout',()=>wait=0);
stage.tick=dt=>{if(Dots.still)return;tm+=dt;const s=S[c];bt[c].style.setProperty('--p',Math.min(1,tm/s.s));beat();if(tm>s.s&&!wait&&!Q.has('p'))go((c+1)%S.length)};
Promise.all([img.decode(),fontsReady()]).then(()=>{go(+Q.get('p')||0);
 const F=FIG;document.querySelectorAll('.pj').forEach(p=>{const d=new Dots(p.querySelector('canvas'),{n:58,tilt:.2,repel:30,hover:p,onview(){if(!d.f)d.set(F[p.dataset.fig])}});p.addEventListener('pointerenter',()=>d.burst())});
 const e=$('.bye canvas');if(e){const d=new Dots(e,{W:1400,H:320,n:220,tilt:.07,repel:55,onview(){if(!d.f)d.set(DOTTEXT("Let's talk"))}})}
 window.__stage=stage;window.__go=go});
})();
