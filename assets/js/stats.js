/* Visit counter: Umami, no cookies. This file only gives readable names to the clicks worth knowing. */
(function(){
const wait=[],PROJECTS=[['automation-openclaw.html','Axis'],['automation-jaibot_art.html','Jaibot Art'],['automation-jaibot.html','Jaibot'],['01_EDA_Project','Pandaland'],['ppt_pandaland','Pandaland slides'],['02_ML_Project','Credit score'],['ppt_creditscore','Credit score slides'],['Kaggle_Challenge','Computer prices'],['kaggle.com/competitions','Computer prices ranking'],['proyecto3','Project 3'],['ONLINE_DS_THEBRIDGE','Bootcamp exercises']];
function stat(name,data){if(window.umami)window.umami.track(name,data);else if(wait.length<30)wait.push([name,data])}
addEventListener('load',()=>{if(window.umami)wait.splice(0).forEach(a=>stat(...a))});
function name(a){const h=a.getAttribute('href')||'';
 if(h.startsWith('mailto:'))return'Email';if(h.includes('linkedin.com/in/'))return'LinkedIn';if(h.includes('resume.pdf'))return'CV download';
 const p=PROJECTS.find(x=>h.includes(x[0]));if(p)return'Project: '+p[1];
 if(/github\.com\/JaimeInchaurraga\/?$/.test(h))return'GitHub';if(a.matches('#hero .button.primary'))return'Explore my story';
 if(a.closest('.info'))return'See more: '+a.parentNode.querySelector('b').textContent}
const from=a=>a.closest('#menu')?'menu':a.closest('#hero')?'top of home':a.closest('#header')?'header':a.closest('.bye')?'end of home':a.closest('#sidebar')?'sidebar':'page';
function click(e){if(e.type==='auxclick'&&e.button!==1)return;const a=e.target.closest&&e.target.closest('a[href]'),n=a&&name(a);if(n)stat(n.slice(0,50),{from:from(a)})}
document.addEventListener('click',click,true);document.addEventListener('auxclick',click,true);window.stat=stat;
})();
