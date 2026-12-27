(function(){
const P='',$=s=>document.querySelector(s),Q=new URLSearchParams(location.search);
/* id, name, role, dates, year on the line, slides: [headline, line, link?], drawn by WORLDS[id][n] */
const C=[
 {id:'mondia',n:'Mondia',r:'Delivery Product Owner',y:'2026 to today',s:[
  ['Entertainment on your phone','Mondia runs subscriptions, games and music for telcos, banks and energy companies.'],
  ['Up to five clients, four countries','Each one has its own plan, goals and people. I am their main product contact.'],
  ['The free trial was too long','I led the change from seven days to one, from the idea to the release.'],
  ['+31% daily revenue','25% more people paid, and cancellations did not go up.'],
  ['I rebuilt the games platform','It has tens of thousands of subscribers. I used data on what they really play, and weekly users grew 25%.'],
  ['Playlists for Africa’s largest telco','I created content for its music platform. My playlists reached the top 5 and top 10 in a month, and monthly users grew almost 15%.'],
  ['Less boring work','I built a tool with Claude. Loading new content now takes over 70% less time.']]},
 {id:'lab',n:'My AI lab',r:'Personal projects',y:'2025 to 2026',s:[
  ['Time to build','I spent these months making my own AI tools, and writing down how I did it.'],
  ['Ask it about me','Jaibot is an assistant that knows my career and answers questions.',P+'automation-jaibot.html'],
  ['It writes, paints and posts','Jaibot Art makes a full Instagram post on its own.',P+'automation-jaibot_art.html'],
  ['An agent on my computer','Axis helps me with files, email and calendar. With clear limits.',P+'automation-openclaw.html']]},
 {id:'pandago',n:'PandaGo',r:'Product Manager',y:'2024 to 2025',s:[
  ['Electric bikes for work','PandaGo makes digital products for e-bikes and the companies that use them.'],
  ['Three products, one service','An app for riders, another for repair workshops and a platform to manage fleets.'],
  ['I went out to ask','I met riders and workshops in person, and saw their problems first-hand.'],
  ['Then we made it simpler','We improved what they needed and removed what they did not use.'],
  ['From a broken bike to a fixed one','I mapped every step between the rider, the workshop and the fleet, and improved it.'],
  ['Hundreds of riders assessed','I used risk scoring to help decide who could rent a bike.']]},
 {id:'data',n:'Back to class',r:'Data Science bootcamp, The Bridge',y:'2023 to 2024',s:[
  ['I went back to study','Eight months of Python, SQL and machine learning. I learned by doing several projects.'],
  ['What do people play?','I collected and studied 53,831 video games to find out.','https://github.com/JaimeInchaurraga/01_EDA_Project_Trends_in_Videogames'],
  ['Who can get a loan?','I compared four models. The best one was right 79% of the time.','https://github.com/JaimeInchaurraga/02_ML_Project_Credit_Score_Classification'],
  ['What should a computer cost?','My price model finished in the top 6 of a Kaggle competition.','https://github.com/JaimeInchaurraga/Kaggle_Challenge_Machine_Learning_Quantum_Price_Regression']]},
 {id:'iobuilders',n:'iobuilders',r:'Product Owner',y:'2021 to 2023',s:[
  ['Blockchain for banks','iobuilders builds blockchain technology for banks and other financial companies.'],
  ['Crypto, inside a bank','I led the delivery of an app so the bank’s customers could invest.'],
  ['Three systems, one app','The bank, the exchange and the company that keeps the keys. I coordinated their technical teams.'],
  ['No transfers','People could invest straight from the account they already had.'],
  ['Complex inside, simple outside','I worked side by side with design to keep it easy to use.'],
  ['Ready before the others','At that time, no major Spanish bank offered it.']]},
 {id:'lazzaro',n:'Lázzaro',r:'Co-founder and Product Manager',y:'2019 to 2024',s:[
  ['Small charities, few resources','We started Lázzaro to give them technology that was easy to use.'],
  ['First, we listened','We ran workshops with all kinds of charities to understand what they needed.'],
  ['One simple tool','A website, events, a blog and donations in one place. No code.'],
  ['I led the product','From the first idea to launch: the plan, the design with UX and the development team.'],
  ['Four awards','One of them for best social tech product, at the Product Hackers Awards.'],
  ['Charities trusted us','35+ clients and €390K+ in a single year.'],
  ['And we sold it','SmartAOS bought the company in 2025.']]},
 {id:'welever',n:'Welever',r:'Intern, then Junior Product Manager',y:'2018 to 2019',s:[
  ['Technology to help others','Welever connects volunteers, charities and companies.'],
  ['I came from advertising','I joined as a marketing and UX intern.'],
  ['Six months later, product','They hired me full time as Junior Product Manager.'],
  ['Two products','An app for volunteers, and a platform where companies follow their impact.'],
  ['I taught people to use them','Demos, training and guides for the team and for clients.']]}];
let c=0,k=0;const line=$('.line-of-time'),txt=$('.tale'),bars=$('.bars'),cv=$('.cvstage canvas'),dots=new Stage(cv);
const tabs=C.map((x,i)=>{const b=tap('stop',`${x.n}, ${x.y}`,()=>go(i,0));b.innerHTML=`<i></i><b>${x.n}</b><small>${x.y}</small>`;line.append(b);return b});
const prev=tap('arrow','Previous',()=>move(-1)),next=tap('arrow go','',()=>move(1));$('.moves').append(prev,next);
/* Each story counts once per visit to the page, however many times you go back and forth. */
const told=new Set,once=n=>{if(!told.has(n)&&window.stat){told.add(n);stat(n)}};
function go(i,j,first){const same=i===c&&txt.innerHTML;c=i;k=j;const x=C[i],s=x.s[j];
 if(!same){tabs.forEach((b,n)=>{b.classList.toggle('on',n===i);b.setAttribute('aria-current',n===i)});bars.innerHTML='';x.s.forEach((q,n)=>bars.append(tap('bar',q[0],()=>go(c,n))));
  const t=tabs[i];line.scrollTo({left:t.offsetLeft-line.clientWidth/2+t.offsetWidth/2,behavior:first?'auto':'smooth'})}
 [...bars.children].forEach((b,n)=>b.classList.toggle('on',n<=j));
 txt.classList.remove('in');void txt.offsetWidth;const ex=s[2]&&s[2].startsWith('http');txt.innerHTML=`<p class="who"><b>${x.n}</b>${x.r}, ${x.y}</p><h2>${s[0]}</h2><p class="say">${s[1]}</p>`+(s[2]?`<a href="${s[2]}"${ex?' target="_blank" rel="noopener noreferrer"':''}>See the project</a>`:'');txt.classList.add('in');
 const end=j===x.s.length-1;next.textContent=end?(i===C.length-1?'Start again':'Next: '+C[i+1].n):'Next';prev.classList.toggle('off',i===0&&j===0);prev.textContent='Back';
 if(!first||location.hash){once('Story opened: '+x.n);if(end)once('Story finished: '+x.n)}
 dots.set(WORLDS[x.id][j]);if(!first)try{history.replaceState(null,'','#'+x.id+(j?'/'+(j+1):''))}catch(e){}}
function move(d){if(d>0)k+1<C[c].s.length?go(c,k+1):go((c+1)%C.length,0);else if(k>0)go(c,k-1);else if(c>0)go(c-1,C[c-1].s.length-1)}
function read(){const[a,b]=location.hash.slice(1).split('/'),i=Math.max(0,C.findIndex(x=>x.id===a));return[i,Math.min(C[i].s.length-1,Math.max(0,(+b||1)-1))]}
addEventListener('keydown',e=>{if(e.target.closest('input,textarea,audio')||e.metaKey||e.ctrlKey||e.altKey)return;if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)});addEventListener('hashchange',()=>go(...read()));
let x0=null;const st=$('.cvstage');st.addEventListener('touchstart',e=>x0=e.touches[0].clientX,{passive:true});st.addEventListener('touchend',e=>{if(x0===null)return;const d=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(d)>45)move(d<0?1:-1)});
fontsReady().then(()=>{go(...read(),true);const w=+Q.get('warm')||0;for(let i=0;i<w*60;i++)dots.draw(1/60)});window.CVDATA=C;
})();
