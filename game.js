(() => {
'use strict';
const catalog=window.CHARACTERS;
const data=catalog.filter(c=>!c.retired);
const $=id=>document.getElementById(id);
const el=(tag,cls,content)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(content!==undefined)node.textContent=content;return node;};
const STORAGE='plot-twist-v1';
const defaultState=()=>({names:['Player 1','Player 2'],scores:[0,0],correct:[0,0],attempts:[0,0],player:0,solo:false,round:0,seen:[],history:[],skip:true,clueOnly:false,filters:{medium:'',series:'',role:'',gender:''},current:null,revealed:false,finalized:false,result:null,scoredPlayer:null});
let state=defaultState();
try {const stored=JSON.parse(localStorage.getItem(STORAGE));if(stored&&Array.isArray(stored.names)&&Array.isArray(stored.seen)&&stored.filters){state={...state,...stored};}}catch(e){}
if(state.mode==='random'){state.current=null;state.revealed=false;state.finalized=false;state.result=null;}
delete state.mode;
delete state.hint;
if(state.finalized&&state.scoredPlayer===null)state.scoredPlayer=state.player;
if(state.solo)state.player=0;
// Convert scores from the previous hint-based system to one point for each correct round.
state.scores=state.correct.map(n=>Number(n)||0);
state.history=state.history.map(entry=>({...entry,points:entry.got?1:0}));
const persist=()=>{try{localStorage.setItem(STORAGE,JSON.stringify(state));}catch(e){}};
const MENA_SPECIAL='mena-special';
const menaExcludedSeries=new Set([
  'The Simpsons','Star Wars',
  'Spirited Away','My Neighbor Totoro','Kiki’s Delivery Service','Howl’s Moving Castle','Princess Mononoke',
  // Older, less immediately recognizable picks for this curated party-game pool.
  'The Wire','Amélie',
  'Pulp Fiction','The Lord of the Rings','Terminator','One Piece','Saw',
  'Portal','Kingdom Hearts','Legally Blonde','My Hero Academia','Ratchet & Clank',
  'Edward Scissorhands','Family Guy','Hunter x Hunter','Adventure Time','Metal Gear','Code Geass',
  'A Christmas Carol','Animal Crossing','Anne of Green Gables','BoJack Horseman','Bolt','Bourne',
  'Don Quixote','E.T. the Extra-Terrestrial','Final Fantasy VII','Half-Life','Inuyasha','Kill Bill',
  'Matilda','The Marvelous Misadventures of Flapjack','Twenty Thousand Leagues Under the Seas'
]);
// Only the specified Attack on Titan character is excluded; Mortal Kombat is curated.
const menaMortalKombatKeep=new Set(['Scorpion','Sub-Zero','Raiden']);
const isMenaCharacter=c=>!c.retired
  && !menaExcludedSeries.has(c.series)
  && !(c.series==='Attack on Titan'&&c.name==='Historia Reiss')
  && (c.series!=='Mortal Kombat'||menaMortalKombatKeep.has(c.name)); // All Marvel characters are included.
const matchesMedium=(c,medium)=>!medium||(medium===MENA_SPECIAL?isMenaCharacter(c):c.medium===medium);
const mediaLabels={[MENA_SPECIAL]:'Mena’s special',Anime:'Anime',Animation:'Cartoons / animation',Games:'Video games',Comics:'Comics',Movie:'Movies',Book:'Books',TV:'TV shows'};
const unique=items=>[...new Set(items)].sort((a,b)=>a.localeCompare(b));
const byId=id=>catalog.find(c=>c.id===id);
const current=()=>byId(state.current);
function matching(except){return data.filter(c=>Object.entries(state.filters).every(([k,v])=>k===except||(k==='medium'?matchesMedium(c,v):!v||c[k]===v)));}
function eligible(){const match=matching();if(!state.skip)return match;const seen=new Set(state.seen);return match.filter(c=>!seen.has(c.id));}
function options(id,all,values,labels={}) {
  const s=$(id);s.replaceChildren();
  const opt=el('option','',all);opt.value='';s.append(opt);
  for(const v of values){const o=el('option','',labels[v]||v);o.value=v;s.append(o);}
  if(!values.includes(state.filters[id]))state.filters[id]='';
  s.value=state.filters[id];
}
function renderFilters(){
  options('medium','All media',[MENA_SPECIAL,...unique(data.map(c=>c.medium))],mediaLabels);
  options('series','All series',unique(data.filter(c=>matchesMedium(c,state.filters.medium)).map(c=>c.series)));
  options('role','Any role',unique(data.map(c=>c.role)));
  options('gender','Any gender',unique(data.map(c=>c.gender)));
  $('skip').checked=state.skip;
  const matches=matching(), used=new Set(state.seen), unseen=matches.filter(c=>!used.has(c.id)).length;
  $('matches').textContent=matches.length;
  $('remaining').textContent=state.skip?unseen+' unseen':matches.length+' available';
}
function renderScores(){
  const cards=$('scorecards');cards.replaceChildren();
  cards.classList.toggle('solo',state.solo);
  for(let i=0;i<(state.solo?1:2);i++){
    const active=i===state.player;
    const card=el('button','scorecard'+(active?' active':''));
    card.type='button';card.setAttribute('aria-pressed',String(active));
    const name=state.names[i]||'Player '+(i+1);
    card.title=name;
    card.setAttribute('aria-label',name+', '+state.scores[i]+(state.scores[i]===1?' point':' points')+(active?', selected':', select player'));
    card.addEventListener('click',()=>{
      if(state.player===i)return;
      state.player=i;render();
      cards.children[i].focus({preventScroll:true});
    });
    const avatar=el('span','avatar',name.trim().slice(0,1).toUpperCase());avatar.setAttribute('aria-hidden','true');
    const info=el('span','score-info');
    info.append(el('span','score-name',name),el('span','score-detail',active?'Playing':'Tap to select'));
    const score=el('span','score-value');
    score.append(el('strong','score-num',String(state.scores[i])),el('span','score-unit',state.scores[i]===1?'point':'points'));
    card.append(avatar,info,score);cards.append(card);
  }
  $('turns').textContent=state.round+' round'+(state.round===1?'':'s')+' played';
}
function renderHeading(title,sub,icon='?'){
  const box=$('cardheading');box.replaceChildren(el('h1','',title),el('p','',sub));document.querySelector('.mystery-icon span').textContent=icon;
}
function renderHints(){
  const c=current();const box=$('hints');box.replaceChildren();if(!c)return;
  const values=[mediaLabels[c.medium]||c.medium,c.role+' · '+c.gender,c.series,c.clue];
  const titles=['Medium','Role & gender','Series','Clue'];
  box.classList.toggle('clue-only',state.clueOnly);
  $('clue-toggle').setAttribute('aria-pressed',String(state.clueOnly));
  for(let i=state.clueOnly?3:0;i<4;i++){
    const row=el('div','hint-row open'+(i===3?' clue-row':''));
    row.append(el('div','hint-title',titles[i]),el('div','hint-content',values[i]));
    box.append(row);
  }
}
function btn(label,cls,fn){const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;}
function renderAnswer(){
  const c=current();const box=$('answer-box');box.replaceChildren();
  const won=state.result==='correct';
  const heading=el('div','answer-heading'),details=el('div','answer-details');
  details.append(el('div','answer-label',state.finalized?(won?'Correct!':'Round complete'):'The answer was'),el('h2','',c.name),el('p','',c.series+' · '+(mediaLabels[c.medium]||c.medium)));
  heading.append(details);
  if(!state.finalized||won){
    const chip=el('div','point-chip');chip.append(el('b','','1'),el('span','','POINT'));heading.append(chip);
  }
  box.append(heading);
  const actions=el('div','score-actions');
  if(state.finalized){
    box.append(el('p','',won?state.names[state.scoredPlayer??state.player]+' earned 1 point.':'No points this round.'));
    actions.append(btn('Next character','primary',next));
  }else{
    box.append(el('p','','Did '+state.names[state.player]+' guess correctly out loud?'));
    actions.append(btn('Got it!  +1 point','primary',()=>finalize(true)),btn('Nope','outline',()=>finalize(false)));
  }
  box.append(actions);
}
function renderEmpty(){
  renderHeading('Out of characters','Change the pool or clear used characters.','!');
  const b=$('empty-box');b.className='empty-box';b.replaceChildren();
  b.append(el('h2','',matching().length?'You’ve seen them all!':'No matching characters'),el('p','',matching().length?'You’ve used every character matching your filters.':'Try a broader franchise, role or medium.'));
  b.append(btn(matching().length?'Clear used characters':'Reset filters','primary',()=>{if(matching().length){state.seen=[];draw();}else{clearFilters();draw();}}));
  $('hint-options').hidden=true;$('hints').hidden=true;$('guess-controls').hidden=true;$('answer-box').hidden=true;b.hidden=false;
}
function render(){
  renderFilters();renderScores();
  const turn=$('turn');turn.replaceChildren(el('span','turn-dot'),document.createTextNode(state.names[state.player]+"'s turn"));
  turn.style.color=state.player===1?'var(--plum)':'var(--blue)';
  $('round').textContent='ROUND '+(state.round+(state.finalized?0:1));
  if(!current()){renderEmpty();persist();return;}
  $('empty-box').hidden=true;
  $('hint-options').hidden=false;
  $('hints').hidden=false;
  $('guess-controls').hidden=state.revealed;
  $('answer-box').hidden=!state.revealed;
  renderHeading(state.revealed?'Mystery solved!':'Mystery guest',state.revealed?'Check the answer and keep playing.':'Read the clues and make your guess.',state.revealed?'✓':'?');
  renderHints();
  if(state.revealed)renderAnswer();else $('answer-box').replaceChildren();
  persist();
}
function clearGuessFeedback(){
  $('guess-feedback').hidden=true;$('guess-feedback').textContent='';
  $('guess-input').removeAttribute('aria-invalid');
}
function clearGuess(){
  $('guess-input').value='';clearGuessFeedback();
}
const normalizeGuess=value=>String(value).normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]/gu,'');
function submitGuess(event){
  event.preventDefault();
  const c=current();if(!c||state.revealed||state.finalized)return;
  const input=$('guess-input');
  const guess=normalizeGuess(input.value);
  if(!guess){input.focus();return;}
  const accepted=[c.name,...(c.aliases||[])].map(normalizeGuess);
  if(accepted.includes(guess)){clearGuess();finalize(true);return;}
  $('guess-feedback').textContent='Not quite. Try again!';
  $('guess-feedback').hidden=false;
  input.setAttribute('aria-invalid','true');input.focus();input.select();
}
$('guess-controls').addEventListener('submit',submitGuess);
$('guess-input').addEventListener('input',clearGuessFeedback);
function draw(){
  clearGuess();
  const pool=eligible();
  state.current=pool.length?pool[Math.floor(Math.random()*pool.length)].id:null;
  if(state.current&&!state.seen.includes(state.current))state.seen.push(state.current);
  state.revealed=false;state.finalized=false;state.result=null;state.scoredPlayer=null;
  render();
}
function finalize(correct){
  if(state.finalized||!current())return;
  state.revealed=true;state.finalized=true;state.result=correct?'correct':'miss';state.scoredPlayer=state.player;
  state.attempts[state.player]++;state.round++;
  if(correct){state.scores[state.player]++;state.correct[state.player]++;}
  state.history.unshift({id:state.current,player:state.names[state.player],points:correct?1:0,got:correct,round:state.round});
  render();
}
function next(){draw();}
$('clue-toggle').addEventListener('click',()=>{
  state.clueOnly=!state.clueOnly;
  renderHints();
  persist();
});
$('show-answer').addEventListener('click',()=>{if(current()&&!state.revealed){clearGuess();state.revealed=true;render();}});
for(const id of ['medium','series','role','gender']){
  $(id).addEventListener('change',()=>{
    state.filters[id]=$(id).value;
    if(id==='medium')state.filters.series='';
    // Do not leave an excluded, unrevealed guest on screen when choosing Mena's special.
    const excludeCurrent=id==='medium'&&state.filters.medium===MENA_SPECIAL&&current()&&!state.revealed&&!isMenaCharacter(current());
    if(!current()||excludeCurrent)draw();else render();
  });
}
$('skip').addEventListener('change',()=>{state.skip=$('skip').checked;if(!current())draw();else render();});
function clearFilters(){state.filters={medium:'',series:'',role:'',gender:''};if(!current())draw();else render();}
$('clear').addEventListener('click',clearFilters);
let confirmAction=null;
function confirm(title,copy,action){$('confirm-title').textContent=title;$('confirm-copy').textContent=copy;confirmAction=action;$('confirm-dialog').showModal();}
$('confirm-yes').addEventListener('click',()=>{$('confirm-dialog').close();const fn=confirmAction;confirmAction=null;if(fn)fn();});
// Scores and round history are independent of the used-character pool.
function previouslyShown(){
  return [...new Set([...state.seen,...state.history.map(entry=>entry.id),state.current].filter(id=>byId(id)))];
}
function openRestart(){
  const n=previouslyShown().length;
  $('restart-seen-copy').textContent='Skip '+n+' previously shown character'+(n===1?'':'s')+'. Only unseen characters will appear.';
  $('restart-dialog').showModal();
}
function restartGame(keepSeen){
  const old=state;
  const seen=keepSeen?previouslyShown():[];
  $('restart-dialog').close();
  if($('history').open)$('history').close();
  state={...defaultState(),names:old.names,solo:old.solo,player:old.solo?0:old.player,skip:keepSeen?true:old.skip,seen,clueOnly:old.clueOnly,filters:old.filters};
  draw();
}
$('reset').addEventListener('click',openRestart);
$('history-clear').addEventListener('click',openRestart);
$('restart-keep').addEventListener('click',()=>restartGame(true));
$('restart-all').addEventListener('click',()=>restartGame(false));
$('shuffle-history').addEventListener('click',()=>confirm('Clear used characters?','The entire pool will be available again. Scores and round history will not change.',()=>{state.seen=current()?[state.current]:[];if(!current())draw();else render();}));
$('edit').addEventListener('click',()=>{$('p1').value=state.names[0];$('p2').value=state.names[1];$('solo').checked=state.solo;$('p2').disabled=state.solo;$('settings').showModal();});
$('solo').addEventListener('change',()=>{$('p2').disabled=$('solo').checked;});
$('saveplayers').addEventListener('click',()=>{state.names=[$('p1').value.trim()||'Player 1',$('p2').value.trim()||'Player 2'];state.solo=$('solo').checked;if(state.solo)state.player=0;$('settings').close();render();});
$('help').addEventListener('click',()=>$('instructions').showModal());
$('history-open').addEventListener('click',()=>{
 const h=$('history-list');h.replaceChildren();
 if(!state.history.length)h.append(el('p','','No completed rounds yet.'));
 for(const entry of state.history){const c=byId(entry.id);if(!c)continue;const line=el('div','history-item'),info=el('div');info.append(el('b','',c.name),el('small','','Round '+entry.round+' · '+entry.player+' · '+c.series));line.append(info,el('span',entry.got?'win':'miss',entry.got?'+1 point':'0 points'));h.append(line);}
 $('history').showModal();
});
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>$(b.dataset.close).close()));
$('total').textContent=data.length;$('franchises').textContent=unique(data.map(c=>c.series)).length;
// Older saves may still select a retired series or character.
if(state.filters.series&&!data.some(c=>matchesMedium(c,state.filters.medium)&&c.series===state.filters.series))state.filters.series='';
if(state.current&&current()&&(state.revealed||(!current().retired&&(state.filters.medium!==MENA_SPECIAL||isMenaCharacter(current())))))render();else draw();
})();
