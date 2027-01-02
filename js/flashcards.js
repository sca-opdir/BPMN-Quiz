// Flashcard engine. Independent of the diagram and XML quizzes.
import {main,LV,esc,randomize,levelName,chips,loadJSON,loadError,goLanding} from './common.js';
import {flashVisual,flashArt} from './symboles-bpmn.js';
let FC_BANK=[];
const state={track:'flash',screen:'flashSetup'};
const FC={level:'all',category:'all',direction:'forward',length:'all',order:'shuffle',deck:[],index:0,flipped:false,seen:new Set(),ratings:{},screen:'setup'};
const FC_CATS=['Événements','Événements de bordure','Débuts de sous-processus événementiels','Activités','Passerelles','Connecteurs','Données','Participants et couloirs','Artefacts','Conversations','Chorégraphies'];
function flashFilter(){return FC_BANK.filter(q=>(FC.level==='all'||q.level===FC.level)&&(FC.category==='all'||q.category===FC.category))}
function flashSetup(){
 state.track='flash';state.screen='flashSetup';FC.screen='setup';main.className='wrap';
 const list=flashFilter();
 const levels=[['all','Tous les niveaux'],...LV.map(l=>[l.id,l.name])];
 const cats=[['all','Toutes les familles'],...FC_CATS.filter(c=>FC_BANK.some(q=>q.category===c&&(FC.level==='all'||FC.level===q.level))).map(c=>[c,c])];
 main.innerHTML='<div class="pathnav"><button class="secondary" id="backTracks">← Les parcours</button><span class="quiet">Entraînement</span></div><div class="hero"><div><p class="eyebrow">Cartes mémoire</p><h1>Retenez les symboles BPMN.</h1><p class="sub">Observez une carte, formulez votre réponse mentalement, puis retournez-la pour lire sa signification. Révisez ensuite les cartes qui vous posent problème.</p></div><div class="heroArt">'+flashArt()+'</div></div><section class="fc-settings"><div class="field"><label>Niveau</label><div class="chips">'+chips(levels,'fc-level',FC.level)+'</div></div><div class="field"><label for="fc-family">Famille de symboles</label><select id="fc-family" class="fc-select">'+cats.map(([id,l])=>'<option value="'+esc(id)+'" '+(id===FC.category?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></div><div class="field"><label>Sens de révision</label><div class="chips">'+chips([['forward','Symbole → signification'],['reverse','Signification → symbole']],'fc-direction',FC.direction)+'</div></div><div class="field"><label>Ordre</label><div class="chips">'+chips([['shuffle','Mélangé'],['ordered','Par thème']],'fc-order',FC.order)+'</div></div><div class="field"><label>Nombre de cartes</label><div class="chips">'+chips([[10,'10'],[20,'20'],['all','Toutes']],'fc-length',FC.length)+'</div></div></section><div class="actions"><span class="quiet">'+list.length+' cartes disponibles · '+FC_BANK.length+' au total</span><button class="primary" id="fc-start" '+(!list.length?'disabled':'')+'>Commencer l’entraînement →</button></div>';
 document.getElementById('backTracks').onclick=goLanding;
 main.querySelectorAll('[data-fc-level]').forEach(b=>b.onclick=()=>{FC.level=b.dataset.fcLevel;if(!flashFilter().length)FC.category='all';flashSetup();main.querySelector('[data-fc-level="'+FC.level+'"]').focus()});
 document.getElementById('fc-family').onchange=e=>{FC.category=e.target.value;flashSetup();document.getElementById('fc-family').focus()};
 main.querySelectorAll('[data-fc-direction]').forEach(b=>b.onclick=()=>{FC.direction=b.dataset.fcDirection;flashSetup();main.querySelector('[data-fc-direction="'+FC.direction+'"]').focus()});
 main.querySelectorAll('[data-fc-order]').forEach(b=>b.onclick=()=>{FC.order=b.dataset.fcOrder;flashSetup();main.querySelector('[data-fc-order="'+FC.order+'"]').focus()});
 main.querySelectorAll('[data-fc-length]').forEach(b=>b.onclick=()=>{FC.length=b.dataset.fcLength==='all'?'all':Number(b.dataset.fcLength);flashSetup();main.querySelector('[data-fc-length="'+FC.length+'"]').focus()});
 document.getElementById('fc-start').onclick=()=>flashBegin();
}
function flashBegin(retry=null){
 let list=[...(retry||flashFilter())];if(!list.length)return;
 if(FC.order==='shuffle')list=randomize(list);else list.sort((a,b)=>FC_CATS.indexOf(a.category)-FC_CATS.indexOf(b.category)||LV.findIndex(l=>l.id===a.level)-LV.findIndex(l=>l.id===b.level));
 FC.deck=retry||FC.length==='all'?list:list.slice(0,FC.length);
 FC.index=0;FC.flipped=false;FC.seen=new Set();FC.ratings={};flashView();window.scrollTo({top:0,behavior:'instant'});
}
function flashCounts(){return {known:FC.deck.filter(q=>FC.ratings[q.id]==='known').length,review:FC.deck.filter(q=>FC.ratings[q.id]==='review').length,unrated:FC.deck.filter(q=>!FC.ratings[q.id]).length}}
function flashFlip(){FC.flipped=!FC.flipped;if(FC.flipped)FC.seen.add(FC.deck[FC.index].id);flashView();document.getElementById('fc-card').focus({preventScroll:true})}
function flashMove(delta){
 if(FC.index+delta<0)return;
 if(FC.index+delta>=FC.deck.length){flashResult();return}
 FC.index+=delta;FC.flipped=false;flashView();document.getElementById('fc-card').focus({preventScroll:true});
}
function flashRate(value){if(!FC.flipped)return;FC.ratings[FC.deck[FC.index].id]=value;flashMove(1)}
function flashExit(){if(!confirm('Quitter cet entraînement ? Votre progression actuelle sera perdue.'))return;flashSetup();window.scrollTo({top:0,behavior:'instant'})}
function flashView(){
 state.screen='flash';FC.screen='cards';main.className='wrap quizwrap fc-wrap';
 const q=FC.deck[FC.index],n=FC.index+1,total=FC.deck.length,z=flashCounts(),reverse=FC.direction==='reverse',back=FC.flipped;
 const front=reverse?'<span class="fc-answer">'+esc(q.answer)+'</span><span class="fc-meaning">'+esc(q.explanation)+'</span>':'<span class="fc-symbol">'+flashVisual(q)+'</span>';
 const verso=reverse?'<span class="fc-symbol">'+flashVisual(q)+'</span><span class="fc-answer">'+esc(q.answer)+'</span>':'<span class="fc-symbol small">'+flashVisual(q)+'</span><span class="fc-answer">'+esc(q.answer)+'</span><span class="fc-meaning">'+esc(q.explanation)+'</span>';
 main.innerHTML='<div class="quizbar"><span class="pill">Entraînement · '+levelName(q.level)+'</span><strong>Carte '+n+' / '+total+'</strong><span class="quiet">'+FC.seen.size+' retournée'+(FC.seen.size===1?'':'s')+'</span></div><div class="progress" role="progressbar" aria-label="Cartes retournées" aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+FC.seen.size+'"><div style="width:'+(FC.seen.size/total*100)+'%"></div></div><div class="fc-session-stats"><span><b>'+z.known+'</b> connues</span><span><b>'+z.review+'</b> à revoir</span><span><b>'+z.unrated+'</b> non évaluées</span></div><button class="fc-card '+(back?'is-back':'')+'" id="fc-card" aria-label="'+(back?esc(q.answer+'. '+q.explanation+' Retourner au recto.'):reverse?esc(q.answer+'. '+q.explanation+' Retourner la carte pour voir le symbole.'):'Retourner la carte pour voir la réponse')+'" aria-pressed="'+back+'"><span class="fc-face">'+(back?'Verso · Réponse':'Recto · '+(reverse?'Imaginez le symbole':'Identifiez le symbole'))+'</span><span class="fc-inner">'+(back?verso:front)+'</span>'+(back?'<span class="fc-reference">'+esc(q.category)+' · BPMN 2.0.2 '+esc(q.ref||'')+'</span>':'')+'<span class="fc-turn">↻ '+(back?'Revoir le recto':'Cliquez ou appuyez pour retourner')+'</span></button>'+(back?'<div class="fc-rate"><button class="secondary fc-review" id="fc-review">À revoir</button><button class="primary" id="fc-known">✓ Je connaissais</button></div>':'<p class="quiet fc-note">Répondez mentalement avant de retourner la carte.</p>')+'<div class="fc-nav"><button class="secondary" id="fc-prev" '+(n===1?'disabled':'')+'>← Précédente</button><button class="secondary" id="fc-exit">Quitter</button><button class="secondary" id="fc-next">'+(n===total?'Voir le bilan':'Suivante →')+'</button></div><p class="quiet fc-keyboard">Clavier : espace pour retourner, ← et → pour naviguer.</p>'+(FC.ratings[q.id]?'<p class="quiet fc-note">Votre évaluation : '+(FC.ratings[q.id]==='known'?'connue':'à revoir')+'</p>':'');
 document.getElementById('fc-card').onclick=flashFlip;
 document.getElementById('fc-prev').onclick=()=>flashMove(-1);
 document.getElementById('fc-next').onclick=()=>flashMove(1);
 document.getElementById('fc-exit').onclick=flashExit;
 if(back){document.getElementById('fc-review').onclick=()=>flashRate('review');document.getElementById('fc-known').onclick=()=>flashRate('known')}
}
function flashResult(){
 state.screen='flashResult';FC.screen='result';main.className='wrap quizwrap';const z=flashCounts(),retry=FC.deck.filter(q=>FC.ratings[q.id]!=='known');
 main.innerHTML='<section class="resultHead"><p class="eyebrow">Entraînement · Bilan</p><h1>Série terminée</h1><div class="score">'+z.known+' / '+FC.deck.length+'</div><p class="sub" style="margin:auto">Cartes que vous avez déclarées connues.</p><div class="stats"><div class="stat"><b>'+z.known+'</b>Connues</div><div class="stat"><b>'+z.review+'</b>À revoir</div><div class="stat"><b>'+z.unrated+'</b>Non évaluées</div></div><p class="quiet">Ce bilan est fondé sur votre auto-évaluation et reste limité à cette série.</p><div class="actions" style="justify-content:center">'+(retry.length?'<button class="primary" id="fc-retry">Revoir les '+retry.length+' carte'+(retry.length===1?'':'s')+'</button>':'')+'<button class="secondary" id="fc-new">Nouvelle série</button></div></section>'+(retry.length?'<section class="review"><h2 class="sectionTitle">Cartes à revoir ou non évaluées</h2>'+retry.map(q=>'<details><summary><span>'+esc(q.answer)+'</span><span class="skiptext">'+(FC.ratings[q.id]==='review'?'À revoir':'Non évaluée')+'</span></summary><div class="rd"><div class="visual symbol">'+flashVisual(q)+'</div><p>'+esc(q.explanation)+'</p><p class="quiet">'+esc(q.ref||'')+'</p></div></details>').join('')+'</section>':'');
 if(retry.length)document.getElementById('fc-retry').onclick=()=>flashBegin(retry);
 document.getElementById('fc-new').onclick=flashSetup;
 window.scrollTo({top:0,behavior:'instant'});
}
document.addEventListener('keydown',e=>{
 if(state.screen!=='flash'||e.ctrlKey||e.metaKey||e.altKey||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;
 if(e.key==='ArrowLeft'){e.preventDefault();flashMove(-1)}
 else if(e.key==='ArrowRight'){e.preventDefault();flashMove(1)}
 else if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();flashFlip()}
});


export async function initFlash(){
 try{FC_BANK=await loadJSON('flashcards.json');flashSetup()}catch(e){loadError(e)}
}
document.getElementById('home').addEventListener('click',e=>{
 if(state.screen==='flash'&&!confirm('Quitter cette série ? Votre progression actuelle sera perdue.'))e.preventDefault();
});
export {FC,state,flashFilter,flashSetup,flashBegin,flashCounts,flashFlip,flashRate,flashMove,flashView,flashResult};
export const ready=initFlash();

// Confirm navigation away from an unfinished session.
document.querySelectorAll('.site-nav a').forEach(a=>a.addEventListener('click',e=>{
 if(state.screen==='flash'&&!confirm('Quitter cette série ? Votre progression actuelle sera perdue.'))e.preventDefault();
}));
