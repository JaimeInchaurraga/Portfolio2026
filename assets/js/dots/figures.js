/* Figures, drawn in a 480 x 480 box. Yellow becomes the accent colour. */
(function(){
const Y='#ffff00',W='#ffffff',fa='900 {}px "Font Awesome 5 Free"',fb='400 {}px "Font Awesome 5 Brands"',sg='700 {}px "Space Grotesk"';
const put=(g,f,s,ch,x,y,c,ls=0)=>{g.font=f.replace('{}',s);g.fillStyle=c;if('letterSpacing'in g)g.letterSpacing=ls+'px';g.fillText(ch,x+ls/2,y);if('letterSpacing'in g)g.letterSpacing='0px'};
const I=(g,ch,s,x,y,c=Y)=>put(g,fa,s,ch,x,y,c),N=(g,t,s,x,y,c=Y,ls=5)=>put(g,sg,s,t,x,y,c,ls);
const line=(g,pts,c=W,w=12)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()},disc=(g,x,y,r,c=Y)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()},hole=(g,fn)=>{g.globalCompositeOperation='destination-out';fn();g.globalCompositeOperation='source-over'};
const box=(g,x,y,w,h,r,c,lw)=>{g.beginPath();g.roundRect(x,y,w,h,r);if(lw){g.strokeStyle=c;g.lineWidth=lw;g.stroke()}else{g.fillStyle=c;g.fill()}};
const badge=(g,ch,x,y,r=92,s=100)=>{hole(g,()=>disc(g,x,y,r+16));disc(g,x,y,r);hole(g,()=>I(g,ch,s,x,y+2,W))};
const one=(ch,s=350)=>g=>I(g,ch,s,240,240);
window.FIG={
 seven:g=>{N(g,'7+',270,240,165);['\uf001','\uf11b','\uf19c','\uf206','\uf004'].forEach((c,i)=>I(g,c,66,46+i*97,400,W))},
 data:g=>{line(g,[[50,40],[50,430],[440,430]],W,12);[[92,372],[130,330],[165,350],[200,280],[236,300],[272,226],[306,240],[340,160],[372,172],[408,92]].forEach((p,i)=>disc(g,...p,i==9?30:15))},
 bulb:one('\uf0eb'),trophy:g=>{I(g,'\uf091',270,240,185);[0,1,2,3].forEach(i=>I(g,'\uf005',62,105+i*90,405,W))},
 people:g=>{for(let i=0;i<35;i++){const x=48+(i%7)*64,y=52+(i/7|0)*90,c=(i*5)%7==3?Y:W;disc(g,x,y,14,c);g.beginPath();g.arc(x,y+44,25,Math.PI,0);g.fill()}},
 shake:one('\uf2b5',340),robot:g=>{I(g,'\uf544',290,215,275,W);I(g,'\uf4ad',140,395,85)},
 globe:g=>{I(g,'\uf0ac',330,215,215,W);badge(g,'\uf3cd',375,360,88,110)},
 clients:g=>{for(let i=0;i<5;i++){const x=56+i*92;disc(g,x,96,24);g.beginPath();g.arc(x,176,40,Math.PI,0);g.fill();line(g,[[x,196],[240,300]],W,6)}disc(g,240,300,26,W);for(let i=0;i<4;i++){const x=84+i*104;line(g,[[240,300],[x,390]],W,6);I(g,'\uf024',62,x,424,W)}},
 trial:g=>{for(let i=0;i<7;i++){const x=20+(i%4)*114,y=130+(i/4|0)*120;if(i)box(g,x+6,y+6,88,88,14,W,9);else{box(g,x,y,100,100,16,Y);hole(g,()=>N(g,'1',84,x+50,y+54,W,0))}}},
 up31:g=>{N(g,'+31%',150,240,120);[34,48,44,72,96,122,176].forEach((h,i)=>{g.fillStyle=i==6?Y:W;g.fillRect(62+i*52,452-h,36,h)})},
 games:g=>{I(g,'\uf11b',300,240,175);N(g,'+25%',104,240,398,W)},
 music:g=>{I(g,'\uf001',230,240,140);[50,86,64,120,150,98,136,72,104,56].forEach((h,i)=>{g.fillStyle=W;g.fillRect(48+i*40,452-h,24,h)})},
 clock:g=>{g.lineWidth=20;g.strokeStyle=W;g.beginPath();g.arc(240,180,155,0,7);g.stroke();g.fillStyle=Y;g.beginPath();g.moveTo(240,180);g.arc(240,180,122,-Math.PI/2,-Math.PI/2+Math.PI*.6);g.fill();N(g,'-70%',96,240,418)},
 flask:g=>{I(g,'\uf0c3',330,240,265,W);[[250,58,15],[288,26,10],[214,22,20]].forEach(p=>disc(g,...p));},
 chat:g=>{I(g,'\uf075',400,240,240,W);hole(g,()=>N(g,'?',220,240,222,W,0));N(g,'?',190,240,222,Y,0)},
 brush:g=>{I(g,'\uf1fc',270,190,215);box(g,300,280,150,150,34,W,16);g.lineWidth=16;g.beginPath();g.arc(375,355,34,0,7);g.stroke();disc(g,418,312,10,W)},
 agent:g=>{box(g,40,70,400,260,20,W,18);g.fillStyle=W;g.fillRect(205,335,70,50);box(g,140,385,200,20,8,W);line(g,[[110,150],[160,195],[110,240]],Y,20);line(g,[[190,248],[270,248]],Y,20)},
 bike:g=>{I(g,'\uf206',360,240,220);g.fillStyle=W;g.fillRect(20,384,440,10);[60,190,330].forEach((x,i)=>g.fillRect(x,412,[70,50,90][i],8))},
 three:g=>{[[96,120,'\uf206'],[384,120,'\uf0ad'],[240,376,'\uf279']].forEach(([x,y,c],i,a)=>line(g,[[x,y],[a[(i+1)%3][0],a[(i+1)%3][1]]],W,9));[[96,120,'\uf206'],[384,120,'\uf0ad'],[240,376,'\uf279']].forEach(([x,y,c])=>{hole(g,()=>disc(g,x,y,98));disc(g,x,y,84);hole(g,()=>I(g,c,82,x,y+2,W))})},
 talk:g=>{I(g,'\uf086',400,240,235);},
 less:g=>{I(g,'\uf0c4',250,170,200);g.setLineDash([26,24]);line(g,[[40,400],[440,400]],W,14);g.setLineDash([])},
 check:g=>{I(g,'\uf007',270,190,190,W);badge(g,'\uf00c',365,345,92,96)},
 route:g=>{line(g,[[80,400],[80,290],[240,290],[240,170],[400,170],[400,110]],W,16);disc(g,80,400,36,W);disc(g,240,230,24,W);hole(g,()=>disc(g,400,80,72));disc(g,400,80,58);hole(g,()=>I(g,'\uf00c',60,400,82,W))},
 cap:one('\uf19d',340),
 pad:g=>{I(g,'\uf11b',310,240,160);N(g,'53,831',112,240,390,W,3)},
 loan:g=>{g.fillStyle=W;g.beginPath();g.moveTo(240,20);g.quadraticCurveTo(300,62,372,66);g.quadraticCurveTo(384,240,240,322);g.quadraticCurveTo(96,240,108,66);g.quadraticCurveTo(180,62,240,20);g.fill();hole(g,()=>N(g,'€',150,240,162,W,0));N(g,'79%',110,240,402)},
 laptop:g=>{I(g,'\uf109',300,240,150,W);N(g,'€',104,240,132,Y,0);N(g,'Top 6',104,240,405)},
 chain:g=>{const q=[[240,70],[395,160],[395,330],[240,420],[85,330],[85,160]];line(g,[...q,q[0]],W,11);q.forEach(p=>line(g,[p,[240,245]],W,7));q.forEach((p,i)=>disc(g,...p,34,W));hole(g,()=>disc(g,240,245,84));disc(g,240,245,70)},
 bank:g=>{I(g,'\uf19c',330,215,215,W);hole(g,()=>disc(g,372,352,104));put(g,fb,176,'\uf379',372,352,Y)},
 systems:g=>{const q=[[90,110,'\uf19c'],[390,110,'\uf362'],[240,400,'\uf084']];q.forEach(p=>line(g,[[p[0],p[1]],[240,225]],W,12));q.forEach(([x,y,c])=>{hole(g,()=>disc(g,x,y,78));disc(g,x,y,66,W);hole(g,()=>I(g,c,66,x,y+2,W))});hole(g,()=>disc(g,240,225,76));disc(g,240,225,62)},
 direct:g=>{box(g,20,160,130,160,20,W,16);[200,240,280].forEach(y=>{g.fillStyle=W;g.fillRect(48,y-5,74,10)});line(g,[[185,240],[300,240]],Y,26);line(g,[[262,190],[312,240],[262,290]],Y,26);put(g,fb,150,'\uf379',395,240,Y)},
 simple:g=>{const q=[[60,80],[150,50],[200,140],[70,190],[140,240],[210,290],[60,320],[130,390],[205,420]];q.forEach((a,i)=>q.forEach((b,j)=>{if(j>i&&(i*3+j)%4<2)line(g,[a,b],W,5)}));q.forEach(p=>disc(g,...p,13,W));disc(g,370,240,88)},
 first:g=>{I(g,'\uf11e',370,240,240)},
 heart:g=>{I(g,'\uf4be',360,240,240)},
 listen:g=>{const n=9;for(let i=0;i<n;i++){const a=i/n*6.283,x=240+Math.cos(a)*180,y=240+Math.sin(a)*180;disc(g,x,y,30,i==0?Y:W)}I(g,'\uf086',150,240,240)},
 tool:g=>{box(g,30,60,420,360,26,W,16);g.fillStyle=W;g.fillRect(30,120,420,14);[70,108,146].forEach(x=>disc(g,x,91,11,W));I(g,'\uf133',88,130,205,W);I(g,'\uf4be',88,130,335);box(g,220,165,190,26,8,Y);[215,250].forEach(y=>box(g,220,y,190,14,6,W));box(g,220,300,190,76,14,Y)},
 lead:g=>{I(g,'\uf14e',360,240,240)},
 volunteers:g=>{I(g,'\uf4c4',390,240,240)},
 ads:g=>{I(g,'\uf0a1',350,240,240)},
 grow:g=>{I(g,'\uf4d8',300,240,185);N(g,'6 months',92,240,410,W,2)},
 two:g=>{box(g,40,90,150,300,26,Y,18);disc(g,115,350,12);I(g,'\uf004',80,115,215);box(g,240,130,210,200,16,W,18);g.fillStyle=W;g.fillRect(315,340,60,30);box(g,275,370,140,16,8,W);[40,70,110].forEach((h,i)=>{g.fillStyle=i==2?Y:W;g.fillRect(278+i*48,300-h,32,h)})},
 teach:g=>{I(g,'\uf51c',350,240,240)},
 face:null};
window.DOTTEXT=t=>g=>{g.font='700 210px "Space Grotesk"';g.fillStyle=W;if('letterSpacing'in g)g.letterSpacing='4px';g.fillText(t,670,150);const w=g.measureText(t).width;disc(g,670+w/2+42,204,24)};
})();
