// Intro loader: wait for the page assets, while keeping a short, intentional intro.
const introLoader=document.getElementById('introLoader');
if(introLoader){
  const introStartedAt=Date.now();
  const finishIntro=()=>{
    const remaining=Math.max(0,2800-(Date.now()-introStartedAt));
    window.setTimeout(()=>{
      introLoader.classList.add('is-done');
      document.body.classList.remove('is-loading');
      window.setTimeout(()=>introLoader.remove(),750);
    },remaining);
  };
  if(document.readyState==='complete') finishIntro();
  else window.addEventListener('load',finishIntro,{once:true});
  // Failsafe: never leave the page covered if a remote asset stalls.
  window.setTimeout(()=>{
    if(introLoader.isConnected&&!introLoader.classList.contains('is-done')) finishIntro();
  },6000);
}

const langToggle=document.getElementById('langToggle');
let language='en';
langToggle.addEventListener('click',()=>{
  language=language==='en'?'id':'en';
  document.documentElement.lang=language;
  document.querySelectorAll('[data-en][data-id]').forEach(el=>{el.textContent=el.dataset[language]});
  langToggle.textContent=language==='en'?'ID / EN':'EN / ID';
});
const menuToggle=document.getElementById('menuToggle');
const nav=document.querySelector('.desktop-nav');
menuToggle.addEventListener('click',()=>{nav.classList.toggle('open');menuToggle.textContent=nav.classList.contains('open')?'✕':'☰'});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuToggle.textContent='☰'}));
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));

// The animated clock mascot is also a functional back-to-top control.
const clockCompanion=document.getElementById('clockCompanion');
const clockBubble=document.getElementById('clockBubble');
if(clockCompanion){
  clockCompanion.addEventListener('click',()=>{
    window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    clockBubble.textContent='Back to the beginning — thanks for visiting!';
    clockCompanion.classList.add('is-open');
    window.setTimeout(()=>clockCompanion.classList.remove('is-open'),2600);
  });
}

// === TAMBAHAN 1: kartu glitch setelah loading selesai ===
const cardWrap=document.querySelector('.id-card-wrap');
function glitchCard(){
  cardWrap.classList.add('glitch');
  cardWrap.addEventListener('animationend',e=>{if(e.animationName==='cardGlitch')cardWrap.classList.remove('glitch')});
}
if(document.body.classList.contains('is-loading')){
  new MutationObserver((_,watcher)=>{
    if(!document.body.classList.contains('is-loading')){watcher.disconnect();glitchCard()}
  }).observe(document.body,{attributes:true,attributeFilter:['class']});
}else glitchCard();

// === TAMBAHAN 2: peran diketik dan dihapus bergantian ===
const roles={
  en:['Mathematics Student','Data Analyst','AI Engineer','Researcher','Web Design'],
  id:['Mahasiswa Matematika','Data Analyst','AI Engineer','Peneliti','Web Design']
};
const roleText=document.getElementById('roleText');
let roleIndex=0,charCount=roles.en[0].length,deleting=true;
function typeRole(){
  const word=roles[language][roleIndex];
  charCount=deleting?Math.min(charCount,word.length)-1:charCount+1;
  roleText.textContent=word.slice(0,charCount);
  let wait=deleting?45:90;
  if(!deleting&&charCount>=word.length){deleting=true;wait=1600}
  else if(deleting&&charCount<=0){deleting=false;roleIndex=(roleIndex+1)%roles.en.length;wait=300}
  setTimeout(typeRole,wait);
}
setTimeout(typeRole,3500);

// === TAMBAHAN 3: maskot berjalan mengikuti kursor (hanya di perangkat dengan mouse) ===
if(clockCompanion&&matchMedia('(pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  let mouse=null,x=0,y=0;
  addEventListener('mousemove',e=>{mouse={x:e.clientX,y:e.clientY}});
  (function follow(){
    let moving=false;
    if(mouse){
      const cx=clockCompanion.offsetLeft+clockCompanion.offsetWidth/2+x;
      const cy=clockCompanion.offsetTop+clockCompanion.offsetHeight/2+y;
      const dx=mouse.x-cx,dy=mouse.y-cy,distance=Math.hypot(dx,dy);
      // berhenti di dekat kursor supaya maskot tetap bisa diklik
      if(distance>110){
        const step=Math.min((distance-110)*.06,9);
        x+=dx/distance*step;y+=dy/distance*step;
        moving=step>.4;
      }
      clockCompanion.classList.toggle('near-left',cx<260);
    }
    clockCompanion.style.transform=`translate(${x}px,${y}px)`;
    clockCompanion.classList.toggle('walking',moving);
    requestAnimationFrame(follow);
  })();
}
