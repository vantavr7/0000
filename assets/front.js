(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
document.body.classList.add('front');
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
/* hero tilt */
const hero=$('.fh'),rig=$('.h3d .rig'),bw=$('.fh .bigword');
let mx=0,my=0,tx=0,ty=0;
if(hero&&!RM){
  hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();mx=((e.clientX-r.left)/r.width-.5);my=((e.clientY-r.top)/r.height-.5)});
  hero.addEventListener('pointerleave',()=>{mx=0;my=0});
  (function loop(){tx+=(mx-tx)*.08;ty+=(my-ty)*.08;const sy=scrollY;
    if(rig){rig.style.setProperty('--ry',(-18+tx*30+sy*.02)+'deg');rig.style.setProperty('--rx',(8-ty*20-sy*.01)+'deg')}
    if(bw){bw.style.setProperty('--bx',(-tx*40)+'px');bw.style.setProperty('--by',(-ty*24-sy*.12)+'px')}
    hero.style.setProperty('--gy',(sy*-.15)+'px');requestAnimationFrame(loop)})();
}
/* speed lines */
const sp=$('.speed');if(sp&&!RM){for(let i=0;i<14;i++){const e=document.createElement('i');e.style.top=(8+Math.random()*84)+'%';e.style.animationDelay=(-Math.random()*1.6)+'s';e.style.animationDuration=(.9+Math.random()*1.2)+'s';e.style.width=(80+Math.random()*180)+'px';e.style.opacity=.2+Math.random()*.5;sp.appendChild(e)}}
/* journey */
const jr=$('.jr');
function prog(el){const r=el.getBoundingClientRect();return cl(-r.top/(r.height-innerHeight))}
const steps=$$('.jstep'),frs=$$('.jphone .fr'),tags=$$('.jtag'),dev=$('.jphone .dev');
const fmap=[0,1,2,2,3,3];
function tickJ(){if(!jr)return;const p=RM?1:prog(jr),n=steps.length,idx=cl(Math.floor(p*n),0,n-1);
  steps.forEach((s,i)=>s.classList.toggle('on',i===idx));
  frs.forEach((f,i)=>f.classList.toggle('on',i===(fmap[idx]||0)));
  tags.forEach((t,i)=>t.classList.toggle('on',i<=idx));
  jr.style.setProperty('--jp',(p*100)+'%');
  if(dev){const w=innerWidth<900?.55:1;dev.style.setProperty('--pry',((-38+76*p)*w)+'deg');dev.style.setProperty('--prx',(10*Math.sin(p*Math.PI*3))+'deg');dev.style.setProperty('--prz',(-6+12*Math.sin(p*Math.PI*2))+'deg');dev.style.setProperty('--ps',(.92+.1*Math.sin(p*Math.PI))+'');dev.style.setProperty('--py',(Math.sin(p*Math.PI*6)*8)+'px')}}
/* result */
const rs=$('.rs'),rcard=$('.rcard'),layers=$$('.rl'),items=$$('.rres .it'),mets=$$('.rmet b'),badge=$('.rbadge');
$$('.rl.wave i').forEach(i=>i.style.setProperty('--h',Math.round(6+Math.random()*34)));
function tickR(){if(!rs)return;const p=RM?1:prog(rs);rcard.style.setProperty('--rp',cl(p*1.15));
  layers.forEach(l=>{const at=+l.dataset.at;l.style.setProperty('--t',cl((p-at)/.12))});
  items.forEach((it,i)=>it.classList.toggle('on',p>=.12+i*.12));
  mets.forEach(m=>{m.textContent=Math.round(+m.dataset.to*cl(p/.85))});
  if(badge)badge.textContent=p>.7?'Later: a post-ready video':'Before: a plain, raw clip'}
let tk=false;function onS(){if(tk)return;tk=true;requestAnimationFrame(()=>{tk=false;tickJ();tickR()})}
addEventListener('scroll',onS,{passive:true});addEventListener('resize',onS);onS();
/* packs */
const pk=$$('.pk');
if(pk.length){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});pk.forEach((c,i)=>{c.style.setProperty('--i',i%4);c.style.setProperty('--k',i%4);io.observe(c);
  c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--hy',((e.clientX-r.left)/r.width-.5)*14+'deg');c.style.setProperty('--hx',-((e.clientY-r.top)/r.height-.5)*14+'deg')});
  c.addEventListener('pointerleave',()=>{c.style.setProperty('--hy','0deg');c.style.setProperty('--hx','0deg')})})}
})();
