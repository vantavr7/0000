(function(){
const SCRIPT=document.currentScript;
const CFG=window.SITE_CONFIG||{};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
/* optional access gate (client-side only) */
if(CFG.accessCode){
  if(store.get('cc_ok','')!==CFG.accessCode){
    const g=document.createElement('div');g.className='gate';
    g.innerHTML='<div><h2 style="font-size:28px">🔒 Enter access code</h2><p style="color:#9bb08e">Type the code you received after buying</p><input id="gc" placeholder="Code" autocomplete="off"><button class="btn" id="gb">Open</button><p id="gm" style="color:#ff8aa0;margin-top:10px"></p></div>';
    document.body.appendChild(g);
    const go=()=>{if($('#gc').value.trim()===CFG.accessCode){store.set('cc_ok',CFG.accessCode);g.remove()}else $('#gm').textContent='The code is not correct'};
    $('#gb').onclick=go;$('#gc').onkeydown=e=>{if(e.key==='Enter')go()};
  }
}
const done=new Set(store.get('cc_done',[]));
let onProg=()=>{};
function saveDone(){store.set('cc_done',[...done]);try{onProg()}catch(e){}}
/* reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
$$('.rv').forEach(el=>io.observe(el));
const revealNow=()=>{const h=innerHeight;$$('.rv:not(.in)').forEach(el=>{const r=el.getBoundingClientRect();if(r.top<h*0.92&&r.bottom>0)el.classList.add('in')})};
addEventListener('scroll',revealNow,{passive:true});addEventListener('resize',revealNow);addEventListener('load',revealNow);setTimeout(revealNow,150);setTimeout(revealNow,900);
/* counters */
const countUp=el=>{if(el.dataset.run)return;el.dataset.run=1;const to=+el.dataset.to;let t0=null;const step=ts=>{t0=t0||ts;const p=Math.min(1,(ts-t0)/1400);el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(step);else el.textContent=to};requestAnimationFrame(step);setTimeout(()=>{el.textContent=to},2500)};
const cio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){countUp(e.target);cio.unobserve(e.target)}}),{threshold:.3});
$$('[data-to]').forEach(el=>cio.observe(el));
const countNow=()=>$$('[data-to]').forEach(el=>{const r=el.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)countUp(el)});
addEventListener('scroll',countNow,{passive:true});setTimeout(countNow,300);
/* players */
function initPlayer(root,opts){
  opts=opts||{};
  const frames=$$('.frame',root),dots=$$('.dots i',root),F=frames.length;
  if(!F)return;
  const caps=JSON.parse(root.dataset.caps||'[]');
  const cap=$('.capline',root),steps=$$('.step'),DUR=+(root.dataset.dur||3600);
  const pp=$('.pp',root);
  root.style.setProperty('--dur',DUR+'ms');
  let i=0,timer=null,playing=false,visible=false;
  const N=steps.length;
  function show(k){
    i=(k+F)%F;
    frames.forEach((f,j)=>f.classList.toggle('on',j===i));
    dots.forEach((d,j)=>{d.classList.remove('on','dn');if(j<i)d.classList.add('dn');else if(j===i){void d.offsetWidth;d.classList.add('on')}});
    if(cap&&caps[i])cap.innerHTML='<b>'+(i+1)+'/'+F+'</b> · '+caps[i];
    steps.forEach((s,j)=>s.classList.toggle('act',Math.floor(j*F/N)===i));
  }
  function tick(){clearTimeout(timer);if(!playing)return;timer=setTimeout(()=>{show(i+1);tick()},DUR)}
  function play(){playing=true;root.classList.remove('paused');if(pp)pp.textContent='⏸';show(i);tick()}
  function pause(){playing=false;root.classList.add('paused');if(pp)pp.textContent='▶';clearTimeout(timer)}
  if(pp)pp.onclick=()=>playing?pause():play();
  const pv=$('.pv',root),nx=$('.nx',root);
  if(pv)pv.onclick=()=>{show(i-1);if(playing)tick()};
  if(nx)nx.onclick=()=>{show(i+1);if(playing)tick()};
  dots.forEach((d,j)=>d.onclick=()=>{show(j);if(playing)tick()});
  steps.forEach((s,j)=>s.onclick=()=>{show(Math.floor(j*F/N));if(playing)tick()});
  show(0);
  new IntersectionObserver(es=>es.forEach(e=>{visible=e.isIntersecting;if(visible&&!playing&&!root.dataset.manual)play();else if(!visible&&playing){pause();root.dataset.manual=''}}),{threshold:.3}).observe(root);
  if(pp)pp.addEventListener('click',()=>{root.dataset.manual=playing?'':'1'});
}
$$('.player').forEach(initPlayer);
/* checklists */
const page=(location.pathname.split('/').pop()||'index');
const HI=document.documentElement.lang==='hi',EXT='.html';
const tx=(en,hi)=>HI?hi:en;
$$('ul.cklist,ul.ck').forEach((ul,ui)=>{
  $$('li',ul).forEach((li,k)=>{
    const key='ck_'+page+'_'+ui+'_'+k;
    if(store.get(key,false))li.classList.add('on');
    li.onclick=()=>{li.classList.toggle('on');store.set(key,li.classList.contains('on'))};
  });
});
/* topic page: mark complete */
const doneBtn=$('#markdone');
if(doneBtn){
  const id=+doneBtn.dataset.id;
  const upd=()=>{doneBtn.textContent=done.has(id)?'✓ Done (tap again to undo)':'✓ Mark this topic as done'; doneBtn.classList.toggle('ghost',done.has(id))};
  upd();
  doneBtn.onclick=()=>{done.has(id)?done.delete(id):done.add(id);saveDone();upd();if(done.has(id)){const nxt=$('#nextlink');if(nxt)setTimeout(()=>location.href=nxt.href,500)}};
}
/* index: render topics */
const list=$('#topiclist');
if(list&&window.TOPICS){
  const T=window.TOPICS,C=window.CATS;
  let cat='all',q='',track='all';
  const trackOK=t=>track==='all'||(track==='b'&&t.l===1&&t.c!=='N'&&t.c!=='O')||(track==='m'&&t.l===2&&t.c!=='N'&&t.c!=='O')||(track==='p'&&t.l===3&&t.c!=='N'&&t.c!=='O')||(track==='e'&&t.c==='N')||(track==='r'&&t.c==='O');
  const lvName=['','Beginner','Intermediate','Advanced'];
  function render(){
    const frag=[];
    C.forEach(c=>{
      if(cat!=='all'&&cat!==c.k)return;
      const items=T.filter(t=>t.c===c.k&&trackOK(t)&&(!q||(t.t+' '+t.s).toLowerCase().includes(q)));
      if(!items.length)return;
      const dn=items.filter(t=>done.has(t.i)).length;
      frag.push(`<div class="catblock"><div class="cathead"><div class="ci">${c.e}</div><div><h3>${c.n}</h3><small>${items.length} topics ·${dn} done</small></div></div><div class="tlist">`+
        items.map(t=>`<a class="trow ${done.has(t.i)?'done':''}" href="topics/${String(t.i).padStart(3,'0')}${EXT}"><div class="no">${done.has(t.i)?'✓':t.i}</div><div class="tt"><b>${t.t}<span class="lv lv${t.l}">${lvName[t.l]}</span></b><span>${t.s}</span></div><div class="go">→</div></a>`).join('')+`</div></div>`);
    });
    list.innerHTML=frag.join('')||'<p style="color:var(--mut);padding:30px 0">No topics found. Try another word.</p>';
    const total=T.length,dn=T.filter(t=>done.has(t.i)).length;
    const pb=$('#pfill');if(pb)pb.style.width=(100*dn/total)+'%';
    const pt=$('#ptext');if(pt)pt.textContent=dn+' / '+total+' topics done';
    const nn=$('#navprog');if(nn)nn.textContent='📈 '+Math.round(100*dn/total)+'%';
    const rs=$('#resume');if(rs){const nx=T.find(t=>!done.has(t.i));if(nx){rs.href='topics/'+String(nx.i).padStart(3,'0')+EXT;rs.textContent=dn?('▶ Next: #'+nx.i):'▶ Start the first topic'}}
  }
  const chipbox=$('#catchips');
  chipbox.innerHTML='<button class="on" data-k="all">All</button>'+C.map(c=>`<button data-k="${c.k}">${c.e} ${c.n}</button>`).join('');
  chipbox.onclick=e=>{const b=e.target.closest('button');if(!b)return;cat=b.dataset.k;$$('button',chipbox).forEach(x=>x.classList.toggle('on',x===b));render()};
  const tb=document.createElement('div');tb.className='chips tracks';tb.id='tracks';
  tb.innerHTML=[['all',tx('All levels','सभी लेवल')],['b','🌱 '+tx('Beginner','Beginner')],['m','⚙️ '+tx('Intermediate','Intermediate')],['p','🚀 '+tx('Pro','प्रो')],['e','💰 '+tx('Earning','Earning')],['r','📚 '+tx('Reference','रेफ़रेंस')]].map((x,k)=>`<button class="${k?'':'on'}" data-t="${x[0]}">${x[1]}</button>`).join('');
  chipbox.parentNode.insertBefore(tb,chipbox);
  tb.onclick=e=>{const b=e.target.closest('button');if(!b)return;track=b.dataset.t;$$('button',tb).forEach(x=>x.classList.toggle('on',x===b));render()};
  $('#q').oninput=e=>{q=e.target.value.trim().toLowerCase();render()};
  render();
}
/* topic page nav progress */
const np=$('#navprog');
if(np&&!list&&window.TOTAL_TOPICS){np.textContent='📈 '+Math.round(100*done.size/window.TOTAL_TOPICS)+'%'}

