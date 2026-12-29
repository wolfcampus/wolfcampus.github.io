// Add public https links once an article or a submission form is ready.
const links = {
  posts: [],
  collection: []
};
for (const [id, items] of Object.entries(links)) {
  const ready = items.filter(item => item.title && /^https:\/\//.test(item.url));
  if (!ready.length) continue;
  const container = document.getElementById(id);
  container.replaceChildren();
  for (const item of ready) {
    const a = document.createElement('a');
    a.className = 'text-link';
    a.href = item.url;
    a.textContent = item.title + ' ↗';
    a.rel = 'noopener noreferrer';
    a.target = '_blank';
    container.append(a);
  }
}
const slides = [...document.querySelectorAll('.gallery img')];
let current = 0;
function change(step) {
  current = (current+step+slides.length)%slides.length;
  slides.forEach((img,i) => {
    img.classList.toggle('active', i===current);
    img.setAttribute('aria-hidden', String(i!==current));
  });
  document.querySelector('#num').textContent = String(current+1).padStart(2,'0');
  document.querySelector('.rule i').style.width = (current+1)/slides.length*100+'%';
  document.querySelector('#caption').textContent = slides[current].dataset.title;
}
document.querySelectorAll('.switch button').forEach((btn,i)=>btn.onclick=()=>change(i?1:-1));
const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav');
function toggle(open) {
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'收起菜单':'展开菜单');
  nav.classList.toggle('open',open);
}
menu.onclick=()=>toggle(!nav.classList.contains('open'));
document.addEventListener('click',e=>{ if (!menu.contains(e.target) && !nav.contains(e.target)) toggle(false); });
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus();}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')change(e.key==='ArrowLeft'?-1:1);
});
let start;
const hero=document.querySelector('.hero');
hero.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null;},{passive:true});
hero.addEventListener('touchend',e=>{
  if(!start)return;
  const x=e.changedTouches[0].clientX-start.clientX,y=e.changedTouches[0].clientY-start.clientY;
  if(Math.abs(x)>60 && Math.abs(x)>2*Math.abs(y))change(x<0?1:-1);
  start=null;
},{passive:true});
