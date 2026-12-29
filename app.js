const features = [
  { id:'forward', name:'Forward growth', icon:'↗', start:0, cost:22, desc:'Bring the profile out of witness protection.' },
  { id:'jaw', name:'Jaw width', icon:'◖', start:0, cost:24, desc:'More width. Less question mark.' },
  { id:'definition', name:'Jaw definition', icon:'⌁', start:0, cost:25, desc:'Sharp enough to open mail.' },
  { id:'chin', name:'Chin projection', icon:'⌄', start:0, cost:23, desc:'A chin with a point of view.' },
  { id:'cheek', name:'Cheekbones', icon:'◇', start:0, cost:26, desc:'The cheekbones enter the room first.' },
  { id:'midface', name:'Midface ratio', icon:'↕', start:0, cost:28, desc:'Rebalance the face, not your portfolio.' },
  { id:'eyes', name:'Eye area', icon:'◉', start:0, cost:27, desc:'From startled to smoldering.' },
  { id:'tilt', name:'Canthal tilt', icon:'⌁', start:0, cost:30, desc:'A scientifically vague upward vibe.' },
  { id:'symmetry', name:'Facial symmetry', icon:'◐', start:0, cost:29, desc:'Left and right finally in the same group chat.' },
  { id:'nose', name:'Nose proportions', icon:'⌒', start:0, cost:24, desc:'A tasteful nose-to-face ratio.' },
  { id:'skin', name:'Skin quality', icon:'✧', start:0, cost:20, desc:'Porcelain mode: questionable science.' },
  { id:'hair', name:'Hairline', icon:'♧', start:0, cost:22, desc:'The follicles have been persuaded.' },
];
const defaults = { score:1, energy:10, coins:120, hits:0, hammer:0, hairstyle:0, view:'full', levels:Object.fromEntries(features.map(f=>[f.id,0])), sound:true };
let state = {...defaults, ...(JSON.parse(localStorage.getItem('bonkmaxxing-save')||'null')||{})};
state.levels = {...defaults.levels, ...(state.levels||{})};
const $ = (s)=>document.querySelector(s);
const $$ = (s)=>[...document.querySelectorAll(s)];
let toastTimer, rotation=0, dragging=false, previousX=0;
const hammers=[['THE STARTER BONKER','One bonk at a time.'],['THE GOLDEN RATIO','Hand-forged by a very confident intern.'],['THE COSMIC MALLET','Now with 40% more destiny.'],['THE PSL SCEPTER','The algorithm fears this one.'],['THE ASCENSION HAMMER','For legal reasons, still magic.']];
const hairstyles=['THE BEFORE','THE FLOP ERA','THE HERO SWEEP','THE FLOW ERA','THE ASTRAL CROWN'];
const unlocks=[{score:2,name:'THE GOLDEN RATIO',sub:'Reach 2.0 to unlock the gold hammer.',art:'✧'},{score:4,name:'THE HERO SWEEP',sub:'Reach 4.0 to unlock a fresh hairstyle.',art:'♧'},{score:6,name:'COSMIC MALLET',sub:'Reach 6.0 to unlock a new hammer.',art:'☄'},{score:8,name:'THE PSL SCEPTER',sub:'Reach 8.0 for suspiciously good cheekbones.',art:'✦'},{score:10,name:'ASCENDED BEING',sub:'Ultimate Gigachad. The lab has no notes.',art:'♛'}];
const scoreNames=['ABSOLUTE CREATURE','BELOW AVERAGE','UNFORTUNATE GENETICS','AVERAGE-ISH','NORMAL LOOKING','ABOVE AVERAGE','ATTRACTIVE','VERY ATTRACTIVE','MODEL TIER','ULTIMATE GIGACHAD'];
const npcLines=[['😬','MILO THE INTERN','“Oh... you’re brave for showing up.”'],['🙂','MILO THE INTERN','“Wait, the jaw is moving. Is that allowed?”'],['😯','DR. VIBE CHECK','“Your face has acquired a point of view.”'],['🤔','DR. VIBE CHECK','“I can see the ratio from here.”'],['😎','MILO THE INTERN','“You’re kind of... symmetrically fine?”'],['😍','THE RECEPTIONIST','“The cheekbones have their own badge.”'],['💅','THE RECEPTIONIST','“That glow is absolutely not lab-grade.”'],['🫡','THE LAB DIRECTOR','“We should study your profile. Respectfully.”'],['✨','THE LAB DIRECTOR','“A face card with unlimited funding.”'],['👑','THE ENTIRE LAB','“GIGACHAD DETECTED. Please sign this.”']];
function save(){localStorage.setItem('bonkmaxxing-save',JSON.stringify(state))}
function showToast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2100)}
function scoreTier(){return Math.max(0,Math.min(9,Math.floor(state.score)-1))}
function render(){
  const score=Math.min(10,state.score), tier=scoreTier();
  $('#score-label').textContent=score.toFixed(1);$('#score-title').textContent=scoreNames[tier];$('#meter-fill').style.width=`${score*10}%`;
  $('#energy').textContent=state.energy;$('#coins').textContent=state.coins.toLocaleString();$('#level').textContent=String(Math.max(1,Math.floor(score))).padStart(2,'0');
  $('#header-tier').textContent=score<2?'CREATURE ERA':score<4?'GOLDEN RATIO ERA':score<7?'MODEL ERA':score<10?'PSL ASCENSION':'ASCENDED BEING';
  $('#stage-label').textContent=score<2?'PRE-ASCENSION':score<5?'RATIO CALIBRATION':score<8?'MODEL PROTOCOL':'LEGENDARY FORM';
  $('#character-name').textContent=score<2?'THE BEFORE':score<5?'THE GLOW-UP WIP':score<8?'THE MAIN CHARACTER':'THE FINAL FORM';
  $('#character-sub').textContent=score<2?'A work in progress. A very rough one.':score<5?'The cheekbones are filing a status update.':score<8?'Somebody call the lighting department.':'The lab has run out of superlatives.';
  $('#npc-mood').textContent=npcLines[tier][0];$('#npc-name').textContent=npcLines[tier][1];$('#npc-reaction').textContent=npcLines[tier][2];
  $('#upgrade-count').textContent=`${Object.values(state.levels).reduce((a,b)=>a+b,0)} / 72`;
  $('#energy-bars').innerHTML=Array.from({length:10},(_,i)=>`<i class="${i<state.energy?'on':''}"></i>`).join('');
  const next=unlocks.find(u=>score<u.score)||unlocks.at(-1), previous=unlocks[unlocks.indexOf(next)-1]?.score||1;
  $('#unlock-name').textContent=score>=10?'ASCENDED BEING':next.name;$('#unlock-sub').textContent=score>=10?'Ultimate Gigachad. The lab has no notes.':next.sub;$('#unlock-art').textContent=next.art;$('#unlock-progress').style.width=`${Math.max(0,Math.min(100,(score-previous)/(next.score-previous)*100))}%`;
  const hammerIndex=Math.min(4,Math.floor((score-1)/2));state.hammer=hammerIndex;$('#hammer-name').textContent=hammers[hammerIndex][0];$('#hammer-description').textContent=hammers[hammerIndex][1];$('#hammer-level').textContent=`0${hammerIndex+1}`;
  $('#bonk-button').disabled=state.energy<1||score>=10;$('#bonk-button').style.opacity=state.energy<1||score>=10?'.55':'1';$('#bonk-button').innerHTML=score>=10?'<span class="bonk-star">✦</span><span>ASCENSION COMPLETE</span><small>MAXIMUM BEAUTY</small>':'<span class="bonk-star">✦</span><span>BONK MY FACE</span><small>−1 ENERGY</small><span class="button-arrow">↗</span>';
  const char=$('#character');
  const total=(id)=>Math.min(1,(state.levels[id]||0)/6);
  char.style.setProperty('--jaw',(.18+total('jaw')*.62+total('definition')*.5).toFixed(2));
  char.style.setProperty('--chin-size',(.2+total('chin')*.8).toFixed(2));char.style.setProperty('--cheek',(.12+total('cheek')*.9).toFixed(2));
  char.style.setProperty('--sym',(.18+total('symmetry')*.8).toFixed(2));char.style.setProperty('--nose-size',(1-total('nose')*.36).toFixed(2));
  char.style.setProperty('--eye-level',`${Math.round(total('eyes')*4-4)}px`);char.style.setProperty('--midface',(1.04-total('midface')*.14).toFixed(2));
  char.style.setProperty('--tilt',`${(state.levels.tilt||0)*-.9}deg`);char.style.setProperty('--facewidth',(.76+total('jaw')*.11).toFixed(2));
  char.style.setProperty('--forward',(state.levels.forward||0)*2);char.style.setProperty('--hair-grow',Math.max(.15,total('hair')).toFixed(2));
  char.style.setProperty('--face',total('skin')>.5?'#edb68d':'#d59469');
  document.documentElement.style.setProperty('--skin',total('skin'));
  const levelSum=Object.values(state.levels).reduce((a,b)=>a+b,0);
  $('#upgrade-list').innerHTML=features.map(f=>{const lv=state.levels[f.id]||0,cost=Math.floor(f.cost*Math.pow(1.48,lv));return `<button class="upgrade-item ${lv>=6?'maxed':''}" data-feature="${f.id}" ${state.coins<cost||lv>=6?'disabled':''} title="${f.desc}"><span class="upgrade-icon">${f.icon}</span><span class="upgrade-info"><span class="upgrade-name">${f.name}</span><span class="upgrade-level">${lv>=6?'MAX LEVEL':`LVL ${lv} · ${6-lv} LEFT`}</span></span><span class="upgrade-cost ${lv>=6?'free':''}">${lv>=6?'MAX':`¢${cost}`}</span></button>`}).join('');
  $$('.upgrade-item').forEach(button=>button.addEventListener('click',()=>upgrade(button.dataset.feature)));
  if(score>=10){$('#character').classList.add('ascended');$('#character-name').textContent='THE ULTIMATE GIGACHAD';}else $('#character').classList.remove('ascended');
  save();
}
function soundBonk(){if(!state.sound)return;try{const ctx=new AudioContext(),osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='triangle';osc.frequency.setValueAtTime(240,ctx.currentTime);osc.frequency.exponentialRampToValueAtTime(75,ctx.currentTime+.17);gain.gain.setValueAtTime(.13,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.22);osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.23);setTimeout(()=>ctx.close(),400)}catch{}}
function bonk(){if(state.energy<1){showToast('Out of energy — rest up, maxxer.');return}if(state.score>=10){showToast('The lab is at maximum capacity. You are the final form.');return}const old=Math.floor(state.score);state.energy--;state.hits++;state.score=Math.min(10,Math.round((state.score+.2)*10)/10);state.coins+=Math.max(8,Math.round(12+state.score*3));
  const candidates=features.filter(f=>(state.levels[f.id]||0)<6);const chosen=candidates[(state.hits-1)%candidates.length];if(chosen)state.levels[chosen.id]=(state.levels[chosen.id]||0)+1;
  const character=$('#character');character.classList.remove('bonk');void character.offsetWidth;character.classList.add('bonk');soundBonk();
  if(Math.floor(state.score)>old){const unlock=unlocks.find(u=>u.score===Math.floor(state.score));showToast(unlock?`NEW LOOK UNLOCKED: ${unlock.name}`:`RATING UP! ${scoreNames[Math.floor(state.score)-1]}`)}else showToast(`+${Math.max(8,Math.round(12+state.score*3))} glow coins · ${chosen?.name||'face harmony'} improved`);
  render();
}
function upgrade(id){const f=features.find(item=>item.id===id);if(!f)return;const lv=state.levels[id]||0;if(lv>=6)return;const cost=Math.floor(f.cost*Math.pow(1.48,lv));if(state.coins<cost){showToast(`Need ¢${cost-state.coins} more glow coins.`);return}state.coins-=cost;state.levels[id]=lv+1;state.score=Math.min(10,Math.round((state.score+.1)*10)/10);showToast(`${f.name.toUpperCase()} UPGRADED · +0.1 RATING`);render();}
$('#bonk-button').addEventListener('click',bonk);
$('#rest-button').addEventListener('click',()=>{if(state.energy>=10){showToast('Energy is already fully charged.');return}state.energy=Math.min(10,state.energy+1);render();showToast('+1 energy. Ready to bonk responsibly.');});
$$('.view-switch button').forEach(button=>button.addEventListener('click',()=>{state.view=button.dataset.view;$$('.view-switch button').forEach(b=>b.classList.toggle('active',b===button));$('.hero-card').classList.toggle('face-view',state.view==='face');save()}));
$('#compare-button').addEventListener('click',()=>{const hero=$('.hero-card');if(!hero.classList.contains('before-view')){hero.classList.add('before-view');const c=$('#character');c.style.setProperty('--jaw','.18');c.style.setProperty('--chin-size','.2');c.style.setProperty('--cheek','.12');c.style.setProperty('--sym','.18');c.style.setProperty('--nose-size','.92');showToast('BEFORE VIEW · the origin story.')}else{hero.classList.remove('before-view');render();showToast('AFTER VIEW · look at that jawline.')}});
$('#sound-toggle').addEventListener('click',e=>{state.sound=!state.sound;e.currentTarget.textContent=state.sound?'♫':'♩';e.currentTarget.classList.toggle('muted',!state.sound);save();showToast(state.sound?'Sound effects on.':'Sound effects muted.')});
$('#help-button').addEventListener('click',()=>$('#modal').classList.remove('hidden'));$('#modal-close').addEventListener('click',()=>$('#modal').classList.add('hidden'));$('#modal-start').addEventListener('click',()=>$('#modal').classList.add('hidden'));$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')$('#modal').classList.add('hidden')});
$('#rotate-button').addEventListener('click',()=>{rotation+=90;$('#character').style.setProperty('--rotate',`${rotation}deg`);});
const stage=$('#character-stage');stage.addEventListener('pointerdown',e=>{dragging=true;previousX=e.clientX;stage.setPointerCapture(e.pointerId)});stage.addEventListener('pointermove',e=>{if(!dragging)return;rotation+=(e.clientX-previousX)*.8;previousX=e.clientX;$('#character').style.setProperty('--rotate',`${rotation}deg`)});stage.addEventListener('pointerup',()=>dragging=false);stage.addEventListener('pointercancel',()=>dragging=false);
if(state.view==='face'){$('.hero-card').classList.add('face-view');$$('.view-switch button').forEach(b=>b.classList.toggle('active',b.dataset.view==='face'))}if(state.sound===false){$('#sound-toggle').textContent='♩';$('#sound-toggle').classList.add('muted')}
render();if(!sessionStorage.getItem('bonk-intro')){$('#modal').classList.remove('hidden');sessionStorage.setItem('bonk-intro','1')}