/* back button on every inner page */
(function(){
  if($('.fh'))return;
  const wrap=$('.nav .wrap'),logo=$('.nav .logo');if(!wrap||!logo)return;
  const b=document.createElement('a');b.className='backbtn';b.href=logo.getAttribute('href');b.setAttribute('aria-label',tx('Go back','Go back'));b.innerHTML='<span>←</span> '+tx('Back','Back');
  b.onclick=e=>{e.preventDefault();let same=false;try{same=document.referrer&&new URL(document.referrer).origin===location.origin}catch(_){}
    if(history.length>1&&same)history.back();else location.href=b.href};
  wrap.insertBefore(b,logo);
})();
/* soft ambient music: always on, starts on first tap/keypress (browsers block sound before that) */
(function(){
  const CS=document.querySelector('script[src*="config.js"]');const AMB=CS?CS.src.replace(/config\.js.*$/,'ambient.mp3'):'';if(!AMB)return;
  let on=store.get('cc_music',true);
  const a=new Audio();a.src=AMB;a.loop=true;a.volume=0;a.preload='auto';
  try{const sp=parseFloat(sessionStorage.getItem('cc_mpos')||'0');a.addEventListener('loadedmetadata',()=>{if(sp>0&&sp<a.duration)a.currentTime=sp},{once:true})}catch(e){}
  const btn=document.createElement('button');btn.className='musicbtn';document.body.appendChild(btn);
  let fade=null;const VOL=.16;
  const fadeTo=(v,ms)=>{clearInterval(fade);const v0=a.volume,t0=performance.now();fade=setInterval(()=>{const p=Math.min(1,(performance.now()-t0)/ms);a.volume=Math.max(0,Math.min(1,v0+(v-v0)*p));if(p>=1){clearInterval(fade);if(v===0)a.pause()}},60)};
  const others=new Set();
  const paint=()=>{btn.textContent=on?'🔊':'🔇';btn.title=on?tx('Music on (tap to mute)','Music on (tap to turn off)'):tx('Music off (tap to play)','Music off (tap to turn on)');btn.setAttribute('aria-label',btn.title);btn.classList.toggle('off',!on)};
  const start=()=>{if(!on||others.size)return;const p=a.play();if(p&&p.then)p.then(()=>fadeTo(VOL,2500)).catch(()=>{})};
  btn.onclick=()=>{on=!on;store.set('cc_music',on);paint();on?start():fadeTo(0,500)};
  paint();start();
  ['pointerdown','keydown','touchstart'].forEach(ev=>addEventListener(ev,function f(){if(a.paused)start();removeEventListener(ev,f)},{passive:true}));
  setInterval(()=>{try{if(!a.paused)sessionStorage.setItem('cc_mpos',a.currentTime)}catch(e){}},1000);
  addEventListener('pagehide',()=>{try{sessionStorage.setItem('cc_mpos',a.currentTime)}catch(e){}});
  /* step aside while the user previews a sound on the sounds page */
  document.addEventListener('play',e=>{const m=e.target;if(m===a||!m||m.muted)return;others.add(m);if(!a.paused)fadeTo(0,300)},true);
  const gone=e=>{const m=e.target;if(m===a)return;others.delete(m);if(!others.size&&on)setTimeout(start,400)};
  document.addEventListener('pause',gone,true);document.addEventListener('ended',gone,true);
})();
/* ===== extras: landing sections, practice card, certificate, lock, clips ===== */
(function(){
const pad=n=>String(n).padStart(3,'0');
const CSX=document.querySelector('script[src*="config.js"]');
const ROOT=CSX?CSX.src.replace(/assets\/config\.js.*$/,''):'';
const isIndex=!!$('.fh');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TOT=()=>window.TOTAL_TOPICS||(window.TOPICS||[]).length||117;
const el=(h)=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild};
function toast(h,ms){let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';document.body.appendChild(t)}t.innerHTML=h;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),ms||4800)}
/* ---------- crypto helpers (lock) ---------- */
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function derive(code,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['decrypt'])}
async function tryCode(code,p){try{const key=await derive(code.trim().toUpperCase(),b64(p.s));const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(p.i)},key,b64(p.c));return new TextDecoder().decode(pt)}catch(e){return null}}
const unlocked=()=>!CFG.locked||!!store.get('cc_code','');
/* ---------- milestones + certificate ---------- */
function certModal(){
  const m=el(`<div class="modal"><div class="mbox"><button class="mx" aria-label="close">✕</button><h3>🏅 ${tx('Your certificate','आपका सर्टिफ़िकेट')}</h3><p>${tx('Type your name the way you want it printed.','जो नाम छपवाना है वो लिखो।')}</p><input id="cn" maxlength="38" placeholder="${tx('Your name','आपका नाम')}" value="${esc(store.get('cc_name',''))}"><canvas id="cc" width="1600" height="1130"></canvas><div class="mact"><button class="btn" id="cdl">⬇ ${tx('Download PNG','PNG डाउनलोड करो')}</button></div></div></div>`);
  document.body.appendChild(m);
  const cv=$('#cc',m),cx=cv.getContext('2d'),inp=$('#cn',m);
  const draw=()=>{
    const nm=(inp.value.trim()||tx('Your Name','आपका नाम'));const W=1600,H=1130,ac='#b6ff1a';
    const g=cx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#050805');g.addColorStop(1,'#0f2a0a');cx.fillStyle=g;cx.fillRect(0,0,W,H);
    cx.strokeStyle=ac;cx.lineWidth=6;cx.strokeRect(50,50,W-100,H-100);cx.lineWidth=2;cx.globalAlpha=.4;cx.strokeRect(76,76,W-152,H-152);cx.globalAlpha=1;
    cx.textAlign='center';const F="'Hind','Noto Sans Devanagari','Segoe UI',Arial,sans-serif";
    cx.fillStyle=ac;cx.font='700 34px '+F;cx.fillText('▶  '+(CFG.brand||'CAPCUT NOOB → PRO').toUpperCase(),W/2,190);
    cx.fillStyle='#eef5e6';cx.font='800 92px '+F;cx.fillText(tx('CERTIFICATE OF COMPLETION','पूर्णता प्रमाण-पत्र'),W/2,360);
    cx.fillStyle='#9bb08e';cx.font='500 36px '+F;cx.fillText(tx('This is awarded to','यह प्रमाण-पत्र दिया जाता है'),W/2,470);
    cx.fillStyle=ac;let fs=120;do{cx.font='800 '+fs+'px '+F;fs-=6}while(cx.measureText(nm).width>W-300&&fs>40);cx.fillText(nm,W/2,640);
    cx.fillStyle=ac;cx.fillRect(W/2-380,672,760,4);
    cx.fillStyle='#eef5e6';cx.font='500 40px '+F;cx.fillText(tx('for completing all '+TOT()+' lessons of the mobile video-editing course','मोबाइल वीडियो-एडिटिंग कोर्स के सभी '+TOT()+' पाठ पूरे करने के लिए'),W/2,770);
    cx.fillStyle='#9bb08e';cx.font='500 30px '+F;cx.fillText(new Date().toLocaleDateString(HI?'hi-IN':'en-GB',{day:'numeric',month:'long',year:'numeric'}),W/2,900);
    cx.font='400 24px '+F;cx.fillText(tx('Independent course. CapCut is a trademark of its owner and is not affiliated with this certificate.','स्वतंत्र कोर्स। CapCut अपने मालिक का ट्रेडमार्क है, इस सर्टिफ़िकेट से उसका कोई संबंध नहीं।'),W/2,1010);
  };
  draw();inp.oninput=()=>{store.set('cc_name',inp.value);draw()};
  $('#cdl',m).onclick=()=>{const a=document.createElement('a');a.download='certificate.png';a.href=cv.toDataURL('image/png');a.click()};
  $('.mx',m).onclick=()=>m.remove();m.onclick=e=>{if(e.target===m)m.remove()};
}
onProg=function(){
  const dn=done.size,tot=TOT(),p=Math.floor(100*dn/tot);const ms=store.get('cc_ms',[]);
  [25,50,75,100].forEach(k=>{if(p>=k&&!ms.includes(k)){ms.push(k);store.set('cc_ms',ms);
    toast(k===100?`🏆 <b>${tx('Course complete!','Course complete!')}</b> <a href="#" id="tcert">${tx('Get your certificate','सर्टिफ़िकेट लो')}</a>`:`🎯 <b>${k}%</b> ${tx('done — keep going!','पूरा — लगे रहो!')}`,6000);
    const tc=$('#tcert');if(tc)tc.onclick=e=>{e.preventDefault();certModal()};}});
};
/* ---------- lock marks on the topic list ---------- */
function markLocks(){
  if(!CFG.locked||unlocked())return;
  $$('#topiclist .trow').forEach(r=>{const m=/topics\/(\d+)/.exec(r.getAttribute('href')||'');if(m&&+m[1]>(CFG.freeCount||8)&&!r.classList.contains('lk')){r.classList.add('lk');const g=r.querySelector('.go');if(g)g.textContent='🔒'}});
}
if($('#topiclist')){new MutationObserver(markLocks).observe($('#topiclist'),{childList:true});markLocks()}
/* ---------- unlock modal ---------- */
function unlockModal(){
  const m=el(`<div class="modal"><div class="mbox sm"><button class="mx" aria-label="close">✕</button><h3>🔓 ${tx('Enter your access code','अपना एक्सेस कोड डालो')}</h3><p>${tx('You get the code after purchase.','कोड खरीदने के बाद मिलता है।')}</p><input id="uc" autocomplete="off" autocapitalize="characters" placeholder="${tx('Access code','एक्सेस कोड')}"><p class="err" id="ue"></p><div class="mact"><button class="btn" id="ub">${tx('Unlock','अनलॉक करो')}</button>${CFG.buyUrl?`<a class="btn ghost" href="${esc(CFG.buyUrl)}" target="_blank" rel="noopener">${tx('Buy access','एक्सेस खरीदो')}</a>`:''}</div></div></div>`);
  document.body.appendChild(m);
  const go=async()=>{const c=$('#uc',m).value.trim();if(!c)return;$('#ue',m).textContent='…';
    const r=CFG.lockCheck?await tryCode(c,CFG.lockCheck):null;
    if(r==='OK'){store.set('cc_code',c.toUpperCase());m.remove();toast('✅ '+tx('Unlocked! Every lesson is open.','अनलॉक हो गया! सारे पाठ खुल गए।'));location.reload()}
    else $('#ue',m).textContent=tx('That code is not correct','The code is not correct')};
  $('#ub',m).onclick=go;$('#uc',m).onkeydown=e=>{if(e.key==='Enter')go()};$('.mx',m).onclick=()=>m.remove();m.onclick=e=>{if(e.target===m)m.remove()};setTimeout(()=>$('#uc',m).focus(),50);
}
window.__unlockModal=unlockModal;
/* ---------- before / after slider ---------- */
function baHTML(){return `<div class="ba" style="--p:50"><div class="ba-l ba-b"><span class="ba-t">${tx('BEFORE','पहले')}</span><div class="ba-clip"><i></i><u></u></div><p>${tx('Raw clip: no captions, flat colour, no sound design.','कच्ची क्लिप: न कैप्शन, न रंग, न साउंड।')}</p></div><div class="ba-l ba-a"><span class="ba-t">${tx('AFTER','बाद में')}</span><div class="ba-clip"><i></i><u></u><span class="ba-cap">${tx('Now it looks <em>pro</em>','अब दिखता है <em>प्रो</em>')}</span><span class="ba-wave">${'<b></b>'.repeat(18)}</span><span class="ba-fx">🔥</span></div><p>${tx('Hook, beat-cuts, captions, LUT colour and SFX.','हुक, बीट-कट, कैप्शन, LUT कलर और SFX।')}</p></div><span class="ba-h"></span><input class="ba-r" type="range" min="2" max="98" value="50" aria-label="${tx('Compare before and after','पहले-बाद की तुलना')}"></div>`}
function initBA(root){
  const r=$('.ba-r',root);let user=false,t0=performance.now();
  const set=v=>root.style.setProperty('--p',v);
  r.oninput=()=>{user=true;set(r.value)};
  const loop=()=>{if(user)return;const v=50+44*Math.sin((performance.now()-t0)/1500);set(v);r.value=v;requestAnimationFrame(loop)};loop();
}
/* ---------- index landing additions ---------- */
if(isIndex){
  /* disclaimer under hero buttons */
  const cta=$('.fh .cta');if(cta)cta.after(el(`<p class="disc">${tx('Independent course · not affiliated with CapCut','स्वतंत्र कोर्स · CapCut से कोई संबंध नहीं')}</p>`));
  /* locked banner */
  if(CFG.locked&&!unlocked()){
    const b=el(`<div class="lockbar"><span>🎁 <b>${tx('First '+(CFG.freeCount||8)+' lessons are free','पहले '+(CFG.freeCount||8)+' पाठ मुफ़्त हैं')}</b> ${CFG.price?'· '+esc(CFG.price):''}</span><span class="lb-a">${CFG.buyUrl?`<a class="btn" href="${esc(CFG.buyUrl)}" target="_blank" rel="noopener">${tx('Unlock all','सब अनलॉक करो')}</a>`:''}<button class="btn ghost" id="lbcode">${tx('I have a code','मेरे पास कोड है')}</button></span></div>`);
    const nv=$('.nav');nv.after(b);$('#lbcode').onclick=unlockModal;
  }else if(CFG.locked){const nv=$('.nav');nv.after(el(`<div class="lockbar ok"><span>✅ ${tx('Full access unlocked','पूरा एक्सेस खुला है')}</span></div>`))}
  /* difference section: trailer + before/after */
  const res=$('#result');
  if(res){
    const hasReel=!!(CFG.reel&&CFG.reel.src);
    const sec=el(`<section class="sec" id="seen"><div class="wrap"><h2 class="rv">${tx('See the difference','फ़र्क खुद देखो')}</h2><p class="sub rv d1">${tx('Drag the slider: the same clip before and after the lessons.','स्लाइडर खींचो: एक ही क्लिप पाठ से पहले और बाद में।')}</p><div class="seen"><div class="seen-a">${baHTML()}</div>${hasReel?`<div class="seen-b"><video controls playsinline preload="metadata" poster="${CFG.reel.poster||ROOT+'assets/trailer.jpg'}" src="${ROOT}${CFG.reel.src}#t=0,${CFG.reel.trailer||40}"></video><small>🎬 ${tx('40-second trailer','40 सेकंड का ट्रेलर')}</small></div>`:''}</div></div></section>`);
    res.after(sec);initBA($('.ba',sec));
    if(hasReel){const v=$('video',sec),end=CFG.reel.trailer||40;v.addEventListener('timeupdate',()=>{if(v.currentTime>=end){v.pause();v.currentTime=0}})}
  }
  /* certificate button */
  const pr=$('.progress');
  if(pr){const cb=el(`<button class="btn ghost certbtn" id="certbtn">🏅 ${tx('Certificate','सर्टिफ़िकेट')}</button>`);pr.after(cb);
    cb.onclick=()=>{if(done.size>=TOT())certModal();else toast('🏅 '+tx('Finish all '+TOT()+' lessons to unlock your certificate ('+(TOT()-done.size)+' to go).','सर्टिफ़िकेट के लिए सभी '+TOT()+' पाठ पूरे करो ('+(TOT()-done.size)+' बाकी)।'))}}
  /* FAQ + final CTA */
  const bon=$('#bonus');
  if(bon){
    const Q=[
     [tx('Do I need the paid version of CapCut?','क्या CapCut का पेड वर्ज़न चाहिए?'),tx('Most of it works on the free app. A few effects, templates or AI tools can be Pro depending on your country and app version, so check inside your app.','ज़्यादातर चीज़ें फ्री ऐप में चलती हैं। कुछ इफ़ेक्ट, टेम्पलेट या AI टूल आपके देश और ऐप वर्ज़न के हिसाब से Pro हो सकते हैं, इसलिए अपने ऐप में जाँच लो।')],
     [tx('Is it for phone or PC?','फ़ोन के लिए है या PC के लिए?'),tx('It is built around the CapCut mobile app: every step is shown on a phone. Most ideas work the same on desktop.','यह CapCut मोबाइल ऐप के हिसाब से बना है: हर स्टेप फ़ोन पर दिखाया गया है। ज़्यादातर बातें डेस्कटॉप पर भी वैसी ही चलती हैं।')],
     [tx('How long does it take?','कितना समय लगेगा?'),tx('About 30-45 minutes a day for 30 days. Or go at your own pace: your progress is saved on this device.','रोज़ करीब 30-45 मिनट, 30 दिन तक। या अपनी रफ़्तार से चलो: आपकी प्रोग्रेस इसी डिवाइस पर सेव रहती है।')],
     [tx('Can I use the music, SFX and PNGs in my videos?','क्या म्यूज़िक, SFX और PNG अपने वीडियो में इस्तेमाल कर सकता हूँ?'),tx('Yes. They are original files made for this course. Use them in your own videos, but do not resell the packs as they are.','हाँ। ये इस कोर्स के लिए बनी ओरिजिनल फ़ाइलें हैं। अपने वीडियो में इस्तेमाल करो, पर पैक को जैसा है वैसा बेचो मत।')],
     [tx('Will I earn money after this?','क्या इसके बाद कमाई होगी?'),tx('No promises. The Earning section shows how to build samples, message clients and price your work. Results depend on your effort.','कोई वादा नहीं। कमाई वाले सेक्शन में सैंपल बनाना, क्लाइंट को मैसेज करना और रेट तय करना सिखाया है। नतीजा आपकी मेहनत पर निर्भर है।')],
     [tx('What about refunds?','रिफ़ंड का क्या?'),esc(CFG.refund||tx('The seller sets the refund policy: see the purchase page.','रिफ़ंड पॉलिसी विक्रेता तय करता है: खरीद वाला पेज देखो।'))],
     [tx('Is this official CapCut content?','क्या यह CapCut का आधिकारिक कंटेंट है?'),tx('No. It is an independent course. CapCut is a trademark of its owner.','नहीं। यह एक स्वतंत्र कोर्स है। CapCut अपने मालिक का ट्रेडमार्क है।')]];
    const wa=CFG.whatsapp?`https://wa.me/${String(CFG.whatsapp).replace(/\D/g,'')}?text=${encodeURIComponent('Hi, I have a question about the course')}`:'';
    const tg=CFG.telegram||'';
    const sec=el(`<section class="sec" id="faq"><div class="wrap"><h2 class="rv">${tx('Questions, answered','सवाल-जवाब')}</h2><div class="faq">${Q.map(q=>`<details><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('')}</div>
      <div class="endcta"><h3 class="disp">${tx('Ready to go from Noob to Pro?','Noob से Pro बनने के लिए तैयार?')}</h3><p>${CFG.locked&&!unlocked()?tx('Start with the free lessons. Unlock everything whenever you are ready.','मुफ़्त पाठों से शुरू करो। जब चाहो सब अनलॉक कर लो।'):tx('Pick up where you left off.','जहाँ छोड़ा था वहीं से आगे बढ़ो।')}</p>
      <div class="cta"><a class="btn" href="#topics">▶ ${tx('Start learning','सीखना शुरू करो')}</a>${CFG.locked&&!unlocked()&&CFG.buyUrl?`<a class="btn ghost" href="${esc(CFG.buyUrl)}" target="_blank" rel="noopener">${tx('Unlock all','सब अनलॉक करो')}${CFG.price?' · '+esc(CFG.price):''}</a>`:''}${wa?`<a class="btn ghost" href="${wa}" target="_blank" rel="noopener">💬 ${tx('Ask on WhatsApp','WhatsApp पर पूछो')}</a>`:''}${tg?`<a class="btn ghost" href="${esc(tg)}" target="_blank" rel="noopener">✈️ Telegram</a>`:''}</div></div></div></section>`);
    bon.after(sec);
  }
}
/* ---------- topic pages: clip, real recording, practice card ---------- */
const mk=$('#markdone');
if(mk){
  const id=+mk.dataset.id,h1=$('h1'),title=h1?h1.textContent.replace(/^\s*\d+\.\s*/,'').trim():'';
  const bar=mk.closest('.donebar');
  let html='';
  const rc=CFG.reel&&CFG.reel.clips&&CFG.reel.clips[id];
  if(rc)html+=`<div class="clipbox"><h3>🎬 ${tx('Watch it in '+(rc[1]-rc[0])+' seconds','सिर्फ़ '+(rc[1]-rc[0])+' सेकंड में देखो')}</h3><video controls playsinline preload="metadata" src="${ROOT}${CFG.reel.src}#t=${rc[0]},${rc[1]}" data-s="${rc[0]}" data-e="${rc[1]}"></video></div>`;
  if((CFG.realVideos||[]).includes(id))html+=`<div class="clipbox"><h3>🎥 ${tx('Real screen recording','असली स्क्रीन रिकॉर्डिंग')}</h3><video controls playsinline preload="none" src="${ROOT}videos/${pad(id)}.mp4"></video></div>`;
  const items=[tx('Open CapCut and start a new 10-second project.','CapCut खोलो और 10 सेकंड का नया प्रोजेक्ट बनाओ।'),tx('Try this lesson on it: '+esc(title),'इस पाठ को उस पर आज़माओ: '+esc(title)),tx('Export it, then compare with the original. Keep the result for your portfolio.','एक्सपोर्ट करो और ओरिजिनल से तुलना करो। रिज़ल्ट पोर्टफ़ोलियो के लिए रखो।')];
  const pk='pr_'+id;const ps=store.get(pk,[]);
  html+=`<div class="practice"><h3>⏱ ${tx('2-minute practice','2 मिनट की प्रैक्टिस')}</h3><ul>${items.map((x,k)=>`<li class="${ps.includes(k)?'on':''}" data-k="${k}">${x}</li>`).join('')}</ul></div>`;
  const box=el(`<div class="xtra">${html}</div>`);
  if(bar)bar.before(box);else mk.before(box);
  $$('.practice li',box).forEach(li=>li.onclick=()=>{li.classList.toggle('on');store.set(pk,$$('.practice li.on',box).map(x=>+x.dataset.k))});
  $$('video[data-s]',box).forEach(v=>{const s=+v.dataset.s,e=+v.dataset.e;const fix=()=>{if(v.currentTime<s-.3||v.currentTime>e)v.currentTime=s};v.addEventListener('loadedmetadata',fix);v.addEventListener('play',fix);v.addEventListener('timeupdate',()=>{if(v.currentTime>=e){v.pause();v.currentTime=s}})});
}
})();

})();
