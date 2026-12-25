const app=document.getElementById('app'),live=document.getElementById('live'),themeBtn=document.getElementById('theme'),fxl=document.getElementById('fx');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const roleOf=(st,p)=>(st.roles&&st.roles[p])||p;
const total=st=>st.turns.reduce((n,t)=>n+(t.need||1),0);

/* sound: adaptive multi-voice chiptune engine + character voice blips + SFX, no files */
const snd={on:true,music:false};
try{const v=JSON.parse(localStorage.getItem('wa-snd')||'{}');if(typeof v.on==='boolean')snd.on=v.on;if(typeof v.music==='boolean')snd.music=v.music}catch(e){}
let AC=null,mus=0,curTrack='none',stepIdx=0;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){AC=null}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(f,d,type,v,t0,slide,force){
  const a=(snd.on||force)?ac():null;if(!a||!f)return;
  const t=a.currentTime+(t0||0),o=a.createOscillator(),g=a.createGain();
  o.type=type||'square';o.frequency.setValueAtTime(f,t);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(40,f*slide),t+d);
  const peak=v||.055;
  g.gain.setValueAtTime(.0001,t);
  g.gain.linearRampToValueAtTime(peak,t+.008);
  g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.03);
}
function noise(d,v,t0,force){
  const a=(snd.on||force)?ac():null;if(!a)return;
  const t=a.currentTime+(t0||0),n=Math.max(1,Math.floor(a.sampleRate*d)),b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);
  for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*(1-i/n);
  const s=a.createBufferSource(),g=a.createGain();
  s.buffer=b;g.gain.setValueAtTime(v||.07,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  s.connect(g);g.connect(a.destination);s.start(t);
}
const SFX={
  blip:()=>tone(880,.05,'square',.035),
  whoosh:()=>{noise(.09,.04);tone(420,.11,'triangle',.04,0,1.7)},
  hit:()=>{noise(.12,.09);tone(520,.2,'square',.06,0,.35)},
  crit:()=>{noise(.16,.11);[660,990,1320].forEach((f,i)=>tone(f,.12,'square',.055,i*.045))},
  objection:()=>{[440,554,659,880].forEach((f,i)=>tone(f,.09,'square',.055,i*.035))},
  shatter:()=>{noise(.22,.06);[1568,1319,1047,1760].forEach((f,i)=>tone(f,.1,'triangle',.05,i*.045))},
  fever:()=>{[523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,.1,'square',.05,i*.045))},
  gauge:()=>{[587,784,988,1175].forEach((f,i)=>tone(f,.11,'triangle',.06,i*.05))},
  break:()=>{noise(.14,.08);tone(360,.28,'sawtooth',.06,0,.28)},
  miss:()=>tone(240,.32,'sawtooth',.06,0,.45),
  clank:()=>{tone(300,.16,'square',.05);tone(318,.16,'square',.05);noise(.05,.05)},
  win:()=>[392,523,659,784,659,784,1047].forEach((f,i)=>tone(f,.17,'square',.055,i*.11)),
  level:()=>[523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,.15,'square',.055,i*.08)),
  star:()=>tone(1319,.14,'triangle',.07),
  badge:()=>[784,1047,1568].forEach((f,i)=>tone(f,.14,'triangle',.06,i*.07)),
  start:()=>[262,330,392,523].forEach((f,i)=>tone(f,.1,'square',.05,i*.06)),
  stamp:()=>{noise(.14,.12);tone(150,.18,'square',.07,0,.4)},
  alarm:()=>{tone(740,.12,'square',.045,0);tone(560,.14,'square',.045,.14)},
  voice:f=>{const m={owl:[680,.024,'triangle',.02],ai:[1040,.018,'square',.013],swarm:[980,.018,'square',.013],golem:[175,.028,'triangle',.022],wyvern:[195,.028,'sawtooth',.015],worm:[220,.026,'triangle',.02],phantom:[540,.024,'triangle',.017],unsettled:[580,.024,'triangle',.017],ghost:[620,.022,'triangle',.017],imp:[720,.022,'square',.013]};const v=m[f]||[490,.02,'square',.013];tone(v[0]+(Math.random()*44-22),v[1],v[2],v[3])},
  tick:()=>tone(1400,.012,'square',.01),
  hpTick:()=>tone(620,.03,'triangle',.025),
  charge:()=>[330,440,587,784].forEach((f,i)=>tone(f,.09,'triangle',.045,i*.035,1.15)),
  thunder:()=>{noise(.24,.12,0);tone(960,.08,'sawtooth',.06,0,.22);tone(140,.28,'square',.075,.03,.38);noise(.14,.07,.12)},
  beam:()=>{tone(520,.22,'sawtooth',.045,0,1.9);tone(880,.2,'triangle',.05,.03,1.4);noise(.16,.05,.02)},
  gavelDrop:()=>{tone(760,.14,'triangle',.04,0,.28);noise(.2,.14,.14);tone(115,.26,'square',.085,.14,.42);tone(440,.14,'triangle',.05,.15,1.2)},
  volley:()=>[520,660,820].forEach((f,i)=>{tone(f,.08,'square',.045,i*.065,1.35);noise(.05,.04,i*.065)}),
  superHit:()=>{noise(.3,.14,0);[262,392,523,659,784,1047].forEach((f,i)=>tone(f,.18,'square',.055,i*.04));tone(110,.36,'sawtooth',.08,.06,.45)},
  bossAtk:()=>{tone(290,.2,'sawtooth',.055,0,.48);noise(.14,.06,.04)},
  ultCharge:()=>{[392,523,659,784,1047].forEach((f,i)=>tone(f,.14,'square',.05,i*.04,1.18));tone(196,.28,'triangle',.06,0,2.2)},
  ultBeam:()=>{noise(.36,.09,0);tone(240,.34,'sawtooth',.065,0,2.6);tone(480,.34,'square',.045,.02,1.9);tone(960,.28,'triangle',.04,.06,1.3)},
  ultSlash:i=>{const f=680+(i||0)*110;noise(.07,.07,0);tone(f,.09,'sawtooth',.055,0,.35);tone(f*1.5,.06,'square',.035,.01,.5)},
  ultMeteor:i=>{const f=440+(i||0)*45;tone(f,.09,'triangle',.045,0,1.55);noise(.06,.05,.04)},
  ultBoom:()=>{noise(.42,.15,0);tone(110,.45,'sawtooth',.09,0,.32);tone(165,.38,'square',.065,.02,.4);[523,659,784,1047,1319].forEach((f,i)=>tone(f,.22,'triangle',.05,i*.035))},
  glassCrack:()=>[1960,2340,1760].forEach((f,i)=>tone(f,.06,'triangle',.045,i*.04)),
  chainSnap:()=>{noise(.06,.08,0);tone(480,.08,'square',.055,0,1.6);tone(720,.07,'triangle',.04,.02,.7)},
  impactFlash:()=>{noise(.14,.16,0);tone(90,.22,'sine',.11,0,.35)},
  bossCharge:()=>{[220,196,175,147].forEach((f,i)=>tone(f,.12,'sawtooth',.05,i*.045,.88));noise(.16,.06,.02)},
  bossSubBoom:i=>{const f=180-(i||0)*16;noise(.16,.11,0);tone(Math.max(70,f),.18,'square',.075,0,.38)},
  bossFinalBoom:()=>{noise(.48,.16,0);tone(95,.5,'sawtooth',.1,0,.28);[392,523,659,784,1047].forEach((f,i)=>tone(f,.2,'square',.05,i*.045))}
};
const TRACKS={
  title:{ms:140,lead:[392,0,523,0,659,784,659,523,587,0,698,0,880,784,698,587,659,0,784,0,1047,988,880,784,659,523,587,659,523,0,0,0],bass:[131,131,196,196,147,147,196,196],arp:[523,659,784,1047],hat:0},
  map:{ms:135,lead:[523,0,659,0,784,0,659,523,587,0,698,0,880,0,698,587,523,659,784,1047,988,784,659,587,523,0,392,0,523,0,0,0],bass:[131,131,196,196,147,147,98,98],arp:null,hat:0},
  battle:{ms:112,lead:[330,0,392,440,494,0,440,392,330,0,294,330,392,0,330,0,440,0,523,587,659,0,587,523,494,440,392,440,330,0,0,0],bass:[110,110,165,165,98,98,147,147],arp:null,hat:1},
  finalBoss:{ms:96,lead:[587,0,698,880,932,880,698,587,554,0,659,880,1047,880,659,554,587,698,880,1175,1109,880,698,659,587,0,440,554,587,0,0,0],bass:[147,294,147,294,139,277,139,277,131,262,117,233,110,220,147,110],arp:[587,698,880,1175],hat:2},
  fever:{ms:98,lead:[523,659,784,0,880,784,659,523,587,698,880,0,1047,880,784,698,659,784,1047,0,1175,1047,880,784,659,587,523,659,784,880,1047,0],bass:[131,131,196,196,147,147,220,220],arp:[1047,1319,1568,1319],hat:2},
  danger:{ms:92,lead:[440,0,523,440,587,0,523,494,440,0,659,0,587,523,494,440],bass:[110,220,110,220],arp:[880,1047,1319,1047],hat:2},
  rapid:{ms:98,lead:[659,0,784,0,880,0,784,659,587,0,698,0,784,0,659,587],bass:[165,165,147,147],arp:null,hat:2},
  verdict:{ms:135,lead:[523,659,784,0,1047,0,784,659,587,698,880,0,784,659,523,0],bass:[131,196,147,196],arp:null,hat:0}
};
function desiredTrack(){
  if(!snd.on||!snd.music||document.hidden)return'none';
  if(S.screen==='title')return'title';
  if(S.screen==='rapid'){if(R&&R.phase==='done')return'verdict';if(R&&R.phase==='q'&&R.left<10000)return'danger';return'rapid'}
  if(S.screen==='endless'){if(E&&E.phase==='done')return'verdict';if(E&&E.hearts===1)return'danger';if(E&&E.streak>=5)return'fever';return'battle'}
  if(S.screen==='daily'){if(D&&D.phase==='done')return'verdict';if(D&&D.grid.filter(x=>x==='R').length>=2)return'danger';return'battle'}
  if(S.screen==='battle'){
    const st=STAGES[S.st];
    if(S.phase==='won')return'verdict';
    if(S.phase==='intro')return(st&&st.id==='unsettled')?'finalBoss':'map';
    if(st&&S.harm>=st.harmMax-1&&S.phase==='turn')return'danger';
    if(S.combo>=5)return'fever';
    return(st&&st.id==='unsettled')?'finalBoss':'battle';
  }
  if(S.screen==='verdict'||S.screen==='end'||S.screen==='card')return'verdict';
  if(S.screen==='practice')return'map';
  return'map';
}
function syncMusic(){
  const want=desiredTrack();
  if(want===curTrack)return;
  clearInterval(mus);mus=0;curTrack=want;
  if(want==='none')return;
  const tr=TRACKS[want];stepIdx=0;
  mus=setInterval(()=>{
    if(!snd.on||!snd.music||document.hidden)return;
    const f=tr.lead[stepIdx%tr.lead.length];
    if(f)tone(f,.12,'square',.018,0,0,true);
    if(stepIdx%4===0)tone(tr.bass[(stepIdx>>2)%tr.bass.length],.26,'triangle',.038,0,0,true);
    if(tr.arp&&stepIdx%2===1)tone(tr.arp[(stepIdx>>1)%tr.arp.length],.07,'triangle',.016,0,0,true);
    if(tr.hat===1&&stepIdx%4===2)noise(.03,.015,0,true);
    if(tr.hat===2&&stepIdx%2===1)noise(.03,.02,0,true);
    stepIdx++;
  },tr.ms);
}
document.addEventListener('visibilitychange',syncMusic);
function soundUI(){
  const a=document.getElementById('snd'),l=!snd.on?'Mute':snd.music?'Music':'SFX';
  a.textContent=l;a.setAttribute('aria-label',l+'. Press M or click to switch between sound, sound with music, and muted.');
  try{localStorage.setItem('wa-snd',JSON.stringify(snd))}catch(e){}
  syncMusic();
}

/* visual effects, boss splash, evidence drawer, combat choreography */
let queue=[],bTimers=new Set(),vfxRaf=0;
function bWait(fn,ms){const id=setTimeout(()=>{bTimers.delete(id);fn()},ms);bTimers.add(id);return id}
function closeEvidence(resume){
  const m=document.getElementById('ev-modal');
  if(!m)return false;
  m.remove();
  if(resume&&S.screen==='battle'&&S.phase==='turn'){resumeQuick();renderQbar()}
  return true;
}
function openEvidence(){
  if(S.screen!=='battle'||S.phase!=='turn')return;
  if(document.getElementById('ev-modal'))return;
  const st=STAGES[S.st],items=EVIDENCE[st.id]||[];
  pauseQuick();
  const d=document.createElement('div');d.className='ev-modal';d.id='ev-modal';
  d.innerHTML=`<div class="ev-sheet" role="dialog" aria-modal="true" aria-labelledby="ev-title">
    <div class="ev-head"><h2 id="ev-title">Case Evidence · ${esc(st.name)}</h2><button class="btn ghost" data-act="close-ev"><span>Close</span><kbd class="keycap">Esc</kbd></button></div>
    <p class="small">${esc(st.case)} · Quick Bonus timer is paused while reading exhibits.</p>
    <div class="ev-grid">${items.map(it=>`<div class="ev-card"><div class="ev-top">${sprite(it.spr)}<b>${esc(it.t)}</b></div><p>${esc(it.x)}</p></div>`).join('')}</div>
  </div>`;
  d.addEventListener('click',e=>{if(e.target===d){SFX.blip();closeEvidence(true)}});
  document.body.appendChild(d);
}
function showBossSplash(st,idx){
  SFX.start();
  if(reduce)return;
  fxl.querySelectorAll('.bsplash').forEach(x=>x.remove());
  const d=document.createElement('div');d.className='bsplash';d.id='bsplash';
  d.innerHTML=`<div class="bs-box"><div class="bs-case">CASE 0${idx+1} · ${esc(st.case)}</div>${sprite(st.beast.spr)}<div class="bs-name">${esc(st.beast.name)}</div></div>`;
  d.addEventListener('click',()=>d.remove());
  fxl.appendChild(d);
  bWait(()=>d.remove(),950);
}
function clearBattleTimers(){
  bTimers.forEach(clearTimeout);bTimers.clear();
  if(vfxRaf){cancelAnimationFrame(vfxRaf);vfxRaf=0}
  clearInterval(tw);tw=0;
  S.animating=false;S.shatteringMinion=false;
  closeEvidence(false);
  fxl.querySelectorAll('.bsplash').forEach(x=>x.remove());
  const ab=document.getElementById('arena-back-fx');if(ab)ab.innerHTML='';
  const af=document.getElementById('arena-fx');if(af)af.innerHTML='';
  const ar=document.getElementById('arena');
  if(ar){
    ar.classList.remove('hitstop','shake','shake-hard','ult-active');
    ar.querySelectorAll('.mem').forEach(m=>m.classList.remove('lunge','hero-cast','hero-vanish','ghost-pass'));
    ar.querySelectorAll('.foe').forEach(f=>f.classList.remove('hurt','foe-lunge','collapsing','stagger'));
  }
  const v=document.getElementById('victim-bar');if(v)v.classList.remove('vhurt');
}
function later(f){queue.push(f)}
function flush(){const fs=queue;queue=[];requestAnimationFrame(()=>fs.forEach(f=>{try{f()}catch(e){}}))}
function at(sel){const el=document.querySelector(sel);if(!el)return {x:innerWidth/2,y:innerHeight/2};const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/3}}
function floatText(txt,cls,sel,dy){const p=at(sel),d=document.createElement('div');d.className='float '+cls;d.textContent=txt;d.style.left=p.x+'px';d.style.top=(p.y+(dy||0))+'px';fxl.appendChild(d);setTimeout(()=>d.remove(),1150)}
function burst(sel,colors,count){if(reduce)return;const p=at(sel),n=count||18;for(let i=0;i<n;i++){const s=document.createElement('i'),a=Math.random()*Math.PI*2,r=40+Math.random()*75;s.className='spark';s.style.left=p.x+'px';s.style.top=p.y+'px';s.style.setProperty('--dx',Math.cos(a)*r+'px');s.style.setProperty('--dy',Math.sin(a)*r+'px');s.style.background=colors[i%colors.length];fxl.appendChild(s);setTimeout(()=>s.remove(),750)}}
function shake(hard){if(reduce)return;const a=document.querySelector('.arena');if(a){const cls=hard?'shake-hard':'shake';a.classList.remove('shake','shake-hard');void a.offsetWidth;a.classList.add(cls)}}
function flash(c){if(reduce)return;fxl.querySelectorAll('.flash').forEach(x=>x.remove());const d=document.createElement('div');d.className='flash';d.style.background=c;fxl.appendChild(d);setTimeout(()=>d.remove(),360)}
function confetti(n){if(reduce||fxl.querySelectorAll('.conf').length>120)return;const cs=['#ffd23f','#ff5a5f','#5ff2c8','#7fe3ff','#e86a92','#ffffff'];for(let i=0;i<n;i++){const c=document.createElement('i');c.className='conf';c.style.left=Math.random()*100+'vw';c.style.background=cs[i%cs.length];c.style.animationDelay=(Math.random()*.6)+'s';c.style.setProperty('--r',(Math.random()*720-360)+'deg');fxl.appendChild(c);setTimeout(()=>c.remove(),2800)}}
function banner(t){fxl.querySelectorAll('.banner').forEach(x=>x.remove());const d=document.createElement('div');d.className='float banner';d.textContent=t;d.style.left='50%';d.style.top='26%';fxl.appendChild(d);setTimeout(()=>d.remove(),1300)}
function toast(b){SFX.badge();let box=fxl.querySelector('.toasts');if(!box){box=document.createElement('div');box.className='toasts';fxl.appendChild(box)}const d=document.createElement('div');d.className='toast win';d.innerHTML=`${sprite('medal')}<span><b>Trophy unlocked</b>${esc(b.t)}: ${esc(b.x)}</span>`;while(box.children.length>=3)box.firstChild.remove();box.appendChild(d);live.textContent='Trophy unlocked: '+b.t;setTimeout(()=>d.remove(),3400)}
function levelUp(l){SFX.level();confetti(45);fxl.querySelectorAll('.lvl').forEach(x=>x.remove());const d=document.createElement('div');d.className='lvl';d.innerHTML=`<div class="rays"></div><div class="win lvbox"><b>Level up!</b><span>Lv ${l} · ${RANKS[l-1]}</span><small>Tap to continue</small></div>`;d.addEventListener('click',()=>d.remove());fxl.appendChild(d);live.textContent=`Level up! You are now level ${l}, ${RANKS[l-1]}.`;setTimeout(()=>d.remove(),2600)}

function arenaCenter(el,ar){
  const r=el.getBoundingClientRect(),a=ar.getBoundingClientRect();
  return{x:r.left-a.left+r.width/2,y:r.top-a.top+r.height/2};
}
const ULT_META={
  misrep:{title:'TRUTH PRISM: OMNISLASH!',sub:'NEGLIGENT MISREPRESENTATION',style:'omnislash',c1:'#5ff2c8',c2:'#ffd23f',stamp:'VERDICT!'},
  bias:{title:'DISPARATE IMPACT: OMNISLASH!',sub:'EQUAL PROTECTION OVERDRIVE',style:'omnislash',c1:'#7fe3ff',c2:'#ffd23f',stamp:'STRIKE!'},
  consumer:{title:'ENFORCER JUDGMENT: OMNISLASH!',sub:'PUBLIC ENFORCEMENT',style:'omnislash',c1:'#5ff2c8',c2:'#7fe3ff',stamp:'ENFORCED!'},
  riddle:{title:'HIGH COURT DISCOVERY!',sub:'LEGAL ANALYSIS',style:'omnislash',c1:'#7fe3ff',c2:'#ffd23f',stamp:'SETTLED!'},
  product:{title:'THUNDER RECALL: LUMINAIRE!',sub:'PRODUCT DEFECT',style:'thunder',c1:'#7fe3ff',c2:'#ffd23f',stamp:'RECALLED!'},
  warn:{title:'WARNING BOLT TEMPEST!',sub:'FAILURE TO WARN',style:'thunder',c1:'#ffd23f',c2:'#ff8c42',stamp:'ALERT!'},
  negligence:{title:'DUTY OF CARE TEMPEST!',sub:'NEGLIGENCE',style:'thunder',c1:'#7fe3ff',c2:'#5ff2c8',stamp:'BREACHED!'},
  pay:{title:'SUPREME GAVEL APOCALYPSE!',sub:'DAMAGES ORDER',style:'gavel',c1:'#ffd23f',c2:'#ff5a5f',stamp:'ORDERED!'},
  contract:{title:'CONTRACT BREAKER GAVEL!',sub:'BREACH OF CONTRACT',style:'gavel',c1:'#ffd23f',c2:'#5ff2c8',stamp:'BROKEN!'},
  agency:{title:'CHAIN OF COMMAND BARRAGE!',sub:'AGENCY CLAIM',style:'volley',c1:'#5ff2c8',c2:'#ffd23f',stamp:'UNISON!'},
  group:{title:'COLLECTIVE OVERDRIVE!',sub:'15,000-STRONG UNISON',style:'volley',c1:'#ffd23f',c2:'#5ff2c8',stamp:'CLASS ACT!'},
  shatter:{title:'OBJECTION! DIMENSION CUT!',sub:'LOOPHOLE SHATTER',style:'dimcut',c1:'#5ff2c8',c2:'#ffd23f',stamp:'OBJECTION!'},
  chains:{title:'OVERRULED! SEAL BREAKER!',sub:'LOOPHOLE SHATTER',style:'chains',c1:'#ffd23f',c2:'#ff5a5f',stamp:'OVERRULED!'}
};
function vfxEl(af,cls,html,style,ms){
  const d=document.createElement('div');
  d.className=cls;
  if(html)d.innerHTML=html;
  if(style)Object.keys(style).forEach(k=>{if(k.startsWith('--'))d.style.setProperty(k,style[k]);else d.style[k]=style[k]});
  af.appendChild(d);
  bWait(()=>d.remove(),ms);
  return d;
}
function spawnRing(af,pt,color,big){
  vfxEl(af,'vfx-ring'+(big?' big':''),'',{left:pt.x+'px',top:pt.y+'px',borderColor:color,boxShadow:`0 0 12px ${color},inset 0 0 8px ${color}`},big?520:420);
}
function spawnCinemaBars(af,dur){
  vfxEl(af,'vfx-lbox-t','',{animationDuration:dur+'ms'},dur+30);
  vfxEl(af,'vfx-lbox-b','',{animationDuration:dur+'ms'},dur+30);
}
function spawnCutIn(af,sprName,actorName,title,sub,c1,c2,isSuper,stamp,isFoe){
  const dur=isSuper?760:isFoe?620:660;
  const stHtml=stamp?`<div class="vfx-stamp" style="--c1:${c1};--c2:${c2}">${esc(stamp)}</div>`:'';
  vfxEl(af,'vfx-cutin'+(isSuper?' super':'')+(isFoe?' foe':''),
    `<div class="vfx-cutin-spr">${sprite(sprName)}<i class="vfx-glint" aria-hidden="true"></i></div>
     <div class="vfx-cutin-txt">${stHtml}<div class="vfx-cutin-sub">${esc(actorName)} · ${esc(sub)}</div><div class="vfx-cutin-title">${esc(title)}</div></div>`,
    {'--c1':c1,'--c2':c2,animationDuration:dur+'ms'},dur+30);
}
const BOSS_ULT={
  phantom:{title:'HALLUCINATED CLAUSE!',sub:'BOOK NOW, CLAIM LATER',c1:'#ff5a5f',c2:'#c77dff',stamp:'DENIED!'},
  worm:{title:'9-SECOND WIPEOUT!',sub:'RM -RF /PRODUCTION',c1:'#5ef06b',c2:'#ff5a5f',stamp:'WIPED!'},
  golem:{title:'1:50 AM AUTO-REJECT!',sub:'AUTOMATED SCREENING CUT',c1:'#ff3b4e',c2:'#ffd23f',stamp:'REJECTED!'},
  wyvern:{title:'BLIND-HIGHWAY FIRESTORM!',sub:'EYES OFF THE ROAD',c1:'#ff5a2a',c2:'#ffd23f',stamp:'IMPACT!'},
  swarm:{title:'SANDBOX BREAKOUT!',sub:'EXPLOIT SWARM DEPLOYED',c1:'#ff4fd8',c2:'#5ff2c8',stamp:'BREACH!'},
  unsettled:{title:'UNSETTLED DOCTRINE!',sub:'NO BINDING PRECEDENT',c1:'#a879ff',c2:'#ffd23f',stamp:'OPEN LAW!'},
  ghost:{title:'"THE AI DID IT!"',sub:'BLAME-SHIFT LOOPHOLE',c1:'#7fe3ff',c2:'#ff5a5f',stamp:'LOOPHOLE!'},
  imp:{title:'FINE-PRINT AMBUSH!',sub:'CLAUSE 42.9(b) TRAP',c1:'#ff5a5f',c2:'#ffd23f',stamp:'FINE PRINT!'}
};
function runDualCanvas(ar,ab,af,duration,drawFrame){
  if(vfxRaf){cancelAnimationFrame(vfxRaf);vfxRaf=0}
  if(ab)ab.querySelectorAll('.vfx-canvas').forEach(c=>c.remove());
  af.querySelectorAll('.vfx-canvas').forEach(c=>c.remove());
  const W=Math.max(200,ar.clientWidth),H=Math.max(200,ar.clientHeight);
  const dpr=Math.min(window.devicePixelRatio||1,2);
  const mk=host=>{
    if(!host)return null;
    const c=document.createElement('canvas');c.className='vfx-canvas';
    c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);
    c.style.width=W+'px';c.style.height=H+'px';
    host.appendChild(c);
    const ctx=c.getContext('2d');if(!ctx){c.remove();return null}
    ctx.scale(dpr,dpr);ctx.imageSmoothingEnabled=false;
    return{c,ctx};
  };
  const back=mk(ab),front=mk(af);
  if(!front){if(back)back.c.remove();return}
  let elapsed=0,last=performance.now();
  function tick(now){
    const rawDt=Math.min(50,Math.max(0,now-last));
    last=now;
    const paused=ar.classList.contains('hitstop');
    const dt=paused?0:rawDt;
    elapsed+=dt;
    if(back)back.ctx.clearRect(0,0,W,H);
    front.ctx.clearRect(0,0,W,H);
    try{drawFrame(back?back.ctx:null,front.ctx,elapsed,dt,W,H)}catch(e){}
    if(elapsed<duration&&front.c.isConnected){
      vfxRaf=requestAnimationFrame(tick);
    }else{
      vfxRaf=0;
      if(back)back.c.remove();
      front.c.remove();
    }
  }
  vfxRaf=requestAnimationFrame(tick);
}
function rngSeed(s){let x=Math.imul(s|0,2654435761)>>>0;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return((x>>>0)/4294967296)}}
function drawHeroOnCanvas(ctx,sprName,cx,cy,size,flip,glow,alpha){
  if(!ctx)return;
  ctx.save();
  ctx.globalAlpha=(alpha===undefined)?1:alpha;
  ctx.translate(Math.round(cx),Math.round(cy));
  if(glow){
    const gr=ctx.createRadialGradient(0,0,4,0,0,size*0.72);
    gr.addColorStop(0,glow+'aa');gr.addColorStop(0.55,glow+'33');gr.addColorStop(1,'transparent');
    ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,size*0.72,0,Math.PI*2);ctx.fill();
  }
  if(flip)ctx.scale(-1,1);
  drawSprCanvas(ctx,sprName,-size/2,-size/2,size/16);
  ctx.restore();
}
function drawSpeedlines(ctx,W,H,cx,cy,t,color,alpha){
  if(!ctx||alpha<=0)return;
  ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=color;
  const maxR=Math.hypot(W,H)*0.95,n=32;
  for(let i=0;i<n;i++){
    const a=(Math.PI*2*i/n)+Math.sin(t*0.009+i)*0.03;
    const shift=((t*1.1+i*97)%160)/160;
    const r0=maxR*(0.2+shift*0.3),r1=maxR;
    ctx.lineWidth=(i%3===0)?4.5:2;
    ctx.beginPath();
    ctx.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);
    ctx.lineTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);
    ctx.stroke();
  }
  ctx.restore();
}
function drawChargeMotes(ctx,cx,cy,prog,c1,c2){
  if(!ctx)return;
  const p=Math.max(0,Math.min(1,prog));
  ctx.save();
  const pw=(28+Math.sin(p*20)*6)*(1-p*0.18);
  const gr=ctx.createLinearGradient(cx-pw,0,cx+pw,0);
  gr.addColorStop(0,'transparent');gr.addColorStop(0.5,c1+'cc');gr.addColorStop(1,'transparent');
  ctx.globalAlpha=0.78*(p<0.9?1:(1-p)*10);
  ctx.fillStyle=gr;ctx.fillRect(cx-pw,0,pw*2,cy+34);
  for(let i=0;i<40;i++){
    const phase=((p*1.75)+(i*0.071))%1;
    const r=(1-phase)*96+6;
    const ang=i*0.58+phase*5;
    const x=Math.round(cx+Math.cos(ang)*r),y=Math.round(cy+Math.sin(ang)*r*0.76);
    const sz=(i%4===0)?6:4;
    ctx.globalAlpha=Math.min(1,phase*1.8)*(1-phase*0.2);
    ctx.fillStyle=(i%3===0)?'#ffffff':(i%2===0)?c1:c2;
    ctx.fillRect(x-sz/2,y-sz/2,sz,sz);
  }
  const cr=6+p*22+Math.sin(p*42)*2;
  ctx.globalAlpha=0.95;
  ctx.fillStyle=c1;ctx.beginPath();ctx.arc(cx,cy,cr+5,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(cx,cy,cr*0.62,0,Math.PI*2);ctx.fill();
  ctx.restore();
}
function drawImpactFrame(ctx,W,H,cx,cy,invert){
  ctx.save();
  ctx.fillStyle=invert?'#060812':'#ffffff';
  ctx.fillRect(0,0,W,H);
  const spikeCol=invert?'#ffffff':'#060812';
  ctx.fillStyle=spikeCol;
  const maxR=Math.hypot(W,H)*1.05,n=22;
  for(let i=0;i<n;i++){
    const a=Math.PI*2*i/n+(invert?0.1:0);
    const sp=0.055+(i%3)*0.025;
    const r0=28+(i%2)*14;
    ctx.beginPath();
    ctx.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);
    ctx.lineTo(cx+Math.cos(a-sp)*maxR,cy+Math.sin(a-sp)*maxR);
    ctx.lineTo(cx+Math.cos(a+sp)*maxR,cy+Math.sin(a+sp)*maxR);
    ctx.closePath();ctx.fill();
  }
  ctx.fillStyle=spikeCol;ctx.beginPath();ctx.arc(cx,cy,26,0,Math.PI*2);ctx.fill();
  ctx.restore();
}
function drawHelixBeam(ctx,x1,y1,x2,y2,t,width,c1,c2,fade){
  if(fade<=0)return;
  const dx=x2-x1,dy=y2-y1,len=Math.max(24,Math.hypot(dx,dy)),ang=Math.atan2(dy,dx);
  const w=width*(0.88+Math.sin(t*0.1)*0.12)*fade;
  ctx.save();ctx.translate(x1,y1);ctx.rotate(ang);
  ctx.globalAlpha=0.35*fade;ctx.fillStyle=c1;ctx.fillRect(0,-w*0.95,len,w*1.9);
  ctx.globalAlpha=0.92*fade;ctx.fillStyle=c1;ctx.fillRect(0,-w*0.5,len,w);
  ctx.fillStyle=c2;ctx.fillRect(0,-w*0.3,len,w*0.6);
  ctx.fillStyle='#ffffff';ctx.fillRect(0,-w*0.15,len,w*0.3);
  [1,-1].forEach((dir,idx)=>{
    ctx.strokeStyle=idx===0?'#ffffff':c2;
    ctx.lineWidth=Math.max(3,w*0.16);
    ctx.lineCap='round';ctx.beginPath();
    const steps=26;
    for(let i=0;i<=steps;i++){
      const px=(i/steps)*len;
      const py=Math.sin(px*0.045-t*0.035)*w*0.58*dir;
      i?ctx.lineTo(px,py):ctx.moveTo(px,py);
    }
    ctx.stroke();
  });
  for(let k=0;k<4;k++){
    const rx=((t*1.35+k*68)%Math.max(40,len));
    ctx.strokeStyle='#ffffff';ctx.lineWidth=3.5;ctx.globalAlpha=0.85*fade;
    ctx.beginPath();ctx.ellipse(rx,0,9,w*0.72,0,0,Math.PI*2);ctx.stroke();
  }
  ctx.globalAlpha=fade;
  ctx.fillStyle=c2;ctx.beginPath();ctx.arc(0,0,w*0.62,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(0,0,w*0.36,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=c1;ctx.beginPath();ctx.arc(len,0,w*0.95,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(len,0,w*0.54,0,Math.PI*2);ctx.fill();
  ctx.restore();
}
function drawAnimeSlash(ctx,cx,cy,r,ang,prog,c1,c2){
  const p=Math.max(0,Math.min(1,prog));
  if(p<=0||p>=1)return;
  const a=p<0.22?p/0.22:(1-(p-0.22)/0.78);
  const thick=(1-p*0.4)*18;
  ctx.save();ctx.translate(cx,cy);ctx.rotate(ang);ctx.globalAlpha=a;
  const drawBlade=(len,w,col)=>{
    ctx.fillStyle=col;
    ctx.beginPath();
    ctx.moveTo(-len,0);
    ctx.quadraticCurveTo(0,-w,len,0);
    ctx.quadraticCurveTo(0,w*0.32,-len,0);
    ctx.closePath();ctx.fill();
  };
  const reach=r*(0.65+Math.min(1,p*2.6)*0.55);
  drawBlade(reach*1.12,thick*1.35,c1);
  drawBlade(reach,thick*0.82,c2);
  drawBlade(reach*0.92,thick*0.42,'#ffffff');
  if(p<0.45){
    const gs=16*(1-p/0.45);
    ctx.fillStyle='#ffffff';
    ctx.fillRect(-gs*1.8,-2,gs*3.6,4);ctx.fillRect(-2,-gs*1.8,4,gs*3.6);
  }
  ctx.restore();
}
function drawHitCounter(ctx,x,y,count,label,c1,pulse){
  if(count<=0)return;
  const sc=1+Math.max(0,pulse)*0.34;
  ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(sc,sc);
  ctx.font='bold 22px "Press Start 2P", ui-monospace, monospace';
  ctx.textAlign='center';ctx.textBaseline='middle';
  const txt=`${count} HIT!`;
  ctx.lineWidth=6;ctx.strokeStyle='#0a0f2c';ctx.strokeText(txt,0,0);
  ctx.fillStyle=c1;ctx.fillText(txt,0,0);
  if(label){
    ctx.font='bold 9px "Press Start 2P", ui-monospace, monospace';
    ctx.lineWidth=4;ctx.strokeText(label,0,20);
    ctx.fillStyle='#ffffff';ctx.fillText(label,0,20);
  }
  ctx.restore();
}
function drawGlassCracks(ctx,W,H,cx,cy,prog,c1){
  const p=Math.max(0,Math.min(1,prog));
  const R=rngSeed(4207);
  ctx.save();ctx.lineCap='square';ctx.lineJoin='miter';
  const rays=10;
  for(let i=0;i<rays;i++){
    const baseA=Math.PI*2*i/rays+(R()-0.5)*0.22;
    const maxL=Math.hypot(W,H)*0.75*p;
    let x=cx,y=cy;
    const pts=[{x,y}];
    for(let s=1;s<=5;s++){
      const dist=(s/5)*maxL;
      const jit=(R()-0.5)*0.26;
      x=cx+Math.cos(baseA+jit)*dist;y=cy+Math.sin(baseA+jit)*dist;
      pts.push({x,y});
    }
    ctx.strokeStyle=c1;ctx.lineWidth=5;ctx.globalAlpha=0.55;
    ctx.beginPath();pts.forEach((q,j)=>j?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.stroke();
    ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.globalAlpha=0.95;
    ctx.beginPath();pts.forEach((q,j)=>j?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.stroke();
  }
  [44,92].forEach(rad=>{
    if(p*160<rad)return;
    ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.globalAlpha=0.75;
    ctx.beginPath();ctx.arc(cx,cy,rad,0,Math.PI*2);ctx.stroke();
  });
  ctx.restore();
}
function drawGoldenChain(ctx,x1,y1,x2,y2,prog,c1){
  const p=Math.max(0,Math.min(1,prog));
  const dx=x2-x1,dy=y2-y1,dist=Math.hypot(dx,dy),ang=Math.atan2(dy,dx);
  const links=Math.max(3,Math.floor(dist*p/16));
  ctx.save();ctx.translate(x1,y1);ctx.rotate(ang);
  for(let i=0;i<links;i++){
    const lx=i*16+8,alt=i%2===0;
    ctx.fillStyle='#1b1b2f';ctx.fillRect(lx-8,alt?-6:-4,16,alt?12:8);
    ctx.fillStyle=alt?c1:'#fff4b0';ctx.fillRect(lx-6,alt?-4:-2,12,alt?8:4);
    ctx.fillStyle='#0a0f2c';if(alt)ctx.fillRect(lx-3,-2,6,4);
  }
  const tx=dist*p;
  ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(tx,0,7,0,Math.PI*2);ctx.fill();
  ctx.restore();
}
function drawSkyPortal(bCtx,fCtx,cx,cy,r,t,c1,c2,alpha){
  if(alpha<=0)return;
  const ctx=bCtx||fCtx;
  ctx.save();ctx.translate(cx,cy);ctx.globalAlpha=alpha;
  const gr=ctx.createRadialGradient(0,0,6,0,0,r);
  gr.addColorStop(0,'#ffffff');gr.addColorStop(0.35,c1);gr.addColorStop(0.75,c2+'99');gr.addColorStop(1,'transparent');
  ctx.save();ctx.scale(1,0.34);
  ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,r*1.12,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#fff4b0';ctx.lineWidth=6;ctx.setLineDash([12,8]);
  ctx.rotate(t*0.004);ctx.beginPath();ctx.arc(0,0,r*0.92,0,Math.PI*2);ctx.stroke();
  ctx.setLineDash([]);ctx.strokeStyle=c1;ctx.lineWidth=3;
  ctx.rotate(-t*0.008);ctx.beginPath();ctx.arc(0,0,r*0.64,0,Math.PI*2);ctx.stroke();
  ctx.restore();
  const rg=ctx.createLinearGradient(0,0,0,160);
  rg.addColorStop(0,c1+'99');rg.addColorStop(1,'transparent');
  ctx.fillStyle=rg;ctx.fillRect(-r*0.58,0,r*1.16,160);
  ctx.restore();
}
function drawSculptedGavel(ctx,cx,cy,scale,rot,c1,c2,flameT){
  ctx.save();ctx.translate(cx,cy);ctx.rotate(rot);ctx.scale(scale,scale);
  const fl=Math.sin(flameT*0.04)*8;
  ctx.fillStyle=c2+'88';
  ctx.beginPath();ctx.moveTo(-48,-10);ctx.lineTo(-26,-78-fl);ctx.lineTo(-6,-46);ctx.lineTo(0,-92+fl);ctx.lineTo(14,-48);ctx.lineTo(32,-76-fl);ctx.lineTo(48,-10);ctx.closePath();ctx.fill();
  ctx.fillStyle=c1+'bb';
  ctx.beginPath();ctx.moveTo(-34,-12);ctx.lineTo(-14,-62+fl*0.6);ctx.lineTo(0,-74-fl*0.5);ctx.lineTo(18,-58+fl*0.5);ctx.lineTo(34,-12);ctx.closePath();ctx.fill();
  ctx.fillStyle='#1b1b2f';ctx.fillRect(-10,-2,20,66);
  ctx.fillStyle='#6e361c';ctx.fillRect(-7,0,14,60);
  ctx.fillStyle='#a85b32';ctx.fillRect(-5,0,5,58);
  ctx.fillStyle=c1;ctx.fillRect(-11,56,22,8);ctx.strokeStyle='#1b1b2f';ctx.lineWidth=2.5;ctx.strokeRect(-11,56,22,8);
  ctx.fillStyle='#1b1b2f';ctx.fillRect(-50,-40,100,44);
  ctx.fillStyle=c1;ctx.fillRect(-46,-36,92,36);
  ctx.fillStyle='#fff7c2';ctx.fillRect(-44,-34,88,9);
  ctx.fillStyle='#b87b1a';ctx.fillRect(-44,-8,88,8);
  [-34,24].forEach(sx=>{
    ctx.fillStyle=c2;ctx.fillRect(sx,-38,11,40);
    ctx.fillStyle='#ffffff';ctx.fillRect(sx+2,-34,3,10);
    ctx.strokeStyle='#1b1b2f';ctx.lineWidth=2.5;ctx.strokeRect(sx,-38,11,40);
  });
  ctx.fillStyle='#fff4b0';ctx.fillRect(-54,-34,6,32);ctx.fillRect(48,-34,6,32);
  ctx.strokeStyle='#1b1b2f';ctx.lineWidth=2;ctx.strokeRect(-54,-34,6,32);ctx.strokeRect(48,-34,6,32);
  ctx.fillStyle='#ffffff';ctx.fillRect(-18,-26,4,16);ctx.fillRect(-24,-20,16,4);
  ctx.restore();
}
function drawPixelLightning(ctx,x1,y1,x2,y2,c1,c2,seed,width){
  if(!ctx)return;
  const R=rngSeed(seed);
  const segs=8,pts=[{x:x1,y:y1}];
  for(let i=1;i<segs;i++){
    const f=i/segs;
    pts.push({x:x1+(x2-x1)*f+(R()-0.5)*58,y:y1+(y2-y1)*f+(R()-0.5)*14});
  }
  pts.push({x:x2,y:y2});
  const strokePath=(arr,col,w,alpha)=>{
    ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineJoin='miter';ctx.lineCap='square';
    ctx.beginPath();arr.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();ctx.restore();
  };
  strokePath(pts,c1,width*2.6,0.45);
  strokePath(pts,c2,width*1.35,0.92);
  strokePath(pts,'#ffffff',Math.max(2,width*0.5),1);
  [2,4].forEach(idx=>{
    const sp=pts[idx],dir=R()>0.5?1:-1;
    const fp=[sp,{x:sp.x+dir*(22+R()*24),y:sp.y+22+R()*18},{x:sp.x+dir*(42+R()*32),y:sp.y+46+R()*28}];
    strokePath(fp,c1,width*0.8,0.65);
    strokePath(fp,'#ffffff',Math.max(1.5,width*0.3),0.9);
  });
}
function drawRuneCircle(ctx,cx,cy,r,rot,c1,c2,alpha){
  if(!ctx||alpha<=0)return;
  ctx.save();ctx.translate(cx,cy);ctx.rotate(rot);ctx.globalAlpha=alpha;
  ctx.strokeStyle=c1;ctx.lineWidth=3.5;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();
  ctx.setLineDash([8,6]);ctx.strokeStyle=c2;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,0,r*0.8,0,Math.PI*2);ctx.stroke();
  ctx.setLineDash([]);ctx.beginPath();
  for(let i=0;i<8;i++){const a=Math.PI*2*i/8,x=Math.cos(a)*r*0.92,y=Math.sin(a)*r*0.92;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}
  ctx.closePath();ctx.strokeStyle=c1;ctx.lineWidth=2;ctx.stroke();
  ctx.rotate(-rot*0.45);ctx.strokeStyle='#fff4b0';ctx.lineWidth=3.5;ctx.lineCap='square';
  ctx.beginPath();
  ctx.moveTo(0,-r*0.48);ctx.lineTo(0,r*0.44);
  ctx.moveTo(-r*0.36,-r*0.24);ctx.lineTo(r*0.36,-r*0.24);
  ctx.moveTo(-r*0.36,-r*0.24);ctx.lineTo(-r*0.48,r*0.1);ctx.lineTo(-r*0.24,r*0.1);ctx.closePath();
  ctx.moveTo(r*0.36,-r*0.24);ctx.lineTo(r*0.24,r*0.1);ctx.lineTo(r*0.48,r*0.1);ctx.closePath();
  ctx.moveTo(-r*0.24,r*0.44);ctx.lineTo(r*0.24,r*0.44);
  ctx.stroke();ctx.restore();
}
function spawnPts(list,x,y,count,colors,sMin,sMax,grav,size,kind){
  for(let i=0;i<count;i++){
    const a=Math.random()*Math.PI*2,sp=sMin+Math.random()*(sMax-sMin);
    list.push({
      x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-(grav?95:0),
      g:grav||0,sz:(size||5)*(0.7+Math.random()*0.75),
      life:0,max:420+Math.random()*360,
      col:colors[i%colors.length],
      rot:Math.random()*6.28,vr:(Math.random()-0.5)*14,
      kind:kind===true?'shard':(kind||'sq')
    });
  }
}
function stepDrawPts(ctx,list,dt){
  const sec=dt/1000;
  for(let i=list.length-1;i>=0;i--){
    const p=list[i];p.life+=dt;
    if(p.life>=p.max){list.splice(i,1);continue}
    p.vx*=Math.pow(0.92,dt/16);
    p.vy=(p.vy+p.g*sec)*Math.pow(0.96,dt/16);
    p.x+=p.vx*sec;p.y+=p.vy*sec;p.rot+=p.vr*sec;
    const a=1-p.life/p.max;
    ctx.save();ctx.globalAlpha=Math.max(0,a);ctx.translate(p.x,p.y);ctx.rotate(p.rot);
    if(p.kind==='shard'){
      ctx.fillStyle=p.col;ctx.strokeStyle='#0a0f2c';ctx.lineWidth=1.5;
      ctx.beginPath();ctx.moveTo(0,-p.sz);ctx.lineTo(p.sz*0.75,0);ctx.lineTo(0,p.sz*1.18);ctx.lineTo(-p.sz*0.65,0.2*p.sz);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle='#ffffff';ctx.globalAlpha=a*0.65;ctx.fillRect(-1,-p.sz*0.45,3,3);
    }else if(p.kind==='star'){
      ctx.fillStyle=p.col;ctx.fillRect(-p.sz,-1.5,p.sz*2,3);ctx.fillRect(-1.5,-p.sz,3,p.sz*2);
    }else if(p.kind==='coin'){
      ctx.fillStyle=p.col;ctx.strokeStyle='#1b1b2f';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(0,0,p.sz*0.65,p.sz*0.9,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    }else{
      ctx.fillStyle=p.col;const s=Math.round(p.sz*(0.55+a*0.45));ctx.fillRect(-s/2,-s/2,s,s);
    }
    ctx.restore();
  }
}
function playAttack(cfg){
  const ar=document.getElementById('arena'),ab=document.getElementById('arena-back-fx'),af=document.getElementById('arena-fx');
  if(!ar||!af||reduce){
    if(cfg.kind==='shatter')S.shatteringMinion=false;
    if(cfg.feverNow){banner('FEVER MODE!');SFX.fever()}
    if(cfg.gaugeFull)SFX.gauge();
    if(cfg.onImpact)cfg.onImpact();
    return;
  }
  S.animating=true;
  if(cfg.kind==='shatter')S.shatteringMinion=true;
  const st=STAGES[S.st];
  const foeMain=document.getElementById('foe-main');
  const foeMin=document.getElementById('foe-minion');
  const victim=document.getElementById('victim-bar');
  const mem=cfg.p?ar.querySelector(`.mem[data-p="${cfg.p}"]`):ar.querySelector('.mem');
  const from=mem?arenaCenter(mem,ar):{x:80,y:120};
  const actorSpr=cfg.p?roleOf(st,cfg.p):'owl';
  const actorName=(cfg.p&&st&&st.labels[cfg.p])||'Advocate';
  const emitImpactTexts=()=>{
    if(cfg.xpGain)floatText(`+${cfg.xpGain} XP`,'xp','.foe.main',-10);
    if(cfg.boosted)floatText('VERDICT x2!','crit','.foe.main',-78);
    if(cfg.first)floatText('Critical!','crit','.foe.main',-46);
    if(cfg.combo>=2)floatText(cfg.combo>=5?`FEVER x${cfg.combo}!`:`Combo x${cfg.combo}`,'combo','.foe.main',28);
    if(cfg.quick)floatText('Quick!','quick','.foe.main',58);
    if(cfg.gaugeFull)bWait(()=>{SFX.gauge();floatText('VERDICT READY!','crit','#hud-slot',10)},90);
    if(cfg.feverNow)bWait(()=>{banner('FEVER MODE!');SFX.fever()},140);
  };
  if(cfg.kind==='hit'||cfg.kind==='shatter'){
    const isSuper=!!(cfg.boosted||cfg.isKO);
    const metaKey=(cfg.kind==='shatter')?(cfg.minionSpr==='imp'?'chains':'shatter'):(cfg.m||'misrep');
    const base=ULT_META[metaKey]||ULT_META.misrep;
    const style=base.style;
    const c1=isSuper?'#ffd23f':base.c1;
    const c2=isSuper?'#5ff2c8':base.c2;
    const stamp=cfg.boosted?'PRECEDENT!':cfg.isKO?'FINAL VERDICT!':base.stamp;
    const title=cfg.boosted?'PRECEDENT STRIKE!':cfg.isKO?'FINAL VERDICT!':base.title;
    const sub=isSuper?base.title:base.sub;
    const tgt=(cfg.kind==='shatter'&&foeMin)?foeMin:foeMain;
    const to=tgt?arenaCenter(tgt,ar):{x:ar.clientWidth*0.72,y:ar.clientHeight*0.42};
    const mems=[...ar.querySelectorAll('.mem')];
    const partyPts=mems.length?mems.map(el=>arenaCenter(el,ar)):[from];
    const totalDur=isSuper?1820:1580;
    const impactAt=(style==='dimcut'||style==='chains')?960:(isSuper?1220:1040);
    const parts=[],rings=[];
    const addRing=(x,y,col,maxR,lw)=>rings.push({x,y,col,maxR:maxR||110,lw:lw||7,life:0,max:460});
    let hitCount=0,hitPulse=0,hitLabel='';
    const registerHit=(lbl)=>{hitCount++;hitPulse=1;if(lbl)hitLabel=lbl};

    ar.classList.add('ult-active');
    spawnCinemaBars(af,totalDur);
    spawnCutIn(af,actorSpr,actorName,title,sub,c1,c2,isSuper,stamp);
    if(mem){mem.classList.remove('lunge','hero-cast','hero-vanish');void mem.offsetWidth;mem.classList.add('hero-cast')}
    if(style==='dimcut'||style==='chains')SFX.objection();else SFX.ultCharge();
    bWait(()=>{if(mem&&style!=='volley')mem.classList.add('hero-vanish')},420);

    const blitzN=isSuper?8:6;
    const blitzPos=Array.from({length:blitzN},(_,i)=>{
      const ang=(i*2.35)-0.6;
      const dx=Math.cos(ang)*74,dy=Math.sin(ang)*52-8;
      return{x:to.x+dx,y:to.y+dy,flip:dx>0,slashAng:ang+Math.PI*0.75,t0:440+i*62};
    });
    const comets=Array.from({length:20},(_,i)=>{
      const sp=partyPts[i%partyPts.length];
      return{t0:440+i*24,dur:280,sx:sp.x,sy:sp.y,cx:(sp.x+to.x)/2,cy:sp.y+(i%2===0?-90-i*2:60+i*2),col:i%3===0?'#ffd23f':i%2===0?'#5ff2c8':'#7fe3ff'};
    });

    if(style==='omnislash'){
      blitzPos.forEach((bp,i)=>bWait(()=>{
        SFX.ultSlash(i);registerHit('OMNISLASH');
        if(foeMain){foeMain.classList.remove('hurt');void foeMain.offsetWidth;foeMain.classList.add('hurt')}
        spawnPts(parts,to.x,to.y,14,[c1,c2,'#ffffff'],95,240,0,5,'star');
      },bp.t0));
      bWait(()=>{SFX.ultBeam();shake(false)},840);
    }else if(style==='dimcut'){
      bWait(()=>{SFX.ultSlash(2);SFX.whoosh()},480);
      bWait(()=>{SFX.glassCrack();registerHit('DIMENSION CUT')},720);
    }else if(style==='chains'){
      [440,510,580,650].forEach((ms,i)=>bWait(()=>{SFX.chainSnap();registerHit('SEALED!');spawnPts(parts,to.x,to.y,12,[c1,'#fff4b0','#ffffff'],80,210,160,5)},ms));
      bWait(()=>SFX.ultBeam(),780);
    }else if(style==='gavel'){
      bWait(()=>SFX.charge(),440);
      bWait(()=>SFX.gavelDrop(),impactAt-130);
    }else if(style==='thunder'){
      [440,545,650,755,860].forEach((ms,i)=>bWait(()=>{SFX.thunder();registerHit('LUMINAIRE');flash('#7fe3ff');shake(false);spawnPts(parts,to.x,to.y+10,18,['#7fe3ff','#ffd23f','#ffffff'],90,250,120,5,'star')},ms));
    }else if(style==='volley'){
      for(let i=0;i<12;i++){bWait(()=>{SFX.ultMeteor(i);registerHit('UNISON');spawnPts(parts,to.x,to.y,8,[c1,c2,'#ffffff'],70,180,0,4)},470+i*42)}
      bWait(()=>SFX.ultBeam(),920);
    }

    bWait(()=>SFX.impactFlash(),impactAt-40);
    bWait(()=>{
      if(cfg.onImpact)cfg.onImpact();
      ar.classList.add('hitstop');
      bWait(()=>ar.classList.remove('hitstop'),isSuper?150:130);
      SFX.ultBoom();
      if(style==='dimcut'||style==='chains')SFX.shatter();
      flash(isSuper?'#ffd23f':(style==='dimcut'?'#5ff2c8':c1));
      shake(true);
      addRing(to.x,to.y,c1,isSuper?165:130,9);
      bWait(()=>addRing(to.x,to.y,c2,isSuper?205:160,6),80);
      bWait(()=>addRing(to.x,to.y,'#ffffff',isSuper?230:175,4),150);
      if(cfg.kind==='shatter'&&foeMin){
        foeMin.classList.add('shatter');
        spawnPts(parts,to.x,to.y,36,[c1,c2,'#7fe3ff','#ffffff'],120,350,360,9,'shard');
        spawnPts(parts,to.x,to.y,75,[c1,c2,'#ffffff'],90,300,140,5,'star');
        banner('SHATTERED!');
        bWait(()=>{S.shatteringMinion=false;const slot=document.getElementById('foe-minion-slot');if(slot){slot.innerHTML='';slot.dataset.key=''}},420);
      }else if(foeMain){
        foeMain.classList.remove('hurt');void foeMain.offsetWidth;foeMain.classList.add('hurt');
        const pCount=isSuper?150:120;
        const pKind=style==='gavel'?'coin':'star';
        spawnPts(parts,to.x,to.y,Math.round(pCount*0.55),[c1,c2,'#ffffff','#ff5a5f'],90,360,style==='gavel'?380:60,6,pKind);
        spawnPts(parts,to.x,to.y,Math.round(pCount*0.45),[c1,c2,'#ffffff'],100,320,style==='gavel'?240:0,5,'sq');
        burst('#foe-main svg',[c1,c2,'#ffffff'],isSuper?34:24);
      }
      emitImpactTexts();
    },impactAt);

    runDualCanvas(ar,ab,af,totalDur,(bCtx,fCtx,t,dt,W,H)=>{
      hitPulse=Math.max(0,hitPulse-dt/180);
      if(t>=impactAt-40&&t<impactAt+18){
        drawImpactFrame(fCtx,W,H,to.x,to.y,t<impactAt-12);
        return;
      }
      if(bCtx){
        const dimA=t<180?(t/180)*0.78:t>totalDur-240?Math.max(0,(totalDur-t)/240)*0.78:0.78;
        bCtx.save();bCtx.globalAlpha=isSuper?Math.min(0.9,dimA+0.1):dimA;
        const bg=bCtx.createRadialGradient(to.x,to.y,26,to.x,to.y,Math.max(W,H)*0.85);
        bg.addColorStop(0,style==='thunder'?'#0b2252':isSuper?'#3d2405':style==='dimcut'?'#072830':'#0f1544');
        bg.addColorStop(1,'#040610');
        bCtx.fillStyle=bg;bCtx.fillRect(0,0,W,H);bCtx.restore();
        if(t>240&&t<totalDur-140)drawSpeedlines(bCtx,W,H,to.x,to.y,t,isSuper?'#ffd23f':c1,isSuper?0.45:0.32);
        if(isSuper&&t>180){
          const sa=t<340?(t-180)/140:t>totalDur-240?(totalDur-t)/240:0.95;
          drawRuneCircle(bCtx,to.x,to.y,Math.min(W,H)*0.38,t*0.003,c1,c2,sa*0.92);
        }
      }
      if(t<440)drawChargeMotes(bCtx||fCtx,from.x,from.y,t/400,c1,c2);
      if(style==='omnislash'){
        blitzPos.forEach((bp,i)=>{
          if(t>=bp.t0&&t<bp.t0+185){
            const p=(t-bp.t0)/185;
            drawHeroOnCanvas(fCtx,actorSpr,bp.x,bp.y,62,bp.flip,i%2?c2:c1,1-p*0.7);
            drawAnimeSlash(fCtx,to.x,to.y,78+(i%3)*12,bp.slashAng,p,i%2?c2:c1,'#ffffff');
          }
        });
        if(t>=830&&t<totalDur-140){
          const bx=Math.max(46,W*0.18),by=Math.max(66,H*0.3);
          const fade=t>impactAt+140?Math.max(0,(totalDur-140-t)/220):1;
          drawHeroOnCanvas(fCtx,actorSpr,bx,by,64,false,c1,fade);
          if(t>=840)drawHelixBeam(fCtx,bx+20,by+4,to.x,to.y,t,isSuper?52:40,c1,c2,fade);
        }
      }else if(style==='dimcut'){
        if(t>=440&&t<totalDur-160){
          const sx=Math.max(36,W*0.12),ex=Math.min(W-42,W*0.88);
          const fp=Math.min(1,(t-440)/260);
          for(let k=0;k<7;k++){
            const kf=k/7;
            if(fp>=kf){
              const age=Math.min(1,(fp-kf)*3.2);
              const gx=sx+(ex-sx)*kf,gy=to.y-Math.sin(kf*Math.PI)*20;
              drawHeroOnCanvas(fCtx,actorSpr,gx,gy,58,false,c1,(1-age*0.8)*0.9);
            }
          }
          if(fp>=1)drawHeroOnCanvas(fCtx,actorSpr,ex,to.y+4,62,true,c2,t>totalDur-280?(totalDur-160-t)/120:1);
          const cutW=(1-Math.max(0,(t-700)/460))*12;
          if(cutW>0.5){
            fCtx.save();fCtx.strokeStyle=c1;fCtx.lineWidth=cutW*2.2;
            fCtx.beginPath();fCtx.moveTo(0,to.y+18);fCtx.lineTo(W*Math.min(1,fp*1.1),to.y-18);fCtx.stroke();
            fCtx.strokeStyle='#ffffff';fCtx.lineWidth=cutW;fCtx.stroke();fCtx.restore();
          }
        }
        if(t>=700&&t<impactAt+40)drawGlassCracks(fCtx,W,H,to.x,to.y,(t-700)/220,c1);
      }else if(style==='chains'){
        const corners=[{x:0,y:0},{x:W,y:0},{x:0,y:H},{x:W,y:H}];
        corners.forEach((cn,i)=>{const ct=440+i*70;if(t>=ct&&t<impactAt+30)drawGoldenChain(fCtx,cn.x,cn.y,to.x,to.y,Math.min(1,(t-ct)/120),c1)});
        if(t>=640&&t<totalDur-160){
          const fade=t>impactAt+160?Math.max(0,(totalDur-160-t)/220):1;
          drawHeroOnCanvas(fCtx,actorSpr,from.x+24,Math.max(58,H*0.24),62,false,c1,fade);
          if(t>=780){
            const pw=(t>=impactAt?76:34)*fade;
            const pg=fCtx.createLinearGradient(to.x-pw,0,to.x+pw,0);
            pg.addColorStop(0,'transparent');pg.addColorStop(0.5,'#ffffff');pg.addColorStop(1,'transparent');
            fCtx.save();fCtx.globalAlpha=0.88*fade;fCtx.fillStyle=c1;fCtx.fillRect(to.x-pw*0.7,0,pw*1.4,H);fCtx.fillStyle=pg;fCtx.fillRect(to.x-pw,0,pw*2,H);fCtx.restore();
          }
        }
      }else if(style==='gavel'){
        const pY=Math.max(46,H*0.18);
        if(t>=400&&t<impactAt+260){
          const fade=t>impactAt+140?Math.max(0,(impactAt+260-t)/120):1;
          drawHeroOnCanvas(fCtx,actorSpr,W*0.32,H*0.42,64,false,c1,fade);
          if(t<impactAt-100)drawHelixBeam(bCtx||fCtx,W*0.32,H*0.36,to.x,pY,t,20,c1,c2,fade*0.85);
          drawSkyPortal(bCtx,fCtx,to.x,pY,isSuper?88:72,t,c1,c2,fade);
        }
        drawRuneCircle(bCtx||fCtx,to.x,to.y+22,72,t*0.004,c1,c2,t<impactAt+280?0.88:0);
        if(t>=580&&t<impactAt+260){
          let gy=pY-40,rot=0.45,sc=1.08;
          if(t<impactAt-220){const p=(t-580)/(impactAt-220-580);gy=pY-40+(pY+16-(pY-40))*p;rot=0.45-p*0.12;sc=1.08+p*0.18}
          else if(t<impactAt-110){gy=pY+16+Math.sin(t*0.06)*4;rot=0.33;sc=1.32}
          else if(t<impactAt){const p=(t-(impactAt-110))/110;gy=(pY+16)+(to.y-12-(pY+16))*p*p;rot=0.33-p*0.83;sc=1.36}
          else{gy=to.y-12;rot=-0.5;sc=1.2}
          drawSculptedGavel(fCtx,to.x,gy,sc,rot,c1,c2,t);
        }
        if(t>=impactAt){
          const cp=Math.min(1,(t-impactAt)/280),fa=Math.max(0,1-(t-impactAt)/480);
          fCtx.save();fCtx.globalAlpha=0.72*fa;
          const pg=fCtx.createLinearGradient(to.x-54,0,to.x+54,0);
          pg.addColorStop(0,'transparent');pg.addColorStop(0.5,'#fff7c2');pg.addColorStop(1,'transparent');
          fCtx.fillStyle=pg;fCtx.fillRect(to.x-54,0,108,H);fCtx.restore();
          fCtx.save();fCtx.globalAlpha=fa;fCtx.strokeStyle='#fff4b0';fCtx.lineWidth=4;
          for(let i=0;i<8;i++){const a=Math.PI*2*i/8+0.25;fCtx.beginPath();fCtx.moveTo(to.x,to.y+18);fCtx.lineTo(to.x+Math.cos(a)*115*cp,to.y+18+Math.sin(a)*54*cp);fCtx.stroke()}
          fCtx.restore();
        }
      }else if(style==='thunder'){
        if(t>=400&&t<totalDur-140){
          const hx=W*0.24,hy=H*0.28+Math.sin(t*0.02)*5;
          drawHeroOnCanvas(fCtx,actorSpr,hx,hy,64,false,c1,1);
          drawRuneCircle(bCtx||fCtx,to.x,to.y+12,64,t*0.0045,c1,c2,t<impactAt+120?0.85:0);
        }
        [440,545,650,755,860].forEach((ms,i)=>{
          if(t>=ms&&t<ms+190){
            const seed=Math.floor(t/40)*17+i*91;
            drawPixelLightning(fCtx,to.x+(i-2)*22,0,to.x+(i-2)*8,to.y+16,c1,c2,seed,isSuper?15:12);
          }
        });
        if(t>=840&&t<totalDur-120){
          const np=Math.min(1,(t-840)/260),na=t>totalDur-280?Math.max(0,(totalDur-120-t)/160):1;
          const r=22+np*92;
          fCtx.save();fCtx.globalAlpha=0.58*na;
          const dg=fCtx.createRadialGradient(to.x,to.y,8,to.x,to.y,r);
          dg.addColorStop(0,'#ffffff');dg.addColorStop(0.45,c1);dg.addColorStop(1,'transparent');
          fCtx.fillStyle=dg;fCtx.beginPath();fCtx.arc(to.x,to.y,r,0,Math.PI*2);fCtx.fill();fCtx.restore();
          drawAnimeSlash(fCtx,to.x,to.y,94,0.2,np,c2,'#ffffff');
        }
      }else if(style==='volley'){
        if(t<980&&partyPts.length>1){
          fCtx.save();fCtx.globalAlpha=0.6;fCtx.strokeStyle=c1;fCtx.lineWidth=3.5;fCtx.setLineDash([8,6]);
          fCtx.beginPath();partyPts.forEach((p,i)=>i?fCtx.lineTo(p.x,p.y):fCtx.moveTo(p.x,p.y));fCtx.stroke();fCtx.restore();
        }
        comets.forEach(cm=>{
          const p=(t-cm.t0)/cm.dur;if(p<0||p>1)return;
          const pos=u=>({x:(1-u)*(1-u)*cm.sx+2*(1-u)*u*cm.cx+u*u*to.x,y:(1-u)*(1-u)*cm.sy+2*(1-u)*u*cm.cy+u*u*to.y});
          const head=pos(p);
          fCtx.save();fCtx.strokeStyle=cm.col;fCtx.lineWidth=7.5;fCtx.lineCap='round';fCtx.beginPath();
          for(let k=0;k<6;k++){const q=pos(Math.max(0,p-k*0.045));k?fCtx.lineTo(q.x,q.y):fCtx.moveTo(q.x,q.y)}
          fCtx.stroke();fCtx.fillStyle='#ffffff';fCtx.beginPath();fCtx.arc(head.x,head.y,6.5,0,Math.PI*2);fCtx.fill();fCtx.restore();
        });
        if(t>=920&&t<totalDur-140){
          const fade=t>impactAt+140?Math.max(0,(totalDur-140-t)/220):1;
          drawHelixBeam(fCtx,from.x,from.y,to.x,to.y,t,isSuper?46:34,c1,c2,fade);
          drawAnimeSlash(fCtx,to.x,to.y,94,-0.7,(t-920)/300,c1,'#ffffff');
          drawAnimeSlash(fCtx,to.x,to.y,94,0.8,(t-920)/300,c2,'#ffffff');
        }
      }

      if(hitCount>0&&t<totalDur-160){
        drawHitCounter(fCtx,Math.min(W-68,Math.max(68,to.x-54)),Math.max(48,to.y-58),hitCount,hitLabel,isSuper?'#ffd23f':c1,hitPulse);
      }
      for(let i=rings.length-1;i>=0;i--){
        const rg=rings[i];rg.life+=dt;if(rg.life>=rg.max){rings.splice(i,1);continue}
        const rp=rg.life/rg.max;
        fCtx.save();fCtx.globalAlpha=1-rp;fCtx.strokeStyle=rg.col;fCtx.lineWidth=rg.lw*(1-rp*0.6);
        fCtx.beginPath();fCtx.arc(rg.x,rg.y,18+rp*rg.maxR,0,Math.PI*2);fCtx.stroke();fCtx.restore();
      }
      stepDrawPts(fCtx,parts,dt);
    });

    bWait(()=>{
      ar.classList.remove('ult-active');
      if(mem)mem.classList.remove('lunge','hero-cast','hero-vanish');
      if(foeMain)foeMain.classList.remove('hurt');
      S.animating=false;
      updateBattleCmdOnly();
    },totalDur+20);
  }else if(cfg.kind==='immune'){
    const mid=foeMain?arenaCenter(foeMain,ar):{x:ar.clientWidth*0.72,y:ar.clientHeight*0.42};
    const to=victim?arenaCenter(victim,ar):{x:ar.clientWidth*0.5,y:ar.clientHeight*0.86};
    const parts=[];
    if(mem){mem.classList.remove('lunge','hero-cast','hero-vanish','ghost-pass');void mem.offsetWidth;mem.classList.add('lunge')}
    spawnCutIn(af,actorSpr,actorName,'NO LEGAL PERSONHOOD!','IMMUNE TARGET','#7fe3ff','#ff5a5f',false,'IMMUNE!');
    SFX.beam();
    bWait(()=>{
      if(mem)mem.classList.add('ghost-pass');
      SFX.clank();
      floatText('PASSES THROUGH!','quick',cfg.p?`.mem[data-p="${cfg.p}"]`:'.foe.main',-14);
      spawnPts(parts,mid.x,mid.y,26,['#7fe3ff','#ff5a5f','#ffffff'],80,220,0,5,'star');
    },220);
    bWait(()=>{
      if(cfg.onImpact)cfg.onImpact();
      if(victim){victim.classList.remove('vhurt');void victim.offsetWidth;victim.classList.add('vhurt')}
      spawnPts(parts,to.x,to.y,22,['#ff5a5f','#ffd23f'],70,210,100,5);
      shake(false);flash('#ff5a5f');
      floatText('Immune!','miss','.victim');
      if(cfg.brokeStreak)floatText('STREAK BROKEN','miss','.foe.main',-10);
    },430);
    runDualCanvas(ar,ab,af,700,(bCtx,fCtx,t,dt)=>{
      if(t<280){
        const p=Math.min(1,t/170);
        fCtx.save();fCtx.strokeStyle='#7fe3ff';fCtx.lineWidth=14;fCtx.lineCap='round';
        fCtx.beginPath();fCtx.moveTo(from.x,from.y);fCtx.lineTo(from.x+(mid.x-from.x)*p,from.y+(mid.y-from.y)*p);fCtx.stroke();
        fCtx.strokeStyle='#ffffff';fCtx.lineWidth=5;fCtx.stroke();fCtx.restore();
      }
      if(t>=180&&t<560){
        const p=(t-180)/380,r=22+p*44;
        fCtx.save();fCtx.globalAlpha=1-p;fCtx.translate(mid.x,mid.y);fCtx.rotate(p*0.4);
        fCtx.fillStyle='#7fe3ff33';fCtx.strokeStyle='#7fe3ff';fCtx.lineWidth=4;
        fCtx.beginPath();
        for(let i=0;i<6;i++){const a=Math.PI*2*i/6-Math.PI/2;i?fCtx.lineTo(Math.cos(a)*r,Math.sin(a)*r):fCtx.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
        fCtx.closePath();fCtx.fill();fCtx.stroke();fCtx.restore();
      }
      if(t>=220&&t<540){
        const p=Math.min(1,(t-220)/180),a=t>420?(540-t)/120:1;
        fCtx.save();fCtx.globalAlpha=a;fCtx.strokeStyle='#ff5a5f';fCtx.lineWidth=14;fCtx.lineCap='round';
        fCtx.beginPath();fCtx.moveTo(mid.x,mid.y);fCtx.lineTo(mid.x+(to.x-mid.x)*p,mid.y+(to.y-mid.y)*p);fCtx.stroke();
        fCtx.strokeStyle='#ffd23f';fCtx.lineWidth=5;fCtx.stroke();fCtx.restore();
      }
      stepDrawPts(fCtx,parts,dt);
    });
    bWait(()=>{if(mem)mem.classList.remove('lunge','ghost-pass');if(victim)victim.classList.remove('vhurt');S.animating=false;updateBattleCmdOnly()},720);
  }else{
    const src=foeMin||foeMain;
    if(src){src.classList.remove('foe-lunge');void src.offsetWidth;src.classList.add('foe-lunge')}
    const bFrom=src?arenaCenter(src,ar):{x:ar.clientWidth*0.72,y:ar.clientHeight*0.42};
    const to=victim?arenaCenter(victim,ar):{x:ar.clientWidth*0.5,y:ar.clientHeight*0.86};
    const boss=cfg.beast||(st&&st.id)||'phantom';
    const bMeta=BOSS_ULT[boss]||BOSS_ULT.phantom;
    const tCur=st&&st.turns[S.turn];
    const bossName=(foeMin&&tCur&&tCur.minion)?tCur.minion.name:(st&&st.beast?st.beast.name:'Harm Beast');
    const bossSpr=(foeMin&&tCur&&tCur.minion)?tCur.minion.spr:(st&&st.beast?st.beast.spr:boss);
    const parts=[],rings=[];
    const addRing=(x,y,col,maxR,lw)=>rings.push({x,y,col,maxR:maxR||95,lw:lw||6,life:0,max:420});
    const bCol=[bMeta.c1,bMeta.c2,'#ff5a5f','#ffffff'];

    spawnCutIn(af,bossSpr,bossName,bMeta.title,bMeta.sub,bMeta.c1,bMeta.c2,false,bMeta.stamp,true);
    SFX.bossCharge();
    bWait(()=>SFX.bossAtk(),280);
    bWait(()=>{
      if(cfg.onImpact)cfg.onImpact();
      if(victim){victim.classList.remove('vhurt');void victim.offsetWidth;victim.classList.add('vhurt')}
      ar.classList.add('hitstop');
      bWait(()=>ar.classList.remove('hitstop'),95);
      addRing(to.x,to.y,bMeta.c1,125,8);
      bWait(()=>addRing(to.x,to.y,'#ff5a5f',155,5),75);
      spawnPts(parts,to.x,to.y,68,bCol,85,290,140,6,boss==='imp'||boss==='worm'?'shard':'star');
      cfg.brokeStreak?SFX.break():SFX.miss();
      shake(true);flash('#ff5a5f');
      floatText('Miss','miss','.victim');
      if(cfg.brokeStreak)floatText('STREAK BROKEN','miss','.foe.main',-10);
    },540);

    runDualCanvas(ar,ab,af,960,(bCtx,fCtx,t,dt,W,H)=>{
      if(bCtx){
        const da=t<140?(t/140)*0.68:t>760?Math.max(0,(960-t)/200)*0.68:0.68;
        bCtx.save();bCtx.globalAlpha=da;
        const bg=bCtx.createRadialGradient(bFrom.x,bFrom.y,20,bFrom.x,bFrom.y,Math.max(W,H)*0.85);
        bg.addColorStop(0,'#3a0a18');bg.addColorStop(1,'#050611');
        bCtx.fillStyle=bg;bCtx.fillRect(0,0,W,H);bCtx.restore();
        if(t>180&&t<840)drawSpeedlines(bCtx,W,H,bFrom.x,bFrom.y,t,bMeta.c1,0.3);
      }
      if(boss==='golem'){
        if(t>=180&&t<640){
          const lockP=Math.min(1,(t-180)/200);
          fCtx.save();fCtx.strokeStyle='#ff3b4e';fCtx.lineWidth=3;
          [-38,38].forEach(ox=>{
            const rx=to.x+ox*(1-lockP*0.5),ry=to.y;
            fCtx.beginPath();fCtx.arc(rx,ry,26-lockP*10,0,Math.PI*2);fCtx.stroke();
            fCtx.beginPath();fCtx.moveTo(rx-22,ry);fCtx.lineTo(rx+22,ry);fCtx.moveTo(rx,ry-22);fCtx.lineTo(rx,ry+22);fCtx.stroke();
          });
          fCtx.restore();
        }
        if(t>=340&&t<740){
          const fade=t>580?(740-t)/160:1;
          [-18,18].forEach(ox=>drawHelixBeam(fCtx,bFrom.x+ox,bFrom.y,to.x+ox*0.8,to.y,t,26,'#ff3b4e','#ffd23f',fade));
        }
      }else if(boss==='swarm'){
        for(let i=0;i<8;i++){
          const st0=220+i*42;
          if(t>=st0&&t<st0+210){
            const ox=(i-3.5)*22,seed=Math.floor(t/35)*13+i*37;
            drawPixelLightning(fCtx,bFrom.x+ox*0.4,bFrom.y,to.x+ox*1.1,to.y,i%2?'#ff4fd8':'#5ff2c8','#ffffff',seed,8);
          }
        }
      }else if(boss==='wyvern'){
        if(t>=280&&t<700){
          const fade=t>560?(700-t)/140:1;
          drawHelixBeam(fCtx,bFrom.x-10,bFrom.y+6,to.x,to.y,t,32,'#ff5a2a','#ffd23f',fade*0.85);
        }
        for(let i=0;i<5;i++){
          const p=(t-(220+i*52))/280;
          if(p>0&&p<1){
            const ox=(i-2)*28,x=bFrom.x+(to.x+ox-bFrom.x)*p,y=bFrom.y+(to.y-bFrom.y)*p-Math.sin(p*Math.PI)*(42+i*8);
            spawnPts(parts,x,y,1,['#ff5a2a','#ffd23f'],10,45,0,5);
            fCtx.save();fCtx.fillStyle='#ff5a2a';fCtx.beginPath();fCtx.arc(x,y,15,0,Math.PI*2);fCtx.fill();
            fCtx.fillStyle='#ffae33';fCtx.beginPath();fCtx.arc(x,y,10,0,Math.PI*2);fCtx.fill();
            fCtx.fillStyle='#fff4b0';fCtx.beginPath();fCtx.arc(x,y,5,0,Math.PI*2);fCtx.fill();fCtx.restore();
          }
        }
      }else if(boss==='worm'){
        if(t>=260&&t<700){
          const fade=t>560?(700-t)/140:1;
          drawHelixBeam(fCtx,bFrom.x,bFrom.y,to.x,to.y,t,30,'#5ef06b','#ff5a5f',fade);
        }
        for(let i=0;i<7;i++){
          const p=(t-(200+i*44))/280;
          if(p>0&&p<1){
            const ox=(i-3)*22,x=bFrom.x+(to.x+ox-bFrom.x)*p,y=bFrom.y+(to.y-bFrom.y)*p;
            fCtx.save();fCtx.translate(x,y);fCtx.rotate(t*0.02+i);
            fCtx.fillStyle=i%2?'#ff5a5f':'#5ef06b';fCtx.strokeStyle='#0a0f2c';fCtx.lineWidth=2;
            fCtx.fillRect(-9,-9,18,18);fCtx.strokeRect(-9,-9,18,18);fCtx.restore();
          }
        }
      }else if(boss==='unsettled'){
        drawRuneCircle(fCtx,to.x,to.y-8,58,-t*0.005,'#a879ff','#ffd23f',t>180&&t<760?0.9:0);
        [260,380,500].forEach((ms,i)=>{
          if(t>=ms&&t<ms+210)drawPixelLightning(fCtx,bFrom.x+(i-1)*20,bFrom.y,to.x+(i-1)*26,to.y,'#a879ff','#ffd23f',Math.floor(t/38)*19+i*73,10);
        });
      }else if(boss==='ghost'){
        for(let i=0;i<4;i++){
          const p=(t-(210+i*60))/290;
          if(p>0&&p<1){
            const x=bFrom.x+(to.x+(i-1.5)*28-bFrom.x)*p,y=bFrom.y+(to.y-bFrom.y)*p-Math.sin(p*Math.PI)*36;
            drawHeroOnCanvas(fCtx,'ghost',x,y,48,false,'#7fe3ff',1-p*0.35);
          }
        }
        if(t>=300&&t<680)drawGoldenChain(fCtx,bFrom.x,bFrom.y,to.x,to.y,Math.min(1,(t-300)/180),'#7fe3ff');
      }else if(boss==='imp'){
        for(let i=0;i<6;i++){
          const p=(t-(200+i*48))/270;
          if(p>0&&p<1){
            const ox=(i-2.5)*26,x=bFrom.x+(to.x+ox-bFrom.x)*p,y=bFrom.y+(to.y-bFrom.y)*p-Math.sin(p*Math.PI)*24;
            fCtx.save();fCtx.translate(x,y);fCtx.rotate(t*0.03+i);
            fCtx.fillStyle='#ff5a5f';fCtx.strokeStyle='#ffd23f';fCtx.lineWidth=2.5;
            fCtx.beginPath();fCtx.moveTo(0,-16);fCtx.lineTo(10,0);fCtx.lineTo(0,16);fCtx.lineTo(-10,0);fCtx.closePath();fCtx.fill();fCtx.stroke();fCtx.restore();
          }
        }
      }else{
        for(let i=0;i<6;i++){
          const p=(t-(190+i*48))/300;
          if(p>0&&p<1){
            const ang=p*5+i*1.05,rad=(1-p)*58;
            const x=bFrom.x+(to.x-bFrom.x)*p+Math.cos(ang)*rad,y=bFrom.y+(to.y-bFrom.y)*p+Math.sin(ang)*rad*0.6;
            fCtx.save();fCtx.translate(x,y);fCtx.rotate(ang);
            fCtx.fillStyle='#f3e6c4';fCtx.strokeStyle='#ff5a5f';fCtx.lineWidth=2.5;
            fCtx.fillRect(-10,-13,20,26);fCtx.strokeRect(-10,-13,20,26);
            fCtx.fillStyle='#ff5a5f';fCtx.fillRect(-6,-6,12,3);fCtx.fillRect(-6,0,12,3);fCtx.restore();
          }
        }
        if(t>=460&&t<800)drawRuneCircle(fCtx,to.x,to.y,56,t*0.004,'#ff5a5f','#c77dff',1-(t-460)/340);
      }
      for(let i=rings.length-1;i>=0;i--){
        const rg=rings[i];rg.life+=dt;if(rg.life>=rg.max){rings.splice(i,1);continue}
        const rp=rg.life/rg.max;
        fCtx.save();fCtx.globalAlpha=1-rp;fCtx.strokeStyle=rg.col;fCtx.lineWidth=rg.lw*(1-rp*0.6);
        fCtx.beginPath();fCtx.arc(rg.x,rg.y,16+rp*rg.maxR,0,Math.PI*2);fCtx.stroke();fCtx.restore();
      }
      stepDrawPts(fCtx,parts,dt);
    });
    bWait(()=>{if(src)src.classList.remove('foe-lunge');if(victim)victim.classList.remove('vhurt');S.animating=false;updateBattleCmdOnly()},980);
  }
}
function playBossCollapse(st){
  const ar=document.getElementById('arena'),ab=document.getElementById('arena-back-fx'),af=document.getElementById('arena-fx'),foeMain=document.getElementById('foe-main');
  if(!ar||!af||!foeMain||reduce){
    SFX.win();confetti(80);banner('CASE CLOSED!');
    return;
  }
  S.animating=true;
  foeMain.classList.remove('dead','stagger');
  foeMain.classList.add('collapsing');
  const to=arenaCenter(foeMain,ar);
  const parts=[],rings=[],flares=[];
  const addRing=(x,y,col,maxR,lw)=>rings.push({x,y,col,maxR:maxR||135,lw:lw||7,life:0,max:460});
  for(let i=0;i<6;i++){
    bWait(()=>{
      const ox=(Math.random()-0.5)*76,oy=(Math.random()-0.5)*68;
      SFX.bossSubBoom(i);
      shake(false);
      flares.push({x:to.x+ox,y:to.y+oy,life:0,max:220,col:i%2?'#ffd23f':'#ff5a5f'});
      addRing(to.x+ox,to.y+oy,i%2?'#ffd23f':'#ff5a5f',75,5);
      spawnPts(parts,to.x+ox,to.y+oy,22,['#ffd23f','#ff5a5f','#ffffff','#5ff2c8'],60,220,40,6,'star');
    },i*115);
  }
  bWait(()=>{
    SFX.bossFinalBoom();
    foeMain.classList.remove('collapsing');
    foeMain.classList.add('dead');
    flash('#ffd23f');shake(true);
    addRing(to.x,to.y,'#ffd23f',180,10);
    bWait(()=>addRing(to.x,to.y,'#5ff2c8',215,6),80);
    spawnPts(parts,to.x,to.y,130,['#ffd23f','#5ff2c8','#ffffff','#7fe3ff','#ff5a5f'],90,360,-45,7,'star');
    SFX.win();confetti(90);banner('CASE CLOSED!');
    syncMusic();
  },720);
  runDualCanvas(ar,ab,af,1180,(bCtx,fCtx,t,dt,W,H)=>{
    if(t>=700&&t<745){
      drawImpactFrame(fCtx,W,H,to.x,to.y,t<722);
      return;
    }
    if(bCtx&&t<960){
      const a=t<720?0.38:0.38*(1-(t-720)/240);
      drawSpeedlines(bCtx,W,H,to.x,to.y,t,'#ffd23f',a);
    }
    for(let i=flares.length-1;i>=0;i--){
      const fl=flares[i];fl.life+=dt;if(fl.life>=fl.max){flares.splice(i,1);continue}
      const p=fl.life/fl.max,r=12+p*38;
      fCtx.save();fCtx.globalAlpha=1-p;
      fCtx.fillStyle=fl.col;fCtx.beginPath();fCtx.arc(fl.x,fl.y,r,0,Math.PI*2);fCtx.fill();
      fCtx.fillStyle='#ffffff';fCtx.beginPath();fCtx.arc(fl.x,fl.y,r*0.55,0,Math.PI*2);fCtx.fill();
      fCtx.restore();
    }
    for(let i=rings.length-1;i>=0;i--){
      const rg=rings[i];rg.life+=dt;if(rg.life>=rg.max){rings.splice(i,1);continue}
      const rp=rg.life/rg.max;
      fCtx.save();fCtx.globalAlpha=1-rp;fCtx.strokeStyle=rg.col;fCtx.lineWidth=rg.lw*(1-rp*0.6);
      fCtx.beginPath();fCtx.arc(rg.x,rg.y,16+rp*rg.maxR,0,Math.PI*2);fCtx.stroke();fCtx.restore();
    }
    stepDrawPts(fCtx,parts,dt);
  });
  bWait(()=>{
    foeMain.classList.remove('collapsing');
    S.animating=false;
    updateBattleCmdOnly();
  },1200);
}

let S={screen:'title',st:0,turn:0,line:0,hp:0,harm:0,phase:'intro',pick:null,msg:'',face:'owl',ok:false,order:null,hits:[],misses:0,turnStart:0,turnMiss:0,aiHit:false,combo:0,lastStars:0,bonus:0,
xp:0,bestCombo:0,loopholes:0,quicks:0,rapidBest:0,endlessBest:0,dailyStreak:0,dailyLast:'',dailyToday:null,gauge:0,stars:{},badges:[],cleared:[],codex:['roles','ai-person'],
mapSel:0,codexTab:'codex',teach:false,whatifIdx:-1,chal:null,boosted:false,cutOpts:[],hintParties:[],splitGuess:50,splitLocked:false,splitDone:false,splitAward:null,
quickReady:false,quickSpent:0,quickSince:0,animating:false,shatteringMinion:false};
const KEEP=['xp','bestCombo','loopholes','quicks','rapidBest','endlessBest','dailyStreak','dailyLast','dailyToday','gauge','stars','badges','cleared','codex'];
function hashSeed(str){let h=2166136261>>>0;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function mulberry32(a){return function(){let t=a+=0x6D2B79F5;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function seededShuffle(a,rng){const r=a.slice();for(let i=r.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return r}
function dateKey(offsetDays){const d=new Date();if(offsetDays)d.setDate(d.getDate()+offsetDays);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function randSeed(){return Math.random().toString(36).slice(2,7).replace(/[^a-z0-9]/g,'0').padEnd(5,'0')}
try{const d=JSON.parse(localStorage.getItem('wa-save')||'{}');KEEP.forEach(k=>{const v=d[k];if(v===undefined||v===null)return;if(k==='dailyToday'){if(v&&typeof v.date==='string'&&Array.isArray(v.grid)&&v.date===dateKey(0))S.dailyToday=v;return}if(Array.isArray(S[k])){if(Array.isArray(v))S[k]=k==='codex'?[...new Set([...S.codex,...v])]:v}else if(typeof v===typeof S[k])S[k]=v})}catch(e){}
const firstOpen=STAGES.findIndex(s=>!S.cleared.includes(s.id));
S.mapSel=firstOpen>=0?firstOpen:0;
function save(){try{const o={};KEEP.forEach(k=>o[k]=S[k]);localStorage.setItem('wa-save',JSON.stringify(o))}catch(e){}}
let fx=null,tw=0;
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function go(s){clearBattleTimers();if(s!=='rapid'){clearInterval(rt);if(R&&R.phase!=='done')R=null}if(s!=='endless'&&E&&E.phase!=='done')E=null;if(s!=='daily'&&D&&D.phase!=='done')D=null;S.screen=s;render();window.scrollTo(0,0);syncMusic()}
function render(){({title:vTitle,how:vHow,map:vMap,practice:vPractice,battle:vBattle,verdict:vVerdict,codex:vCodex,end:vEnd,rapid:vRapid,endless:vEndless,daily:vDaily,chal:vChal,card:vCard}[S.screen]||vTitle)();updateNav();renderTeachBar();flush();syncMusic()}
function renderTeachBar(){
  const slot=document.getElementById('teach-slot');if(!slot)return;
  if(!S.teach){slot.innerHTML='';return}
  const short=['Air Canada','PocketOS','Workday','Tesla','Hugging Face','Unsettled'];
  const inCase=S.screen==='battle'||S.screen==='verdict';
  const st=STAGES[S.st];
  const hasLoop=st&&st.turns.some(t=>t.kind==='counter');
  const hasSplit=st&&!!SPLITS[st.id];
  const jumps=inCase?`<span class="tsep" aria-hidden="true">|</span>
    <button class="tbtn${S.screen==='battle'&&S.phase==='intro'?' on':''}" data-act="t-cutscene">Cutscene</button>
    <button class="tbtn${S.screen==='battle'&&S.phase==='turn'?' on':''}" data-act="t-battle">Battle</button>
    ${hasLoop?'<button class="tbtn" data-act="t-loophole">Loophole</button>':''}
    ${hasSplit?`<button class="tbtn${S.screen==='battle'&&S.phase==='split'?' on':''}" data-act="t-split">Jury Split</button>`:''}
    <button class="tbtn${S.screen==='verdict'?' on':''}" data-act="t-verdict">Verdict</button>`:'';
  slot.innerHTML=`<div class="teachbar" role="region" aria-label="Presenter mode controls">
    <span class="tbadge">PRESENTER</span>
    ${STAGES.map((s,i)=>`<button class="tbtn${inCase&&S.st===i?' on':''}" data-act="t-stage" data-i="${i}">${i+1} ${short[i]}</button>`).join('')}
    ${jumps}
    <span class="tsep" aria-hidden="true">|</span>
    <button class="tbtn${S.screen==='end'?' on':''}" data-act="end">Chart</button>
    <button class="tbtn" data-act="print-sheet">Study Sheet</button>
    <button class="tbtn exit" data-act="t-exit">Exit</button>
  </div>`;
}
function updateNav(){
  const nav=['map','battle','verdict','end'].includes(S.screen)?'map':['practice','daily','rapid','endless','chal'].includes(S.screen)?'practice':['codex','card'].includes(S.screen)?'codex':'';
  document.querySelectorAll('.top nav [data-nav]').forEach(el=>{const on=el.dataset.nav===nav;el.classList.toggle('active',on);on?el.setAttribute('aria-current','page'):el.removeAttribute('aria-current')});
}
const starsTxt=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const starTotal=()=>Object.values(S.stars).reduce((a,b)=>a+b,0);
function hud(){
  const l=levelOf(S.xp);
  if(S.screen!=='battle'){
    return `<div class="hud"><span class="lv">Lv ${l} · ${RANKS[l-1]}</span><span class="xpbar" role="img" aria-label="${S.xp} XP, ${xpPct(S.xp)}% of the way to the next level"><i style="width:${xpPct(S.xp)}%"></i></span><span>${S.xp} XP</span></div>`;
  }
  const g=Math.min(100,Math.max(0,S.gauge||0));
  const comboEl=S.combo>=2?`<span class="combo${S.combo>=5?' fever':''}">${S.combo>=5?`FEVER x${S.combo}!`:`Combo x${S.combo}`}</span>`:'';
  const gEl=`<span class="vgauge${g>=100?' ready':''}" title="Verdict Gauge: charges on right answers; use at 100% in battle"><i style="width:${g}%"></i><span>${g>=100?'⚖ READY!':`⚖ ${g}%`}</span></span>`;
  return `<div class="hud"><span class="lv">Lv ${l} · ${RANKS[l-1]}</span><span class="xpbar" role="img" aria-label="${S.xp} XP, ${xpPct(S.xp)}% of the way to the next level"><i style="width:${xpPct(S.xp)}%"></i></span><span>${S.xp} XP</span>${gEl}${comboEl}</div>`;
}
function award(id){if(S.badges.includes(id))return;S.badges.push(id);save();const b=BADGES.find(x=>x.id===id);if(b)later(()=>setTimeout(()=>toast(b),700))}
function gain(n){const before=levelOf(S.xp);S.xp+=n;const after=levelOf(S.xp);if(after>before)later(()=>setTimeout(()=>levelUp(after),650));save()}
function quickElapsed(){
  if(!S.quickReady)return 0;
  return S.quickSpent+(S.quickSince?performance.now()-S.quickSince:0);
}
function startQuickIfReady(){
  if(S.screen==='battle'&&S.phase==='turn'&&!S.quickReady){
    S.quickReady=true;S.quickSince=performance.now();
    renderQbar();
  }
}
function pauseQuick(){
  if(S.quickReady&&S.quickSince){S.quickSpent+=performance.now()-S.quickSince;S.quickSince=0}
}
function resumeQuick(){
  if(S.quickReady&&!S.quickSince){S.quickSince=performance.now()}
}
function renderQbar(){
  const slot=document.getElementById('qbar-slot');if(!slot)return;
  if(!S.quickReady){slot.innerHTML='';return}
  const el=Math.max(0,quickElapsed());
  if(el>=QUICK){slot.innerHTML='';return}
  slot.innerHTML=`<div class="qbar" aria-hidden="true"><i style="animation-duration:${QUICK}ms;animation-delay:-${Math.round(el)}ms"></i></div>`;
}
function computeReward(kind){
  const quick=quickElapsed()<QUICK,first=S.turnMiss===0,boosted=S.boosted;
  const prevCombo=S.combo,prevG=S.gauge;
  S.combo++;S.bestCombo=Math.max(S.bestCombo,S.combo);
  const mult=S.combo>=5?2:S.combo>=3?1.5:S.combo>=2?1.25:1;
  let n=Math.round(50*mult*(first?1.5:1))+(quick?25:0);
  if(boosted){n*=2;S.boosted=false}
  else{S.gauge=Math.min(100,S.gauge+25+(first?10:0)+(quick?10:0))}
  if(quick){S.quicks++;if(S.quicks>=5)award('quick5')}
  if(S.combo>=5)award('combo5');
  gain(n);
  return{xpGain:n,first,quick,boosted,combo:S.combo,feverNow:prevCombo<5&&S.combo>=5,gaugeFull:!boosted&&prevG<100&&S.gauge>=100};
}
function computePenalty(){
  const prevCombo=S.combo;
  S.combo=0;S.turnMiss++;S.misses++;S.gauge=Math.max(0,S.gauge-15);
  return prevCombo>=3;
}
function useVerdict(){
  if(S.screen!=='battle'||S.phase!=='turn'||S.gauge<100||S.boosted||S.animating)return;
  const st=STAGES[S.st],t=st.turns[S.turn];
  S.gauge=0;S.boosted=true;
  SFX.charge();SFX.fever();flash('#ffd23f');banner('PRECEDENT STRIKE!');
  burst('.party',['#ffd23f','#5ff2c8','#ffffff'],24);
  if(!reduce){
    const ar=document.getElementById('arena'),af=document.getElementById('arena-fx'),party=ar&&ar.querySelector('.party');
    if(ar&&af&&party)spawnRing(af,arenaCenter(party,ar),'#ffd23f',true);
  }
  if(S.harm>0){S.harm--;later(()=>floatText('-1 HARM','xp','#victim-bar',-10))}
  if(t.options){
    const wrongIdx=S.order.find(idx=>!t.options[idx].ok&&!S.cutOpts.includes(idx));
    if(wrongIdx!==undefined)S.cutOpts.push(wrongIdx);
  }else{
    const rights=[].concat(t.right).filter(x=>!S.hits.includes(x.g||(x.p+':'+x.m)));
    const rightP=[...new Set(rights.map(x=>x.p))];
    if(!S.pick){
      S.hintParties=rightP;
    }else if(rightP.includes(S.pick)){
      const wrongM=(t.moves[S.pick]||[]).find(m=>!rights.some(x=>x.p===S.pick&&x.m===m)&&!S.cutOpts.includes(m));
      if(wrongM)S.cutOpts.push(wrongM);
    }else{
      S.pick=null;
      S.hintParties=rightP;
    }
  }
  save();render();
}

/* Rapid Docket: a timed lightning round */
let R=null,rt=0;
const RT=60000;
function pool(rng,allStages){
  const sh=rng?(a=>seededShuffle(a,rng)):shuffle;
  const pickRand=rng?rng:(()=>Math.random());
  const q=[];
  const src=allStages?STAGES:STAGES.filter(st=>S.cleared.includes(st.id));
  src.forEach(st=>st.turns.forEach(t=>{
    if(t.options){const ok=t.options.find(o=>o.ok);q.push({c:st.name,s:t.minion?t.minion.spr:st.beast.spr,q:t.say,opts:sh(t.options.map(o=>({t:o.t,ok:!!o.ok}))),why:ok.r});return}
    const rights=[].concat(t.right),r=rights[Math.floor(pickRand()*rights.length)];
    const isR=(p,m)=>rights.some(x=>x.p===p&&x.m===m),d=[];
    Object.keys(t.moves).forEach(p=>t.moves[p].forEach(m=>{if(!isR(p,m))d.push({t:st.labels[p]+' · '+MOVES[m].n,ok:false})}));
    q.push({c:st.name,s:st.beast.spr,q:t.say+(t.need>1?' Pick one of them.':''),opts:sh([{t:st.labels[r.p]+' · '+MOVES[r.m].n,ok:true},...sh(d).slice(0,3)]),why:r.t});
  }));
  return sh(q);
}
function rapidStart(chal){clearInterval(rt);const seed=chal?chal.seed:randSeed();const rng=mulberry32(hashSeed('r-'+seed));R={pool:pool(rng,!!chal),rng,seed,chal:chal||null,i:0,score:0,streak:0,best:0,left:RT,last:performance.now(),phase:'q',pick:-1,lock:false,xp:0,rec:false,chalWon:false};SFX.start();later(()=>banner(chal?`Beat ${chal.target}!`:'Go!'));go('rapid');
  rt=setInterval(()=>{if(!R||R.phase!=='q')return;const n=performance.now();R.left-=n-R.last;R.last=n;const b=document.querySelector('.timer i'),s=document.getElementById('secs');
  if(b){b.style.width=Math.max(0,R.left/RT*100)+'%';b.parentNode.classList.toggle('low',R.left<10000)}if(s)s.textContent=Math.max(0,Math.ceil(R.left/1000))+'s';syncMusic();if(R.left<=0&&!R.lock)rapidEnd()},100)}
function rapidAnswer(i){
  if(!R||R.phase!=='q'||R.lock)return;const q=R.pool[R.i];if(!q||!q.opts[i])return;const o=q.opts[i];R.pick=i;
  if(o.ok){R.score++;R.streak++;R.best=Math.max(R.best,R.streak);R.left=Math.min(RT,R.left+2000);R.lock=true;
    later(()=>{(R.streak>=3?SFX.crit:SFX.hit)();burst('.rcard .face svg',['#ffd23f','#5ff2c8','#ffffff']);floatText('+1','xp','.rcard .face',-10);if(R.streak>=2)floatText(`Streak x${R.streak}`,'combo','.rcard .face',24);floatText('+2s','quick','.timer',0)});
    render();setTimeout(()=>{if(!R)return;R.lock=false;R.pick=-1;R.i++;if(R.i>=R.pool.length){R.pool=pool(R.rng,!!R.chal);R.i=0}if(R.left<=0)rapidEnd();else render()},520)}
  else{R.streak=0;R.left-=3000;R.phase='why';later(()=>{SFX.miss();flash('#ff5a5f');floatText('-3s','miss','.timer',0)});render()}
}
function rapidNext(){if(!R)return;R.phase='q';R.pick=-1;R.i++;if(R.i>=R.pool.length){R.pool=pool(R.rng,!!R.chal);R.i=0}R.last=performance.now();if(R.left<=0)rapidEnd();else render()}
function rapidEnd(){clearInterval(rt);if(!R)return;R.phase='done';R.chalWon=!!(R.chal&&R.score>R.chal.target);R.xp=R.score*25+R.best*10+(R.chalWon?75:0);R.rec=R.score>S.rapidBest&&R.score>0;S.rapidBest=Math.max(S.rapidBest,R.score);if(R.score>=10)award('rapid10');gain(R.xp);save();
  later(()=>{SFX.win();if(R&&(R.rec||R.chalWon)){confetti(70);banner(R.chalWon?'CHALLENGE WON!':'New record!')}});render()}
function chalResultHtml(ch,score){
  if(!ch)return'';
  if(score>ch.target)return `<p><span class="chal-pill win">YOU BEAT THE CHALLENGE! (+75 XP)</span></p>`;
  if(score===ch.target)return `<p><span class="chal-pill">TIED THE CHALLENGE! (Target: ${ch.target})</span></p>`;
  return `<p><span class="chal-pill lose">TARGET: ${ch.target} · TRY AGAIN!</span></p>`;
}
function vRapid(){
  if(!R){app.innerHTML=`<section class="rapid"><div class="win howbox"><div class="face">${sprite('medal')}</div><div><h2>Rapid Docket</h2><p>60 seconds on the clock. Each right answer adds a point and 2 seconds. A wrong answer costs 3 seconds, and the clock stops while you read why. Questions come from the battles you have cleared.</p><p class="small">Best score: ${S.rapidBest}</p></div></div>
    <div class="row"><button class="btn primary" data-act="rapidgo">Start the clock</button><button class="btn ghost" data-act="practice">Back to Practice</button></div></section>`;return}
  if(R.phase==='done'){app.innerHTML=`<section class="rapid"><div class="scroll"><h2>${R.chalWon?'Challenge won!':R.rec?'New record!':'Time is up!'}</h2>
    ${chalResultHtml(R.chal,R.score)}
    <p class="rule">Score: ${R.score}</p><p>Best streak: x${R.best} · Personal best: ${S.rapidBest}</p><p>+${R.xp} XP</p></div>
    <div class="row">${R.chal?'<button class="btn primary" data-act="rapid-rematch"><span>Rematch</span></button>':'<button class="btn primary" data-act="rapidgo"><span>Play again</span></button>'}<button class="btn" data-act="copy-chal" id="copy-chal-btn"><span>Challenge a friend</span></button><button class="btn ghost" data-act="practice"><span>Back to Practice</span></button></div></section>`;live.textContent=`Time is up. Score ${R.score}.`;return}
  const q=R.pool[R.i];if(!q){R.phase='done';return vRapid()}
  const cls=k=>R.pick<0?'':q.opts[k].ok?' right':(k===R.pick?' wrong':'');
  app.innerHTML=`<section class="rapid">${hud()}<div class="rtop"><span>Score ${R.score}</span>${R.chal?`<span class="chal-pill">Target: ${R.chal.target}</span>`:''}<span>${R.streak>=2?`<span class="combo${R.streak>=5?' fever':''}">Streak x${R.streak}</span>`:''}</span><span id="secs">${Math.max(0,Math.ceil(R.left/1000))}s</span>
    <div class="timer${R.left<10000?' low':''}"><i style="width:${Math.max(0,R.left/RT*100)}%"></i></div></div>
    <div class="win box rcard"><div class="face">${sprite(q.s)}</div><div><p class="small">${esc(q.c)}</p><p class="rq">${esc(q.q)}</p></div></div>
    <div class="cmd">${q.opts.map((o,k)=>`<button class="btn${cls(k)}" data-act="rq" data-i="${k}" data-key="${k+1}"${R.pick>=0?' aria-disabled="true"':''}><span>${esc(o.t)}</span><kbd class="keycap">${k+1}</kbd></button>`).join('')}</div>
    ${R.phase==='why'?`<div class="win box"><div class="face">${sprite('owl')}</div><p>${esc(q.why)}</p></div><div class="row"><button class="btn primary" data-act="rnext">Next question</button></div>`:''}</section>`;
  live.textContent=R.phase==='why'?'Not quite. '+q.why:q.q;
}

/* New Cases: Endless survival mode on 24 hypotheticals */
let E=null;
function pickHypo(){
  const wantLoop=(E.count%3===2);
  let avail=HYPOS.filter(h=>!E.used.includes(h.id)&&h.loophole===wantLoop);
  if(!avail.length)avail=HYPOS.filter(h=>h.loophole===wantLoop);
  const rng=E.rng||Math.random;
  const h=avail[Math.floor(rng()*avail.length)];
  if(!E.used.includes(h.id))E.used.push(h.id);
  const opts=seededShuffle(h.opts.map(o=>({...o})),rng);
  E.cur={...h,opts};
  if(wantLoop)later(()=>{SFX.objection();banner('LOOPHOLE WAVE!')});
}
function endlessStart(chal){
  const seed=chal?chal.seed:randSeed();
  const rng=mulberry32(hashSeed('e-'+seed));
  E={hearts:3,maxHearts:3,seed,rng,chal:chal||null,score:0,streak:0,best:0,count:0,phase:'q',pick:-1,lock:false,used:[],cur:null,xp:0,rec:false,chalWon:false};
  pickHypo();SFX.start();later(()=>banner(chal?`Beat ${chal.target}!`:'New Cases!'));go('endless');
}
function endlessAnswer(i){
  if(!E||E.phase!=='q'||E.lock)return;
  const h=E.cur,o=h&&h.opts[i];if(!o)return;
  E.pick=i;
  if(o.ok){
    E.score++;E.streak++;E.best=Math.max(E.best,E.streak);E.count++;E.lock=true;
    if(h.loophole){S.gauge=Math.min(100,(S.gauge||0)+20);save()}
    later(()=>{
      (h.loophole?SFX.shatter:E.streak>=3?SFX.crit:SFX.hit)();
      burst('.ecard .face svg',['#ffd23f','#5ff2c8','#ffffff'],E.streak>=5?24:18);
      floatText('+1','xp','.ecard .face',-10);
      if(E.streak>=2)floatText(E.streak>=5?`FEVER x${E.streak}!`:`Streak x${E.streak}`,'combo','.ecard .face',24);
      if(h.loophole)floatText('+20% Gauge','quick','.ecard .face',52);
    });
    render();
    setTimeout(()=>{if(!E)return;E.lock=false;E.pick=-1;pickHypo();render()},580);
  }else{
    E.hearts--;E.streak=0;E.count++;E.phase='why';
    later(()=>{SFX.miss();flash('#ff5a5f');floatText('-1 Heart','miss','.hearts',0)});
    render();
  }
}
function endlessNext(){
  if(!E)return;
  if(E.hearts<=0){endlessEnd();return}
  E.phase='q';E.pick=-1;pickHypo();render();
}
function endlessEnd(){
  if(!E)return;
  E.phase='done';
  E.chalWon=!!(E.chal&&E.score>E.chal.target);
  E.xp=E.score*30+E.best*15+(E.chalWon?75:0);
  E.rec=E.score>(S.endlessBest||0)&&E.score>0;
  S.endlessBest=Math.max(S.endlessBest||0,E.score);
  gain(E.xp);save();
  later(()=>{SFX.win();if(E&&(E.rec||E.chalWon)){confetti(70);banner(E.chalWon?'CHALLENGE WON!':'New record!')}});
  render();
}
function vEndless(){
  if(!E){app.innerHTML=`<section class="rapid"><div class="win howbox"><div class="face">${sprite('unsettled')}</div><div><h2>New Cases</h2><p>Apply the legal rules to 24 fresh hypothetical AI-harm scenarios. You have 3 hearts. Every 3rd case brings a Loophole Wave for bonus Verdict Gauge charge.</p><p class="small">All scenarios here are fictional practice cases (not real lawsuits). Best score: ${S.endlessBest||0}</p></div></div>
    <div class="row"><button class="btn primary" data-act="endlessgo">Start survival</button><button class="btn ghost" data-act="practice">Back to Practice</button></div></section>`;return}
  if(E.phase==='done'){app.innerHTML=`<section class="rapid"><div class="scroll"><h2>${E.chalWon?'Challenge won!':E.rec?'New record!':'Docket closed!'}</h2>
    ${chalResultHtml(E.chal,E.score)}
    <p class="rule">Cases cleared: ${E.score}</p><p>Best streak: x${E.best} · Personal best: ${S.endlessBest||0}</p><p>+${E.xp} XP</p></div>
    <div class="row">${E.chal?'<button class="btn primary" data-act="endless-rematch"><span>Rematch</span></button>':'<button class="btn primary" data-act="endlessgo"><span>Play again</span></button>'}<button class="btn" data-act="copy-chal" id="copy-chal-btn"><span>Challenge a friend</span></button><button class="btn ghost" data-act="card"><span>Advocate Card</span></button><button class="btn ghost" data-act="practice"><span>Back to Practice</span></button></div></section>`;live.textContent=`Run finished. Cases cleared: ${E.score}.`;return}
  const q=E.cur;if(!q){E.phase='done';return vEndless()}
  const cls=k=>E.pick<0?'':q.opts[k].ok?' right':(k===E.pick?' wrong':'');
  const heartsHtml=Array.from({length:E.maxHearts},(_,idx)=>`<span class="heart${idx<E.hearts?'':' lost'}" aria-hidden="true">${idx<E.hearts?'♥':'♡'}</span>`).join('');
  app.innerHTML=`<section class="rapid">${hud()}
    <div class="rtop">
      <span>Cases ${E.score}</span>
      ${E.chal?`<span class="chal-pill">Target: ${E.chal.target}</span>`:''}
      <span>${E.streak>=2?`<span class="combo${E.streak>=5?' fever':''}">${E.streak>=5?`FEVER x${E.streak}!`:`Streak x${E.streak}`}</span>`:''}</span>
      <span class="hearts" role="img" aria-label="${E.hearts} of ${E.maxHearts} hearts left">${heartsHtml}</span>
    </div>
    <div class="win box ecard"><div class="face">${sprite(q.spr)}</div><div>
      <span class="hypo-pill${q.loophole?' loop':''}">${q.loophole?'Loophole Wave · ':''}Hypothetical case (not a real lawsuit)</span>
      <p class="small">Case #${E.count+1} · ${esc(q.title)} · ${esc(q.tag)}</p>
      <p class="rq">${esc(q.q)}</p>
    </div></div>
    <div class="cmd">${q.opts.map((o,k)=>`<button class="btn${cls(k)}" data-act="eq" data-i="${k}" data-key="${k+1}"${E.pick>=0?' aria-disabled="true"':''}><span>${esc(o.t)}</span><kbd class="keycap">${k+1}</kbd></button>`).join('')}</div>
    ${E.phase==='why'?`<div class="win box"><div class="face">${sprite('owl')}</div><p>${esc(q.why)}</p></div><div class="row"><button class="btn primary" data-act="enext">${E.hearts>0?'Next case':'See final score'}</button></div>`:''}</section>`;
  live.textContent=E.phase==='why'?'Not quite. '+q.why:q.q;
}

/* Daily Docket: Wordle-style daily 5-case challenge */
let D=null;
function dailyDeck(dateStr){
  const rng=mulberry32(hashSeed('wa-daily-'+dateStr));
  const regs=seededShuffle(HYPOS.filter(h=>!h.loophole),rng).slice(0,4);
  const loop=seededShuffle(HYPOS.filter(h=>h.loophole),rng)[0];
  return[...regs,loop].map(h=>({...h,opts:seededShuffle(h.opts.map(o=>({...o})),rng)}));
}
function dailyStart(practice){
  const dt=dateKey(0);
  D={date:dt,deck:dailyDeck(dt),i:0,score:0,grid:[],phase:'q',pick:-1,lock:false,practice:!!practice,xp:0};
  SFX.start();later(()=>banner(practice?'Daily Practice!':'Daily Docket!'));go('daily');
}
function dailyAnswer(idx){
  if(!D||D.phase!=='q'||D.lock)return;
  const q=D.deck[D.i],o=q&&q.opts[idx];if(!o)return;
  D.pick=idx;
  if(o.ok){
    D.score++;D.grid.push('G');D.lock=true;
    later(()=>{(q.loophole?SFX.shatter:SFX.hit)();burst('.dcard .face svg',['#ffd23f','#5ff2c8','#ffffff'],18);floatText('+1','xp','.dcard .face',-10)});
    render();
    setTimeout(()=>{if(!D)return;D.lock=false;D.pick=-1;D.i++;if(D.i>=D.deck.length)dailyEnd();else{if(D.i===4)later(()=>{SFX.objection();banner('LOOPHOLE FINALE!')});render()}},560);
  }else{
    D.grid.push('R');D.phase='why';
    later(()=>{SFX.miss();flash('#ff5a5f')});
    render();
  }
}
function dailyNext(){
  if(!D)return;
  D.phase='q';D.pick=-1;D.i++;
  if(D.i>=D.deck.length)dailyEnd();
  else{if(D.i===4)later(()=>{SFX.objection();banner('LOOPHOLE FINALE!')});render()}
}
function dailyEnd(){
  if(!D)return;
  D.phase='done';
  if(!D.practice&&(!S.dailyToday||S.dailyToday.date!==D.date)){
    D.xp=D.score*35+(D.score===5?75:0);
    const yest=dateKey(-1);
    S.dailyStreak=(S.dailyLast===yest)?(S.dailyStreak||0)+1:1;
    S.dailyLast=D.date;
    S.dailyToday={date:D.date,score:D.score,grid:D.grid.slice()};
    gain(D.xp);save();
  }else{
    D.xp=D.score*15;gain(D.xp);save();
  }
  later(()=>{SFX.win();if(D.score===5){confetti(70);banner('5/5 PERFECT!')}});
  render();
}
function dailyGridHtml(grid,cur){
  return `<div class="dgrid" role="img" aria-label="Daily progress">${[0,1,2,3,4].map(k=>{
    const v=grid[k],cls=v==='G'?' g':v==='R'?' r':(k===cur?' cur':'');
    return `<span class="dtile${cls}">${v==='G'?'✓':v==='R'?'✕':(k+1)}</span>`;
  }).join('')}</div>`;
}
function vDaily(){
  const dt=dateKey(0),saved=(S.dailyToday&&S.dailyToday.date===dt)?S.dailyToday:null;
  if(!D){
    if(saved){
      app.innerHTML=`<section class="rapid"><div class="scroll"><h2>Daily Docket · ${esc(dt)}</h2>
        ${dailyGridHtml(saved.grid,-1)}
        <p class="rule">Today's score: ${saved.score}/5</p><p>Daily streak: ${S.dailyStreak||0}</p></div>
        <div class="row"><button class="btn primary" data-act="copy-daily" id="copy-daily-btn"><span>Copy daily grid</span></button><button class="btn" data-act="daily-practice"><span>Practice replay</span></button><button class="btn ghost" data-act="card"><span>Advocate Card</span></button><button class="btn ghost" data-act="practice"><span>Back to Practice</span></button></div></section>`;
      return;
    }
    app.innerHTML=`<section class="rapid"><div class="win howbox"><div class="face">${sprite('owl')}</div><div><h2>Daily Docket · ${esc(dt)}</h2><p>5 fresh cases, ending with a Loophole Finale. Everyone opening the game today gets the exact same 5 cases.</p><p class="small">All 5 are fictional practice cases (not real lawsuits). Daily streak: ${S.dailyStreak||0}</p></div></div>
      <div class="row"><button class="btn primary" data-act="dailygo"><span>Start Daily Docket</span></button><button class="btn ghost" data-act="practice"><span>Back to Practice</span></button></div></section>`;
    return;
  }
  if(D.phase==='done'){
    app.innerHTML=`<section class="rapid"><div class="scroll"><h2>${D.practice?'Daily practice done!':`Daily Docket · ${esc(D.date)}`}</h2>
      ${dailyGridHtml(D.grid,-1)}
      <p class="rule">Score: ${D.score}/5</p><p>Daily streak: ${S.dailyStreak||0} · +${D.xp} XP</p></div>
      <div class="row"><button class="btn primary" data-act="copy-daily" id="copy-daily-btn"><span>Copy daily grid</span></button><button class="btn" data-act="daily-practice"><span>Practice replay</span></button><button class="btn ghost" data-act="card"><span>Advocate Card</span></button><button class="btn ghost" data-act="practice"><span>Back to Practice</span></button></div></section>`;
    live.textContent=`Daily Docket finished. Score ${D.score} of 5.`;return;
  }
  const q=D.deck[D.i];if(!q){dailyEnd();return}
  const cls=k=>D.pick<0?'':q.opts[k].ok?' right':(k===D.pick?' wrong':'');
  app.innerHTML=`<section class="rapid">${hud()}
    <div class="rtop"><span>Daily #${D.i+1}/5 · ${esc(D.date)}</span><span>Streak ${S.dailyStreak||0}</span></div>
    ${dailyGridHtml(D.grid,D.i)}
    <div class="win box dcard"><div class="face">${sprite(q.spr)}</div><div>
      <span class="hypo-pill${q.loophole?' loop':''}">${q.loophole?'Loophole Finale · ':''}Hypothetical case (not a real lawsuit)</span>
      <p class="small">${esc(q.title)} · ${esc(q.tag)}</p>
      <p class="rq">${esc(q.q)}</p>
    </div></div>
    <div class="cmd">${q.opts.map((o,k)=>`<button class="btn${cls(k)}" data-act="dq" data-i="${k}" data-key="${k+1}"${D.pick>=0?' aria-disabled="true"':''}><span>${esc(o.t)}</span><kbd class="keycap">${k+1}</kbd></button>`).join('')}</div>
    ${D.phase==='why'?`<div class="win box"><div class="face">${sprite('owl')}</div><p>${esc(q.why)}</p></div><div class="row"><button class="btn primary" data-act="dnext">${D.i+1<D.deck.length?'Next case':'See daily score'}</button></div>`:''}</section>`;
  live.textContent=D.phase==='why'?'Not quite. '+q.why:q.q;
}
function copyWithFeedback(txt,btnId,idleText,okText){
  const done=()=>{SFX.badge();const b=document.getElementById(btnId);if(b){b.querySelector('span').textContent=okText;setTimeout(()=>{if(b.isConnected)b.querySelector('span').textContent=idleText},2200)}};
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(done).catch(()=>{fallbackCopy(txt);done()})}
  else{fallbackCopy(txt);done()}
}
function copyDaily(){
  const src=(D&&D.phase==='done'&&!D.practice)?D:(S.dailyToday&&S.dailyToday.date===dateKey(0))?S.dailyToday:D;
  if(!src)return;
  const emojis=src.grid.map(x=>x==='G'?'🟩':'🟥').join('');
  const txt=`Who Answers? | Daily Docket ${src.date||dateKey(0)}\n${emojis} ${src.score}/5 (Streak: ${S.dailyStreak||0})\nhttps://who-answers-production.up.railway.app/?daily=1`;
  copyWithFeedback(txt,'copy-daily-btn','Copy daily grid','Copied!');
}
function copyChal(){
  const isR=(S.screen==='rapid'&&R);
  const obj=isR?R:E;if(!obj)return;
  const m=isR?'r':'e',name=isR?'Rapid Docket':'New Cases';
  const txt=`Can you beat my score of ${obj.score} in Who Answers? (${name})\nPlay the exact same case order:\nhttps://who-answers-production.up.railway.app/?c=${m}-${obj.seed}-${obj.score}`;
  copyWithFeedback(txt,'copy-chal-btn','Challenge a friend','Link copied!');
}
function vChal(){
  const ch=S.chal;if(!ch){go('title');return}
  const name=ch.mode==='r'?'Rapid Docket':'New Cases';
  app.innerHTML=`<section class="rapid"><div class="win howbox"><div class="face">${sprite(ch.mode==='r'?'medal':'unsettled')}</div><div>
    <span class="chal-pill">HEAD-TO-HEAD CHALLENGE</span>
    <h2 style="margin-top:8px">${name}</h2>
    <p>A friend challenged you to beat their score using the exact same seeded case order.</p>
    <p class="rule">Target to beat: ${ch.target}</p>
  </div></div>
  <div class="row"><button class="btn primary" data-act="accept-chal"><span>Accept challenge</span></button><button class="btn ghost" data-act="home"><span>Back to title</span></button></div></section>`;
}

/* Shareable Advocate Card with sprite-drawn PNG badge */
function drawSprCanvas(g,name,ox,oy,px){
  const d=SPR[name];if(!d)return;
  const s=px*(16/d.px.length),sz=Math.ceil(s);
  d.px.forEach((row,y)=>{for(let x=0;x<row.length;x++){const ch=row[x];if(ch!=='.'){g.fillStyle=d.p[ch]||'#f0f';g.fillRect(ox+x*s,oy+y*s,sz,sz)}}});
}
function cardHtml(){
  const l=levelOf(S.xp),rank=RANKS[l-1],stars=starTotal(),trophies=S.badges.length;
  return `<div class="win adv-card" id="adv-card">
      <div class="adv-head">
        <div style="display:flex;align-items:center;gap:12px">${sprite('medal')}<div><h2>WHO ANSWERS?</h2><small>ADVOCATE LICENSE</small></div></div>
        ${sprite('owl')}
      </div>
      <div class="adv-rank"><b>Lv ${l} · ${esc(rank)}</b><span class="xpbar"><i style="width:${xpPct(S.xp)}%"></i></span><span>${S.xp} XP</span></div>
      <div class="adv-cases">${STAGES.map((s,i)=>{const n=S.stars[s.id]||0;return `<div class="adv-case"><span>${i+1}. ${esc(NODES[i].zone)}</span><span class="qstars" aria-label="${n} of 3 stars">${starsTxt(n)}</span></div>`}).join('')}</div>
      <div class="adv-stats">
        <div class="adv-stat"><small>Stars</small><b>${stars}/18</b></div>
        <div class="adv-stat"><small>Trophies</small><b>${trophies}/${BADGES.length}</b></div>
        <div class="adv-stat"><small>Best / Daily</small><b>x${S.bestCombo} · ${S.dailyStreak||0}d</b></div>
        <div class="adv-stat"><small>Rapid / New Cases</small><b>${S.rapidBest} / ${S.endlessBest||0}</b></div>
      </div>
    </div>
    <div class="row">
      <button class="btn primary" data-act="copy-card" id="copy-card-btn"><span>Copy scorecard</span></button>
      <button class="btn" data-act="png-card" id="png-card-btn"><span>Save PNG badge</span></button>
    </div>`;
}
function vCard(){S.codexTab='card';vCodex()}
function copyCard(){
  const l=levelOf(S.xp);
  const row=STAGES.map(s=>{const n=S.stars[s.id]||0;return n?'★'.repeat(n)+'☆'.repeat(3-n):'☆☆☆'}).join(' ');
  const txt=`Who Answers? | Lv ${l} ${RANKS[l-1]}\nCases: ${row} (${starTotal()}/18)\nTrophies: ${S.badges.length}/${BADGES.length} | Best combo: x${S.bestCombo} | Daily streak: ${S.dailyStreak||0}\nRapid Docket: ${S.rapidBest} | New Cases: ${S.endlessBest||0}\nhttps://who-answers-production.up.railway.app/`;
  copyWithFeedback(txt,'copy-card-btn','Copy scorecard','Copied!');
}
function fallbackCopy(txt){
  try{const ta=document.createElement('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove()}catch(e){}
}
function downloadCardPng(){
  const c=document.createElement('canvas');c.width=720;c.height=420;
  const g=c.getContext('2d');if(!g)return;
  g.imageSmoothingEnabled=false;
  const gr=g.createLinearGradient(0,0,0,420);gr.addColorStop(0,'#2a3d99');gr.addColorStop(1,'#101a4c');
  g.fillStyle=gr;g.fillRect(0,0,720,420);
  g.strokeStyle='#f4f4ff';g.lineWidth=6;g.strokeRect(12,12,696,396);
  g.strokeStyle='#ffd23f';g.lineWidth=3;g.strokeRect(20,20,680,380);
  drawSprCanvas(g,'medal',38,34,3);
  drawSprCanvas(g,'owl',634,34,3);
  g.fillStyle='#ffd23f';g.font='bold 24px monospace';g.fillText('WHO ANSWERS?',96,60);
  g.fillStyle='#5ff2c8';g.font='bold 13px monospace';g.fillText('ADVOCATE LICENSE',96,82);
  const l=levelOf(S.xp);
  g.fillStyle='#ffffff';g.font='bold 19px monospace';g.fillText(`Lv ${l} · ${RANKS[l-1]} (${S.xp} XP)`,40,126);
  g.fillStyle='#0a0f2c';g.fillRect(40,140,640,16);
  const barW=Math.round(640*xpPct(S.xp)/100);
  const bgr=g.createLinearGradient(40,0,680,0);bgr.addColorStop(0,'#5ff2c8');bgr.addColorStop(1,'#ffd23f');
  g.fillStyle=bgr;g.fillRect(40,140,barW,16);
  g.strokeStyle='#a9cbe8';g.lineWidth=2;g.strokeRect(40,140,640,16);
  STAGES.forEach((s,i)=>{
    const col=i%3,row=Math.floor(i/3),x=40+col*216,y=176+row*48;
    g.fillStyle='rgba(10,15,44,0.7)';g.fillRect(x,y,204,40);
    g.strokeStyle='rgba(255,255,255,0.28)';g.strokeRect(x,y,204,40);
    drawSprCanvas(g,s.beast.spr,x+8,y+4,2);
    g.fillStyle='#ffffff';g.font='bold 12px monospace';g.fillText(`${i+1}.${NODES[i].zone}`,x+44,y+24);
    const n=S.stars[s.id]||0;
    g.fillStyle='#ffd23f';g.font='15px monospace';g.fillText('★'.repeat(n)+'☆'.repeat(3-n),x+142,y+25);
  });
  const stats=[['STARS',`${starTotal()}/18`],['TROPHIES',`${S.badges.length}/${BADGES.length}`],['COMBO / STREAK',`x${S.bestCombo} · ${S.dailyStreak||0}d`],['RAPID / NEW',`${S.rapidBest} / ${S.endlessBest||0}`]];
  stats.forEach((st,i)=>{
    const x=40+i*162,y=290;
    g.fillStyle='rgba(10,15,44,0.82)';g.fillRect(x,y,152,68);
    g.strokeStyle='rgba(255,255,255,0.3)';g.strokeRect(x,y,152,68);
    g.fillStyle='#b8c4ff';g.font='12px monospace';g.fillText(st[0],x+12,y+24);
    g.fillStyle='#ffd23f';g.font='bold 20px monospace';g.fillText(st[1],x+12,y+52);
  });
  g.fillStyle='#d6dcf5';g.font='13px monospace';g.fillText('who-answers-production.up.railway.app',40,388);
  const url=c.toDataURL('image/png');
  const a=document.createElement('a');a.download='who-answers-card.png';a.href=url;
  document.body.appendChild(a);a.click();a.remove();
  SFX.star();
  const b=document.getElementById('png-card-btn');
  if(b){b.querySelector('span').textContent='Saved!';setTimeout(()=>{if(b.isConnected)b.querySelector('span').textContent='Save PNG badge'},2200)}
}

function vTitle(){
  app.innerHTML=`<section class="title"><div class="poster">${SCENE}<div class="cast bob">${['builder','deployer','vendor','user','ai'].map(n=>sprite(n)).join('')}</div></div>
  <div class="intro"><h1>Who Answers?</h1><p>A pocket RPG about one question: when an AI system causes harm, who is legally responsible?</p><p>Battle six Harm Beasts drawn from real cases. Choose who answers and which legal claim reaches them, break the loopholes companies raise, and climb from Intern to Justice.</p>
  <div class="row"><button class="btn primary" data-act="map">${S.xp?'Continue the quest':'Start the quest'}</button><button class="btn ghost" data-act="how">How to play</button></div>
  <p class="small">Created by Jonathan Wong (WEMBA 51, LGST 6420). Based on real cases, with sources, as of December 2026. A study tool, not legal advice. Turn on sound or music for the full effect.</p></div></section>`;
}
function vHow(){
  const steps=['Each battle opens with an illustrated cutscene of what happened. Use Next or Skip cutscene (S) to jump into battle.','On your turn, pick who answers, then the legal claim that reaches them. Check Evidence (E) or Ask the Owl (H) anytime without losing Quick Bonus time.','When a Loophole appears, pick the rule that breaks it.','Right on the first try is a critical hit. Reach a x5 combo for Fever Mode (2x XP), and answer before the bar drains for the quick bonus.','Right answers charge your Verdict Gauge. At 100%, unleash Precedent Strike (V) to cut a wrong choice, heal 1 victim harm, and score 2x XP.','The AI itself cannot be sued. Attacking it passes right through to the victim.','Use the Practice tab for Daily Docket (same 5 cases for everyone today), Rapid Docket (timed), and New Cases (24 hypotheticals), and open Codex for legal terms, trophies, and your Advocate Card.'];
  app.innerHTML=`<section class="how"><div class="win howbox"><div class="face">${sprite('owl')}</div><div><h2>How to play</h2><ol>${steps.map(s=>`<li>${s}</li>`).join('')}</ol></div></div>
  <h3>The cast</h3><div class="roles">${Object.keys(ROLES).map(k=>`<div class="role">${sprite(k)}<b>${ROLES[k].r}</b><span>${ROLES[k].g}</span></div>`).join('')}</div>
  <div class="row"><button class="btn primary" data-act="map">To the map</button></div></section>`;
}
function briefHtml(i){
  const s=STAGES[i],done=S.cleared.includes(s.id),n=S.stars[s.id]||0;
  return `<div class="qi">${sprite(s.beast.spr)}</div>
  <div class="qt"><b>${i+1}. ${esc(s.name)}</b><span>${esc(s.tag)}</span><small>${esc(s.case)}${done?` · <span class="qstars" aria-label="${n} of 3 stars">${starsTxt(n)}</span>`:' · Unplayed'}</small></div>
  <button class="btn primary" data-act="stage" data-i="${i}"><span>${done?(n<3?'Go for 3 stars':'Replay'):'Fight'}</span></button>`;
}
function updateMapSel(i,moveFocus){
  S.mapSel=(i+STAGES.length)%STAGES.length;
  const n=NODES[S.mapSel];
  const hero=document.getElementById('mhero');
  if(hero){hero.style.left=n.x+'%';hero.style.top=`calc(${n.y}% - 28px)`}
  document.querySelectorAll('.mnode').forEach(el=>el.classList.toggle('sel',+el.dataset.i===S.mapSel));
  document.querySelectorAll('.mpill').forEach(el=>el.classList.toggle('sel',+el.dataset.i===S.mapSel));
  const br=document.getElementById('map-brief');
  if(br)br.innerHTML=briefHtml(S.mapSel);
  if(moveFocus){const el=document.querySelector(`.mnode[data-i="${S.mapSel}"]`);if(el)el.focus({preventScroll:true})}
}
function vMap(){
  const all=S.cleared.includes('unsettled');
  const sel=Math.min(STAGES.length-1,Math.max(0,S.mapSel||0));
  const hn=NODES[sel];
  const l=levelOf(S.xp);
  app.innerHTML=`<section class="map"><div class="mapbar"><h2>Quest Map</h2><div class="mapmeta"><span class="lv">Lv ${l} · ${RANKS[l-1]}</span><span class="xpbar" role="img" aria-label="${S.xp} XP, ${xpPct(S.xp)}% of the way to the next level"><i style="width:${xpPct(S.xp)}%"></i></span><span>★ ${starTotal()}/18</span></div></div>
  <div class="world" id="world-map">${worldSvg()}
    ${STAGES.map((s,i)=>{const nd=NODES[i],done=S.cleared.includes(s.id),n=S.stars[s.id]||0;return `<button class="mnode${done?' done':''}${i===sel?' sel':''}" data-act="msel" data-i="${i}" style="left:${nd.x}%;top:${nd.y}%" aria-label="${i+1}. ${esc(s.name)} (${nd.zone})">${sprite(s.beast.spr)}<span class="mnum">${i+1}</span>${done?`<span class="mstars" aria-hidden="true">${starsTxt(n)}</span>`:''}</button>`}).join('')}
    <div class="mhero" id="mhero" aria-hidden="true" style="left:${hn.x}%;top:calc(${hn.y}% - 28px)">${sprite('owl')}</div>
  </div>
  <div class="mstrip" role="tablist" aria-label="Cases">${STAGES.map((s,i)=>{const done=S.cleared.includes(s.id),n=S.stars[s.id]||0;return `<button class="mpill${done?' done':''}${i===sel?' sel':''}" data-act="msel" data-i="${i}"><b>${i+1}${done?` ${'★'.repeat(n)}`:''}</b><span>${esc(NODES[i].zone)}</span></button>`}).join('')}</div>
  <div class="brief" id="map-brief">${briefHtml(sel)}</div>
  ${all?'<div class="row"><button class="btn primary" data-act="end"><span>See the answer chart</span></button></div>':''}</section>`;
}
function vPractice(){
  const canRapid=S.cleared.length>0||S.teach;
  const canEndless=S.cleared.length>=2||S.teach;
  const dt=dateKey(0),dDone=S.dailyToday&&S.dailyToday.date===dt;
  app.innerHTML=`<section class="practice"><div class="practice-head"><h2>Practice</h2><p class="small">Extra modes to test the rules outside the 6 real cases.</p></div>
  <div class="quest dailyq featured${dDone?' done':''}"><div class="qi">${sprite('owl')}</div><div class="qt"><b>Daily Docket</b><span>5 seeded cases, same puzzle for everyone today.</span><small>${dDone?`Today: ${S.dailyToday.score}/5 · Streak: ${S.dailyStreak||0}`:`Streak: ${S.dailyStreak||0} · Ready today`}</small></div>
    <button class="btn primary" data-act="daily"><span>${dDone?'Scorecard':'Play'}</span></button></div>
  <div class="practice-grid">
    <div class="quest rapidq${canRapid?' done':''}"><div class="qi">${sprite('medal')}</div><div class="qt"><b>Rapid Docket</b><span>A 60-second lightning round on cleared cases.</span><small>${canRapid?`Best score: ${S.rapidBest}`:'Clear 1 battle to unlock'}</small></div>
      ${canRapid?'<button class="btn primary" data-act="rapid"><span>Play</span></button>':''}</div>
    <div class="quest endlessq${canEndless?' done':''}"><div class="qi">${sprite('unsettled')}</div><div class="qt"><b>New Cases</b><span>3-heart survival on 24 fresh hypothetical cases.</span><small>${canEndless?`Best score: ${S.endlessBest||0}`:'Clear 2 battles to unlock'}</small></div>
      ${canEndless?'<button class="btn primary" data-act="endless"><span>Play</span></button>':''}</div>
  </div></section>`;
}
function preloadStageArt(id){
  const list=[`/assets/bg-${id}.webp`,...(CUTSCENES[id]||[]).map(c=>c.img).filter(Boolean)];
  list.forEach(src=>{const im=new Image();im.src=src});
}
function startStage(i){
  clearBattleTimers();
  const st=STAGES[i];if(!st)return;
  preloadStageArt(st.id);
  S.mapSel=i;
  Object.assign(S,{st:i,turn:0,line:0,hp:total(st),harm:0,phase:'intro',pick:null,msg:'',face:'owl',ok:false,order:null,hits:[],misses:0,turnStart:0,turnMiss:0,aiHit:false,boosted:false,cutOpts:[],hintParties:[],splitGuess:50,splitLocked:false,splitDone:false,splitAward:null,quickReady:false,quickSpent:0,quickSince:0,animating:false,shatteringMinion:false});
  go('battle');
}
function enterTurn(i,skipSplash){
  const st=STAGES[S.st],t=st.turns[i];
  Object.assign(S,{turn:i,phase:'turn',pick:null,hits:[],turnStart:performance.now(),turnMiss:0,boosted:false,cutOpts:[],hintParties:[],quickReady:false,quickSpent:0,quickSince:0,order:t.options?shuffle(t.options.map((o,k)=>k)):null});
  if(i===0&&!skipSplash)later(()=>showBossSplash(st,S.st));
  if(t.kind==='counter')later(()=>{SFX.objection();banner('LOOPHOLE!')});
  render();
}
function text(st,t){
  if(S.phase==='intro')return st.intro[S.line];
  if(S.phase==='turn')return {f:t.kind==='counter'?t.minion.spr:st.beast.spr,t:S.hits.length&&t.say2?t.say2:t.say};
  if(S.phase==='hint')return {f:'owl',t:t.hint};
  if(S.phase==='result')return {f:S.face,t:S.msg};
  if(S.phase==='split'){const sp=SPLITS[st.id];return{f:'owl',t:S.splitLocked?sp.explain:sp.prompt}}
  if(S.phase==='won')return {f:'owl',t:st.win};
  return {f:'owl',t:`The harm meter is full. The loss stays with ${st.victim}. When no one legally answers, the person who was hurt carries the cost. Try again?`};
}
function commands(st,t){
  const dis=S.animating?' disabled':'';
  if(S.phase==='intro')return (S.line>0?`<button class="btn ghost" data-act="prev-intro"${dis}><span>Back</span><kbd class="keycap">←</kbd></button>`:'')+`<button class="btn primary" data-act="next"${dis}><span>Next</span></button><button class="btn ghost" data-act="skip-intro"${dis}><span>Skip cutscene</span><kbd class="keycap">S</kbd></button>`;
  if(['hint','result'].includes(S.phase))return `<button class="btn primary" data-act="next"${dis}><span>Next</span></button>`;
  if(S.phase==='split'){
    const sp=SPLITS[st.id],lg=S.splitGuess,rg=100-lg;
    return `<div class="split-card" id="split-card">
      <div class="split-sides">
        <div class="split-side">${sprite(sp.left.role)}<div><b>${esc(sp.left.label)}</b><span class="split-pct" id="split-l-pct">${lg}%</span></div></div>
        <div class="split-side right"><div><b>${esc(sp.right.label)}</b><span class="split-pct" id="split-r-pct">${rg}%</span></div>${sprite(sp.right.role)}</div>
      </div>
      <div>
        <div class="split-bar-lbl">Your guess</div>
        <div class="split-bar"><div class="lfill" id="split-bar-l" style="width:${lg}%"></div></div>
      </div>
      ${!S.splitLocked?`<input type="range" id="split-range" class="split-range" min="0" max="100" step="1" value="${lg}" aria-label="Percentage of blame on ${esc(sp.left.label)}">
      <button class="btn primary" data-act="split-lock"><span>Lock in guess</span></button>`:`
      <div>
        <div class="split-bar-lbl">Real jury split (${sp.left.actual}% ${esc(sp.left.label)} · ${sp.right.actual}% ${esc(sp.right.label)})</div>
        <div class="split-bar actual"><div class="lfill" style="width:${sp.left.actual}%"></div></div>
      </div>
      <div class="split-res">${esc(S.splitAward.label)} +${S.splitAward.xp} XP</div>
      <button class="btn primary" data-act="split-next"><span>Continue battle</span></button>`}
    </div>`;
  }
  if(S.phase==='won')return `<button class="btn primary" data-act="verdict"${dis}><span>Read the verdict</span></button>`;
  if(S.phase==='lost')return '<button class="btn primary" data-act="retry"><span>Try again</span></button><button class="btn ghost" data-act="map"><span>Back to the map</span></button>';
  const qb='<div id="qbar-slot" style="grid-column:1/-1"></div>';
  const vBtn=(S.gauge>=100&&!S.boosted)?`<button class="btn verdict-btn" data-act="verdict-strike"${dis}><span class="v-icon">⚖</span><span><b>Precedent Strike</b><small>Cut a wrong choice, 2x XP, heal 1 harm</small></span><kbd class="keycap">V</kbd></button>`:(S.boosted?'<div class="vboost">⚖ Precedent Strike active: 2x XP on your next hit!</div>':'');
  const owl=`<button class="btn ghost" data-act="hint"${dis}>${sprite('owl')}<span>Ask the Owl</span><kbd class="keycap">H</kbd></button>`;
  const ev=`<button class="btn ghost" data-act="evidence"${dis}><span>Evidence</span><kbd class="keycap">E</kbd></button>`;
  if(t.options){
    const label=t.kind==='riddle'?'Pick the most accurate answer':'Pick the rule that breaks the Loophole';
    return qb+vBtn+`<p class="ask">${label}</p>`+S.order.map((i,idx)=>{const cut=S.cutOpts.includes(i);return `<button class="btn${cut?' cut':''}" data-act="counter" data-i="${i}" data-key="${idx+1}"${(dis||cut)?' disabled':''}><span>${esc(t.options[i].t)}</span><kbd class="keycap">${idx+1}</kbd></button>`}).join('')+owl+ev;
  }
  if(!S.pick)return qb+vBtn+'<p class="ask">Who answers?</p>'+st.party.map((p,idx)=>{const r=ROLES[roleOf(st,p)],hasHint=S.hintParties.length>0,cut=hasHint&&!S.hintParties.includes(p),hi=hasHint&&S.hintParties.includes(p);return `<button class="btn${cut?' cut':''}${hi?' hi':''}" data-act="pick" data-p="${p}" data-key="${idx+1}"${(dis||cut)?' disabled':''}>${sprite(roleOf(st,p))}<span><b>${esc(st.labels[p])}</b><small>${r.r}: ${r.g}</small></span><kbd class="keycap">${idx+1}</kbd></button>`}).join('')+owl+ev;
  return qb+vBtn+`<p class="ask">${esc(st.labels[S.pick])} answers with which claim?</p>`+(t.moves[S.pick]||[]).map((m,idx)=>{const cut=S.cutOpts.includes(m);return `<button class="btn${cut?' cut':''}" data-act="move" data-m="${m}" data-key="${idx+1}"${(dis||cut)?' disabled':''}><span><b>${MOVES[m].n}</b><small>${MOVES[m].g}</small></span><kbd class="keycap">${idx+1}</kbd></button>`}).join('')+ev+`<button class="btn ghost" data-act="back"${dis}><span>Back</span><kbd class="keycap">Esc</kbd></button>`;
}
function mountBattle(st){
  app.innerHTML=`<section class="battle" id="battle-root" data-st="${st.id}">
  <div class="sbar"><h2>${esc(st.name)}</h2><span>${esc(st.case)}</span></div>
  <div id="hud-slot"></div>
  <div class="theater" id="theater-wrap" data-cs=""><div class="cs-stage" id="cs-stage"></div><div class="cs-bar"><span class="cs-cap" id="cs-cap"></span><div class="cs-dots" id="cs-dots"></div></div></div>
  <div class="arena" id="arena" data-bg="${st.id}" data-heat="none" data-danger="0" hidden>
    <div class="arena-bg">${ARENAS[st.id]||''}</div>
    <div class="arena-back-fx" id="arena-back-fx" aria-hidden="true"></div>
    <div class="foes">
      <div class="foe main bob" id="foe-main">${sprite(st.beast.spr)}<span class="tag">${esc(st.beast.name)}</span><span class="pips" id="foe-pips"></span></div>
      <div id="foe-minion-slot" data-key=""></div>
    </div>
    <div class="party" id="party-slot">${st.party.map(p=>`<button type="button" class="mem" data-act="arena-pick" data-p="${p}" aria-label="Select ${esc(st.labels[p])} (${ROLES[roleOf(st,p)].r})" aria-pressed="false"><span class="mem-cur" aria-hidden="true">▼</span>${sprite(roleOf(st,p))}<span class="tag">${esc(st.labels[p])}</span><small>${ROLES[roleOf(st,p)].r}</small></button>`).join('')}</div>
    <div class="victim" id="victim-bar"><span>${esc(st.victim)}: harm</span><span class="meter"><i id="harm-fill" style="width:0%"></i></span><span id="harm-txt">0/${st.harmMax}</span></div>
    <div class="arena-fx" id="arena-fx" aria-hidden="true"></div>
  </div>
  <div class="box win" id="dlg-box" data-dlg=""><div class="face" id="face"></div><div class="dlg-txt"><p id="say" aria-hidden="true"></p><span class="more" id="dlg-more" hidden>▼</span></div></div>
  <div class="cmd" id="cmd-slot"></div></section>`;
}
function syncPartyArenaUI(st,t){
  const ar=document.getElementById('arena');if(!ar)return;
  const canPick=Boolean(S.screen==='battle'&&S.phase==='turn'&&t&&!t.options);
  const hasHint=S.hintParties.length>0;
  ar.querySelectorAll('.mem').forEach(el=>{
    const p=el.dataset.p;
    const isCut=canPick&&hasHint&&!S.hintParties.includes(p);
    const isPicked=canPick&&S.pick===p;
    const isHinted=canPick&&hasHint&&S.hintParties.includes(p);
    const isDim=canPick&&((Boolean(S.pick)&&S.pick!==p)||isCut);
    el.disabled=!canPick||isCut||S.animating;
    el.classList.toggle('can-pick',canPick&&!isCut&&!S.animating);
    el.classList.toggle('picked',isPicked);
    el.classList.toggle('hinted',isHinted&&!isPicked);
    el.classList.toggle('dimmed',isDim);
    el.setAttribute('aria-pressed',isPicked?'true':'false');
  });
}
function updateBattleCmdOnly(){
  const st=STAGES[S.st],t=st.turns[S.turn],slot=document.getElementById('cmd-slot');
  if(!slot||S.screen!=='battle')return;
  slot.innerHTML=commands(st,t);
  syncPartyArenaUI(st,t);
  renderQbar();
}
function vBattle(){
  const st=STAGES[S.st],t=st.turns[S.turn];
  let root=document.getElementById('battle-root');
  if(!root||root.dataset.st!==st.id){mountBattle(st);root=document.getElementById('battle-root')}
  const hudSlot=document.getElementById('hud-slot');
  if(hudSlot)hudSlot.innerHTML=hud();
  const thWrap=document.getElementById('theater-wrap'),ar=document.getElementById('arena');
  const inIntro=S.phase==='intro';
  if(thWrap)thWrap.hidden=!inIntro;
  if(ar)ar.hidden=inIntro;
  if(inIntro&&thWrap){
    const csKey=st.id+'|'+S.line;
    if(thWrap.dataset.cs!==csKey){
      thWrap.dataset.cs=csKey;
      const list=CUTSCENES[st.id]||[],panel=list[S.line]||list[0];
      const stageEl=document.getElementById('cs-stage'),capEl=document.getElementById('cs-cap'),dotsEl=document.getElementById('cs-dots');
      if(stageEl&&panel){
        stageEl.innerHTML=panel.img
          ?`<div class="cs-in"><img class="cs-img cs-pan" src="${panel.img}" alt="" decoding="async"><div class="cs-vig" aria-hidden="true"></div>${panel.stamp?`<div class="cs-badge${panel.stamp.pulse?' pulse':' cs-stamp'}">${esc(panel.stamp.text)}</div>`:''}</div>`
          :`<div class="cs-in" style="width:100%;height:100%">${panel.svg}</div>`;
        if(panel.sfx==='stamp')later(()=>SFX.stamp());
        if(panel.sfx==='alarm')later(()=>SFX.alarm());
      }
      if(capEl&&panel)capEl.textContent=panel.caption;
      if(dotsEl)dotsEl.innerHTML=list.map((_,i)=>`<button type="button" class="cs-dot${i===S.line?' on':''}" data-act="cs-goto" data-i="${i}" aria-label="Scene ${i+1} of ${list.length}" aria-current="${i===S.line?'step':'false'}"></button>`).join('');
    }
  }
  const max=total(st),pipsEl=document.getElementById('foe-pips');
  if(pipsEl){
    pipsEl.setAttribute('aria-label',`Harm Beast strength ${S.hp} of ${max}`);
    pipsEl.innerHTML=Array.from({length:max},(x,i)=>`<i class="${i<S.hp?'':'off'}"></i>`).join('');
  }
  const foeMain=document.getElementById('foe-main');
  const showMinion=Boolean(t&&t.kind==='counter'&&(S.phase==='turn'||S.phase==='hint'||(S.phase==='result'&&!S.ok)));
  if(foeMain){
    foeMain.classList.toggle('dead',S.phase==='won'&&!foeMain.classList.contains('collapsing'));
    foeMain.classList.toggle('stagger',S.hp<=0&&S.phase==='result');
    foeMain.classList.toggle('shielded',showMinion);
  }
  const mSlot=document.getElementById('foe-minion-slot');
  if(mSlot&&!S.shatteringMinion){
    const mKey=showMinion?(S.turn+':'+t.minion.name):'';
    if(mSlot.dataset.key!==mKey){
      mSlot.dataset.key=mKey;
      mSlot.innerHTML=showMinion?`<div class="foe minion bob slam-in" id="foe-minion">${sprite(t.minion.spr)}<span class="tag">${esc(t.minion.name)}</span></div>`:'';
    }
  }
  const hFill=document.getElementById('harm-fill'),hTxt=document.getElementById('harm-txt');
  if(hFill)hFill.style.width=(S.harm/st.harmMax*100)+'%';
  if(hTxt)hTxt.textContent=`${S.harm}/${st.harmMax}`;
  if(ar){
    ar.dataset.heat=S.combo>=5?'fever':S.combo>=3?'warm':'none';
    ar.dataset.danger=(S.harm>=st.harmMax-1&&S.phase!=='won')?'1':'0';
  }
  updateBattleCmdOnly();
  const o=text(st,t),dlg=document.getElementById('dlg-box');
  const dKey=`${S.st}|${S.phase}|${S.turn}|${S.line}|${S.hits.length}|${S.ok?1:0}|${S.splitLocked?1:0}|${o.f}|${o.t}`;
  if(dlg&&dlg.dataset.dlg!==dKey){
    dlg.dataset.dlg=dKey;
    document.getElementById('face').innerHTML=sprite(o.f);
    say(o.t,o.f);
  }
}
function finishTyping(s){
  clearInterval(tw);tw=0;
  const el=document.getElementById('say');if(el)el.textContent=s;
  const more=document.getElementById('dlg-more');
  if(more)more.hidden=!['intro','hint','result'].includes(S.phase);
  startQuickIfReady();
}
function say(s,face){
  const el=document.getElementById('say'),box=document.getElementById('dlg-box'),more=document.getElementById('dlg-more');
  if(!el)return;
  live.textContent=s;clearInterval(tw);tw=0;
  if(more)more.hidden=true;
  if(reduce){el.textContent=s;if(more)more.hidden=!['intro','hint','result'].includes(S.phase);startQuickIfReady();return}
  let i=0,k=0;el.textContent='';
  tw=setInterval(()=>{
    i+=3;k++;el.textContent=s.slice(0,i);
    if(k%3===0)SFX.voice(face);
    if(i>=s.length)finishTyping(s);
  },18);
  if(box)box.onclick=()=>{
    if(tw){finishTyping(s);return}
    if(['intro','hint','result'].includes(S.phase)&&!S.animating){SFX.blip();next()}
  };
}
function next(){
  if(S.animating)return;
  const st=STAGES[S.st],t=st.turns[S.turn];
  if(S.phase==='intro'){S.line++;if(S.line>=st.intro.length)enterTurn(0);else render();return}
  if(S.phase==='hint'){S.phase='turn';resumeQuick();render();return}
  if(S.phase==='result'){
    if(S.ok){
      if(t.kind==='answer'&&S.hits.length<(t.need||1)){
        S.phase='turn';S.pick=null;S.turnStart=performance.now();S.turnMiss=0;S.boosted=false;S.cutOpts=[];S.hintParties=[];S.quickReady=false;S.quickSpent=0;S.quickSince=0;render();return;
      }
      const sp=SPLITS[st.id];
      if(sp&&sp.afterTurn===S.turn&&!S.splitDone){
        S.phase='split';S.splitGuess=50;S.splitLocked=false;S.splitDone=true;S.splitAward=null;render();return;
      }
      if(S.turn+1>=st.turns.length){
        S.phase='won';
        const fm=document.getElementById('foe-main');
        if(!reduce&&fm){fm.classList.add('collapsing');S.animating=true;render();playBossCollapse(st)}
        else{later(()=>{SFX.win();confetti(80);banner('CASE CLOSED!')});render()}
      }else enterTurn(S.turn+1);
      return;
    }
    if(S.harm>=st.harmMax){S.phase='lost';later(()=>SFX.miss());render();return}
    S.phase='turn';S.pick=null;render();
  }
}
function choose(p,m){
  if(S.animating)return;
  const st=STAGES[S.st],t=st.turns[S.turn],rights=[].concat(t.right);
  const r=rights.find(x=>x.p===p&&x.m===m);
  if(r){
    const g=r.g||(r.p+':'+r.m);
    if(S.hits.includes(g)){S.ok=true;S.face='owl';S.msg='Already counted. Who else shares the blame?';S.phase='result';render();return}
    const rew=computeReward('hit');
    S.hits.push(g);S.ok=true;S.face=roleOf(st,p);S.msg='Effective! '+r.t;S.phase='result';
    playAttack({kind:'hit',p,m,beast:st.id,isKO:S.hp===1,first:rew.first,quick:rew.quick,boosted:rew.boosted,combo:rew.combo,xpGain:rew.xpGain,feverNow:rew.feverNow,gaugeFull:rew.gaugeFull,onImpact:()=>{
      S.hp--;SFX.hpTick();
      if(S.hp<=0){const fm=document.getElementById('foe-main');if(fm)fm.classList.add('stagger')}
      const pipsEl=document.getElementById('foe-pips');
      if(pipsEl){const max=total(st);pipsEl.setAttribute('aria-label',`Harm Beast strength ${S.hp} of ${max}`);pipsEl.innerHTML=Array.from({length:max},(x,i)=>`<i class="${i<S.hp?'':'off'}"></i>`).join('')}
      const ar=document.getElementById('arena');if(ar)ar.dataset.heat=S.combo>=5?'fever':S.combo>=3?'warm':'none';
      const hudSlot=document.getElementById('hud-slot');if(hudSlot)hudSlot.innerHTML=hud();
      syncMusic();
    }});
    render();
  }else{
    const imm=roleOf(st,p)==='ai';
    const broke=computePenalty();
    S.msg=t.wrong[p+':'+m]||t.wrong[p+':*']||(imm?`No effect! The AI is not a legal person, so it cannot be sued or made to pay. The blow passes through to ${st.victim}.`:'Miss. That claim does not fit these facts.');
    S.ok=false;S.face=imm?'ai':'owl';if(imm)S.aiHit=true;S.phase='result';
    playAttack({kind:imm?'immune':'miss',p,m,beast:st.id,brokeStreak:broke,onImpact:()=>{
      S.harm++;
      const hFill=document.getElementById('harm-fill'),hTxt=document.getElementById('harm-txt');
      if(hFill)hFill.style.width=(S.harm/st.harmMax*100)+'%';
      if(hTxt)hTxt.textContent=`${S.harm}/${st.harmMax}`;
      const ar=document.getElementById('arena');if(ar){ar.dataset.heat='none';ar.dataset.danger=(S.harm>=st.harmMax-1&&S.phase!=='won')?'1':'0'}
      const hudSlot=document.getElementById('hud-slot');if(hudSlot)hudSlot.innerHTML=hud();
      syncMusic();
    }});
    render();
  }
}
function counter(i){
  if(S.animating)return;
  const st=STAGES[S.st],t=st.turns[S.turn],o=t.options[i];
  if(o.ok){
    const k=t.kind==='counter'?'shatter':'hit';
    const rew=computeReward(k);
    S.ok=true;S.face='owl';S.msg=o.r;S.phase='result';
    if(t.kind==='counter'){S.loopholes++;if(S.loopholes>=5)award('breaker')}
    playAttack({kind:k,m:t.kind==='riddle'?'riddle':'shatter',minionSpr:t.minion?t.minion.spr:'',beast:st.id,isKO:S.hp===1,first:rew.first,quick:rew.quick,boosted:rew.boosted,combo:rew.combo,xpGain:rew.xpGain,feverNow:rew.feverNow,gaugeFull:rew.gaugeFull,onImpact:()=>{
      S.hp--;SFX.hpTick();
      if(S.hp<=0){const fm=document.getElementById('foe-main');if(fm)fm.classList.add('stagger')}
      const pipsEl=document.getElementById('foe-pips');
      if(pipsEl){const max=total(st);pipsEl.setAttribute('aria-label',`Harm Beast strength ${S.hp} of ${max}`);pipsEl.innerHTML=Array.from({length:max},(x,i)=>`<i class="${i<S.hp?'':'off'}"></i>`).join('')}
      const ar=document.getElementById('arena');if(ar)ar.dataset.heat=S.combo>=5?'fever':S.combo>=3?'warm':'none';
      const hudSlot=document.getElementById('hud-slot');if(hudSlot)hudSlot.innerHTML=hud();
      syncMusic();
    }});
    render();
  }else{
    const broke=computePenalty();
    S.ok=false;S.face=t.minion?t.minion.spr:'unsettled';S.msg=o.r;S.phase='result';
    playAttack({kind:'miss',beast:t.minion?t.minion.spr:st.id,brokeStreak:broke,onImpact:()=>{
      S.harm++;
      const hFill=document.getElementById('harm-fill'),hTxt=document.getElementById('harm-txt');
      if(hFill)hFill.style.width=(S.harm/st.harmMax*100)+'%';
      if(hTxt)hTxt.textContent=`${S.harm}/${st.harmMax}`;
      const ar=document.getElementById('arena');if(ar){ar.dataset.heat='none';ar.dataset.danger=(S.harm>=st.harmMax-1&&S.phase!=='won')?'1':'0'}
      const hudSlot=document.getElementById('hud-slot');if(hudSlot)hudSlot.innerHTML=hud();
      syncMusic();
    }});
    render();
  }
}
function lockSplit(){
  const st=STAGES[S.st],sp=SPLITS[st.id];if(!sp||S.splitLocked)return;
  S.splitLocked=true;
  const diff=Math.abs(S.splitGuess-sp.left.actual);
  let xp=40,gg=10,label='Surprising split!';
  if(diff<=10){xp=120;gg=25;label='Spot on!';SFX.crit();later(()=>confetti(40))}
  else if(diff<=20){xp=75;gg=15;label='Close call!';SFX.hit()}
  else{SFX.blip()}
  S.splitAward={label,xp,diff};
  S.gauge=Math.min(100,S.gauge+gg);
  gain(xp);save();
  later(()=>floatText(`+${xp} XP`,'xp','#split-card',-10));
  render();
}
function finish(){
  const st=STAGES[S.st];if(!S.cleared.includes(st.id))S.cleared.push(st.id);
  st.unlock.forEach(id=>{if(!S.codex.includes(id))S.codex.push(id)});
  const n=S.misses===0?3:S.misses<=1?2:1;S.lastStars=n;S.stars[st.id]=Math.max(S.stars[st.id]||0,n);S.bonus=n*50;S.whatifIdx=-1;
  award('first');if(n===3)award('flawless');if(!S.aiHit)award('botproof');
  if(STAGES.every(s=>S.cleared.includes(s.id)))award('docket');if(starTotal()>=18)award('slam');
  gain(S.bonus);save();go('verdict');
}
function vVerdict(){
  const st=STAGES[S.st],v=st.verdict,last=st.id==='unsettled',n=S.lastStars||1;
  const pending=['golem','wyvern','swarm','unsettled'].includes(st.id);
  const wList=(typeof WHATIFS!=='undefined'&&WHATIFS[st.id])||[];
  const wi=(S.whatifIdx>=0&&S.whatifIdx<wList.length)?S.whatifIdx:-1;
  const whatifHtml=wList.length?`<h3>Change one fact (discussion prompts)</h3>
    <div class="whatif-list">${wList.map((w,idx)=>`<button type="button" class="whatif-btn${wi===idx?' on':''}" data-act="whatif" data-i="${idx}" aria-expanded="${wi===idx}">${esc(w.q)}</button>`).join('')}</div>
    ${wi>=0?`<div class="whatif-ans"><b>Hypothetical shift:</b> ${esc(wList[wi].a)}</div>`:''}`:'';
  app.innerHTML=`<section class="verdict"><div class="scroll"><h2>${esc(v.title)}</h2>
  <div class="stars" role="img" aria-label="${n} of 3 stars">${[1,2,3].map(i=>`<span class="star${i<=n?' on':''}" style="animation-delay:${i*.28}s">★</span>`).join('')}</div>
  <p class="small">${esc(st.case)} · ${S.misses===0?'a flawless battle':S.misses+' miss'+(S.misses>1?'es':'')} · battle bonus +${S.bonus} XP</p>
  <h3>What really happened</h3>${v.what.map(p=>`<p>${esc(p)}</p>`).join('')}
  <h3>The rule to remember</h3><p class="rule">${esc(v.rule)}</p>
  ${whatifHtml}
  <h3>Status <span class="fresh-tag">As of Dec 2026${pending?' · Check for newer rulings':''}</span></h3><p>${esc(v.status)}</p>
  ${st.sources.length?`<h3>Sources</h3><ul>${st.sources.map(s=>`<li><a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)}</a></li>`).join('')}</ul>`:''}
  <h3>Codex unlocked</h3><p>${st.unlock.map(id=>esc(CODEX.find(c=>c.id===id).t)).join(', ')}</p></div>
  <div class="row">${last?'<button class="btn primary" data-act="end">See the answer chart</button><button class="btn ghost" data-act="map">Back to Quest Map</button>':'<button class="btn primary" data-act="map">Back to Quest Map</button>'}</div></section>`;
  later(()=>{for(let i=1;i<=n;i++)setTimeout(SFX.star,280*i)});
}
function resetPresenterTurn(turnIdx){
  const st=STAGES[S.st];if(!st)return;
  const rem=st.turns.slice(turnIdx).reduce((n,t)=>n+(t.need||1),0);
  Object.assign(S,{hp:rem,harm:0,misses:0,aiHit:false,splitDone:turnIdx>0,splitLocked:false,splitAward:null});
}
function printStudySheet(){
  const ps=document.getElementById('print-sheet');if(!ps)return;
  ps.innerHTML=`<div class="ps-doc">
    <header><h1>Who Answers? Study Sheet</h1><p>Jonathan Wong · WEMBA 51, LGST 6420 (Accountable AI) · Facts as of December 2026 · Not legal advice</p></header>
    <section><h2>1. Who Answers? (Answer Chart)</h2>
      <table class="ps-table"><thead><tr><th>Party</th><th>When They Answer</th><th>Examples</th></tr></thead>
      <tbody>${CHART.map(c=>`<tr><td><b>${esc(c.w)}</b></td><td>${esc(c.when)}</td><td>${esc(c.ex)}</td></tr>`).join('')}</tbody></table>
    </section>
    <section><h2>2. The 6 Real Cases</h2>
      ${STAGES.map((s,i)=>`<article class="ps-case"><h3>${i+1}. ${esc(s.name)} (${esc(s.case)})</h3><p><b>Rule:</b> ${esc(s.verdict.rule)}</p><p><b>Status:</b> ${esc(s.verdict.status)}</p></article>`).join('')}
    </section>
    <section><h2>3. Key Legal Terms</h2>
      <div class="ps-terms">${CODEX.map(c=>`<p><b>${esc(c.t)}:</b> ${esc(c.x)}</p>`).join('')}</div>
    </section>
  </div>`;
  try{window.print()}catch(e){}
}
function vCodex(){
  const tab=S.codexTab||'codex';
  const tabs=[['codex',`Terms (${S.codex.length}/${CODEX.length})`],['trophies',`Trophies (${S.badges.length}/${BADGES.length})`],['card','Advocate Card']];
  let body='';
  if(tab==='trophies'){
    body=`<div class="trophies">${BADGES.map(b=>`<div class="trophy${S.badges.includes(b.id)?'':' locked'}">${sprite('medal')}<b>${esc(b.t)}</b><span>${esc(b.x)}</span></div>`).join('')}</div>
    <div class="row"><button class="btn ghost" data-act="reset" id="reset-btn"><span>Reset progress</span></button></div>`;
  }else if(tab==='card'){
    body=`<div class="card-view">${cardHtml()}</div>`;
  }else{
    body=`<div class="codex-top"><p class="small">Plain-language legal terms. Clear battles to unlock more.</p><button class="btn ghost small-btn" data-act="print-sheet"><span>Print study sheet</span></button></div>
    <div class="entries">${CODEX.map(c=>S.codex.includes(c.id)?`<article class="entry"><h3>${esc(c.t)}</h3><p>${esc(c.x)}</p></article>`:'<article class="entry locked"><h3>???</h3><p>Clear more battles to unlock this entry.</p></article>').join('')}</div>`;
  }
  app.innerHTML=`<section class="codex"><h2>Codex</h2>
  <div class="subtabs" role="tablist" aria-label="Codex sections">${tabs.map(([id,label])=>`<button class="subtab${tab===id?' active':''}" data-act="ctab" data-tab="${id}" role="tab" aria-selected="${tab===id}">${esc(label)}</button>`).join('')}</div>
  ${body}</section>`;
}
function vEnd(){
  app.innerHTML=`<section class="end"><div class="win howbox"><div class="face">${sprite('owl')}</div><div><h2>The answer chart</h2><p>When AI causes harm, the law looks past the machine to the people and companies behind it. Here is who answers, and when.</p></div></div>
  <div class="chart" style="margin-top:14px">${CHART.map(c=>`<div class="crow${c.never?' never':''}">${sprite(c.r)}<div><b>${esc(c.w)}</b>${esc(c.when)}</div><div class="ex">${esc(c.ex)}</div></div>`).join('')}</div>
  <div class="scroll" style="margin-top:14px"><h3 style="margin-top:0">One more rule</h3><p>Contracts move costs between companies. They do not take away the rights of people who never signed them.</p>
  <h3>Credits</h3><p>Created by Jonathan Wong (WEMBA 51, LGST 6420 Accountable AI) with Claude and Antigravity. Facts checked against court records and news reports as of December 2026. Not legal advice.</p></div>
  <div class="row"><button class="btn primary" data-act="map">Back to Quest Map</button><button class="btn ghost" data-act="card"><span>Advocate Card</span></button></div></section>`;
  later(()=>confetti(60));
}
function curTheme(){return document.documentElement.dataset.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}
function setTheme(t){document.documentElement.dataset.theme=t;themeBtn.textContent=t==='dark'?'Day':'Night';themeBtn.setAttribute('aria-label','Switch to '+(t==='dark'?'day':'night'))}
try{const t=localStorage.getItem('wa-theme');setTheme(t||curTheme())}catch(e){setTheme(curTheme())}
soundUI();
document.addEventListener('input',e=>{
  if(e.target&&e.target.id==='split-range'){
    S.splitGuess=+e.target.value;
    const lp=document.getElementById('split-l-pct'),rp=document.getElementById('split-r-pct'),bf=document.getElementById('split-bar-l');
    if(lp)lp.textContent=S.splitGuess+'%';
    if(rp)rp.textContent=(100-S.splitGuess)+'%';
    if(bf)bf.style.width=S.splitGuess+'%';
  }
});
document.addEventListener('dblclick',e=>{
  const m=e.target.closest('.mnode');
  if(m&&S.screen==='map')startStage(+m.dataset.i);
});
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b||b.disabled)return;const a=b.dataset.act;
  if(S.animating&&['next','prev-intro','cs-goto','skip-intro','arena-pick','pick','back','move','counter','hint','evidence','verdict','verdict-strike','split-lock','split-next'].includes(a))return;
  if(!['sound','counter','move','rq','eq','dq','verdict-strike','split-lock','copy-card','png-card','copy-daily','copy-chal'].includes(a))SFX.blip();
  if(snd.on&&snd.music&&!mus)syncMusic();
  if(a==='home')go('title');else if(a==='map')go('map');else if(a==='practice')go('practice');else if(a==='how')go('how');else if(a==='codex'){S.codexTab=S.codexTab||'codex';go('codex')}else if(a==='ctab'){S.codexTab=b.dataset.tab||'codex';render()}else if(a==='end')go('end');else if(a==='card'){S.codexTab='card';go('codex')}
  else if(a==='theme'){const t=curTheme()==='dark'?'light':'dark';setTheme(t);try{localStorage.setItem('wa-theme',t)}catch(err){}}
  else if(a==='sound'){if(snd.on&&!snd.music){snd.music=true}else if(snd.on){snd.on=false;snd.music=false}else{snd.on=true}soundUI();if(snd.on)SFX.blip()}
  else if(a==='msel')updateMapSel(+b.dataset.i);
  else if(a==='stage')startStage(+b.dataset.i);
  else if(a==='rapid')go('rapid');
  else if(a==='rapidgo')rapidStart();
  else if(a==='rapid-rematch')rapidStart(R?R.chal:S.chal);
  else if(a==='rq')rapidAnswer(+b.dataset.i);
  else if(a==='rnext')rapidNext();
  else if(a==='endless')go('endless');
  else if(a==='endlessgo')endlessStart();
  else if(a==='endless-rematch')endlessStart(E?E.chal:S.chal);
  else if(a==='eq')endlessAnswer(+b.dataset.i);
  else if(a==='enext')endlessNext();
  else if(a==='daily')go('daily');
  else if(a==='dailygo')dailyStart(false);
  else if(a==='daily-practice')dailyStart(true);
  else if(a==='dq')dailyAnswer(+b.dataset.i);
  else if(a==='dnext')dailyNext();
  else if(a==='copy-daily')copyDaily();
  else if(a==='copy-chal')copyChal();
  else if(a==='accept-chal'){if(S.chal){S.chal.mode==='r'?rapidStart(S.chal):endlessStart(S.chal)}}
  else if(a==='copy-card')copyCard();
  else if(a==='png-card')downloadCardPng();
  else if(a==='whatif'){const idx=+b.dataset.i;S.whatifIdx=S.whatifIdx===idx?-1:idx;render()}
  else if(a==='print-sheet')printStudySheet();
  else if(a==='t-stage'){clearBattleTimers();const i=+b.dataset.i;startStage(i)}
  else if(a==='t-cutscene'){clearBattleTimers();resetPresenterTurn(0);S.phase='intro';S.line=0;S.screen='battle';render()}
  else if(a==='t-battle'){clearBattleTimers();resetPresenterTurn(0);S.screen='battle';enterTurn(0,true)}
  else if(a==='t-loophole'){clearBattleTimers();const idx=STAGES[S.st].turns.findIndex(t=>t.kind==='counter');if(idx>=0){resetPresenterTurn(idx);S.screen='battle';enterTurn(idx,true)}}
  else if(a==='t-split'){clearBattleTimers();if(SPLITS[STAGES[S.st].id]){if(S.hp<=0)resetPresenterTurn(0);S.screen='battle';S.phase='split';S.splitGuess=50;S.splitLocked=false;S.splitDone=true;S.splitAward=null;render()}}
  else if(a==='t-verdict'){const st=STAGES[S.st];S.lastStars=S.stars[st.id]||3;S.bonus=0;S.whatifIdx=-1;go('verdict')}
  else if(a==='t-exit'){S.teach=false;try{const u=new URL(location.href);u.searchParams.delete('teach');history.replaceState(null,'',u.pathname+u.search)}catch(err){}render()}
  else if(a==='next')next();
  else if(a==='prev-intro'){if(S.screen==='battle'&&S.phase==='intro'&&S.line>0){S.line--;render()}}
  else if(a==='cs-goto'){if(S.screen==='battle'&&S.phase==='intro'){const list=CUTSCENES[STAGES[S.st].id]||[];const idx=Math.max(0,Math.min(list.length-1,+b.dataset.i));if(idx!==S.line){S.line=idx;render()}}}
  else if(a==='skip-intro')enterTurn(0);
  else if(a==='arena-pick'){const st=STAGES[S.st],t=st&&st.turns[S.turn],p=b.dataset.p;if(S.screen==='battle'&&S.phase==='turn'&&t&&!t.options&&!S.animating){if(S.hintParties.length&&!S.hintParties.includes(p))return;S.pick=(S.pick===p)?null:p;render()}}
  else if(a==='pick'){S.pick=b.dataset.p;render()}
  else if(a==='back'){S.pick=null;render()}
  else if(a==='move')choose(S.pick,b.dataset.m);
  else if(a==='counter')counter(+b.dataset.i);
  else if(a==='hint'){pauseQuick();S.phase='hint';render()}
  else if(a==='evidence')openEvidence();
  else if(a==='close-ev')closeEvidence(true);
  else if(a==='verdict-strike')useVerdict();
  else if(a==='split-lock')lockSplit();
  else if(a==='split-next')enterTurn(S.turn+1);
  else if(a==='retry')startStage(S.st);
  else if(a==='verdict')finish();
  else if(a==='reset'){
    if(b.dataset.arm!=='1'){b.dataset.arm='1';b.querySelector('span').textContent='Tap again to confirm reset';setTimeout(()=>{if(b.isConnected){b.dataset.arm='0';b.querySelector('span').textContent='Reset progress'}},4000)}
    else{try{localStorage.removeItem('wa-save')}catch(err){}Object.assign(S,{xp:0,bestCombo:0,loopholes:0,quicks:0,rapidBest:0,endlessBest:0,dailyStreak:0,dailyLast:'',dailyToday:null,gauge:0,stars:{},badges:[],cleared:[],codex:['roles','ai-person'],mapSel:0,combo:0});go('title')}
  }
});
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(document.getElementById('ev-modal')){
    if(e.key==='Escape'||e.key==='e'||e.key==='E'){e.preventDefault();SFX.blip();closeEvidence(true)}
    return;
  }
  const spEl=document.getElementById('bsplash');
  if(spEl&&(e.key==='Enter'||e.key===' '||e.key==='Escape')){e.preventDefault();spEl.remove();return}
  if(S.animating)return;
  const ae=document.activeElement;
  if(ae&&ae.id==='split-range'&&(e.key==='ArrowLeft'||e.key==='ArrowRight'))return;
  if(S.screen==='battle'&&S.phase==='intro'){
    if(e.key==='ArrowLeft'&&S.line>0){e.preventDefault();SFX.blip();S.line--;render();return}
    if(e.key==='ArrowRight'){e.preventDefault();SFX.blip();next();return}
  }
  if(S.screen==='map'){
    if(e.key==='ArrowLeft'){e.preventDefault();SFX.blip();updateMapSel(S.mapSel-1,true);return}
    if(e.key==='ArrowRight'){e.preventDefault();SFX.blip();updateMapSel(S.mapSel+1,true);return}
    if(e.key>='1'&&e.key<='6'){e.preventDefault();SFX.blip();updateMapSel(+e.key-1,true);return}
  }
  if(e.key>='1'&&e.key<='5'){
    const btn=app.querySelector(`[data-key="${e.key}"]`);
    if(btn&&!btn.disabled){e.preventDefault();btn.click()}
    return;
  }
  if(e.key==='Enter'||e.key===' '){
    const lv=fxl.querySelector('.lvl');
    if(lv){e.preventDefault();lv.remove();return}
    if(tw&&S.screen==='battle'){
      e.preventDefault();
      const st=STAGES[S.st],t=st.turns[S.turn];
      finishTyping(text(st,t).t);
      return;
    }
    if(!ae||!['BUTTON','A','INPUT','TEXTAREA','SELECT'].includes(ae.tagName)){
      const p=app.querySelector('.btn.primary');
      if(p&&!p.disabled){e.preventDefault();p.click()}
    }
    return;
  }
  if(e.key==='Escape'||e.key==='Backspace'){
    if(S.screen==='battle'&&S.phase==='turn'&&S.pick){
      const bk=app.querySelector('[data-act="back"]');
      if(bk&&!bk.disabled){e.preventDefault();bk.click()}
    }
    return;
  }
  if(e.key==='s'||e.key==='S'){
    if(S.screen==='battle'&&S.phase==='intro'){
      const sk=app.querySelector('[data-act="skip-intro"]');
      if(sk&&!sk.disabled){e.preventDefault();sk.click()}
    }
    return;
  }
  if(e.key==='h'||e.key==='H'){
    if(S.screen==='battle'&&S.phase==='turn'){
      const h=app.querySelector('[data-act="hint"]');
      if(h&&!h.disabled){e.preventDefault();h.click()}
    }
    return;
  }
  if(e.key==='e'||e.key==='E'){
    if(S.screen==='battle'&&S.phase==='turn'){
      const ev=app.querySelector('[data-act="evidence"]');
      if(ev&&!ev.disabled){e.preventDefault();ev.click()}
    }
    return;
  }
  if(e.key==='v'||e.key==='V'){
    if(S.screen==='battle'&&S.phase==='turn'){
      const v=app.querySelector('[data-act="verdict-strike"]');
      if(v&&!v.disabled){e.preventDefault();v.click()}
    }
    return;
  }
  if(e.key==='m'||e.key==='M'){
    const s=document.getElementById('snd');
    if(s){e.preventDefault();s.click()}
  }
});
function checkParams(){
  try{
    const p=new URLSearchParams(location.search);
    if(p.get('teach')==='1'){S.teach=true;S.screen='map'}
    if(p.get('daily')==='1'){S.screen='daily';return}
    const c=p.get('c')||'';
    const m=/^(e|r)-([a-z0-9]{2,10})-(\d{1,3})$/.exec(c);
    if(m){S.chal={mode:m[1],seed:m[2],target:+m[3]};S.screen='chal'}
  }catch(e){}
}
const start=d=>{if(d&&d.screen)Object.assign(S,d);else checkParams();render()};
window.claude?.hot?.snapshot?.(()=>S);
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
