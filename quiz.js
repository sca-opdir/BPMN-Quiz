// Shared quiz engine, used by both quiz pages.
// It loads only the question bank for the active page.
import {main,LV,esc,randomize,levelName,chips,codeBlock,answerText,loadJSON,loadError,goLanding} from './common.js';
import {picture,diagram,setProcessCases} from './symboles-bpmn.js';
let BANK=[];
const MODES=[['mixed','Mixte'],['qcm','QCM'],['reveal','Réponse à révéler'],['statements','Affirmations vraies / fausses'],['story','Descriptions de processus']];
const MODE_NAMES={qcm:'QCM · une réponse',reveal:'Réponse à révéler',statements:'Affirmations · plusieurs réponses',story:'Description · une réponse'};
const CONTENTS=[['all','Tout'],['symbols','Symboles'],['diagrams','Fragments de diagrammes'],['concepts','Notions'],['processes','Processus complets']];
const state={track:document.body.dataset.track,level:'beginner',mode:'mixed',content:'all',length:10,deck:[],index:0,records:[],status:null,screen:'home'};
const XML_CONTENTS=[['all','Tout'],['mapping','Symboles ↔ XML'],['reading','Lecture du XML'],['analysis','Analyse de code'],['diagnostic','Diagnostic']];
const XML_DESCS=['Reconnaître les balises essentielles, les identifiants et les flux.','Lire les événements, références, conditions et propriétés graphiques.','Analyser les appels, exceptions, références externes et comportements avancés.'];
function belongs(q){return (q.track||'diagram')===state.track}
function deckCount(level){return BANK.filter(q=>belongs(q)&&q.level===level).length}
function trackName(){return state.track==='xml'?'XML BPMN':'Diagrammes BPMN'}
function filtered(){return BANK.filter(q=>belongs(q)&&q.level===state.level&&(state.mode==='mixed'||(['qcm','reveal'].includes(state.mode)?!q.kind:q.kind===state.mode))&&(state.content==='all'||(state.track==='xml'?(state.content==='mapping'&&q.category==='Correspondances')||(state.content==='reading'&&!q.kind&&q.category!=='Correspondances'&&q.category!=='Diagnostic')||(state.content==='analysis'&&!!q.kind)||(state.content==='diagnostic'&&q.category==='Diagnostic'):(state.content==='symbols'&&q.visual&&!['diagram','process'].includes(q.visual[0]))||(state.content==='diagrams'&&q.visual?.[0]==='diagram')||(state.content==='concepts'&&!q.visual)||(state.content==='processes'&&q.visual?.[0]==='process'))))}
function solutionVisual(q){return q.solutionVisual?'<div class="solution-v"><p class="quiet">Symbole illustratif correspondant</p><div class="visual symbol">'+picture(q.solutionVisual)+'</div></div>':''}
function homeView(){
 if(!state.track){goLanding();return}
 state.screen='home';main.className='wrap';
 const count=filtered().length,xml=state.track==='xml',special=xml?'analysis':'processes';
 main.innerHTML='<div class="pathnav"><button class="secondary" id="backTracks">← Les parcours</button><span class="quiet">'+trackName()+'</span></div><div class="hero"><div><p class="eyebrow">BPMN 2.0.2</p><h1>'+trackName()+'</h1><p class="sub">'+(xml?'Identifiez les balises, reliez le code aux symboles et interprétez les propriétés invisibles dans le graphique.':'Reconnaissez les symboles, interprétez les flux et analysez des processus complets.')+'</p></div><div class="heroArt">'+(xml?codeBlock('<bpmn:callActivity id="C"\n  calledElement="Controle"/>'):diagram(['diagram','xor']).replace('Contrôle A','Vérifier').replace('Contrôle B','Corriger'))+'</div></div><h2 class="sectionTitle">Choisissez votre niveau</h2><div class="levels">'+LV.map((l,i)=>'<button class="level" data-level="'+l.id+'" aria-pressed="'+(state.level===l.id)+'"><span class="bars" aria-hidden="true">'+[0,1,2].map(k=>'<i class="'+(k<=i?'on':'')+'"></i>').join('')+'</span><strong>'+l.name+'</strong><small>'+esc(xml?XML_DESCS[i]:l.desc)+'</small><em>'+deckCount(l.id)+' questions disponibles</em></button>').join('')+'</div><div class="settings"><div class="field"><label>Mode de réponse</label><div class="chips">'+chips(MODES,'mode',state.mode)+'</div></div><div class="field"><label>Contenu</label><div class="chips">'+chips(xml?XML_CONTENTS:CONTENTS,'content',state.content)+'</div></div><div class="field"><label>Nombre de questions</label><div class="chips">'+chips([[10,'10'],[20,'20'],['all','Toutes']],'length',state.length)+'</div></div></div>'+(xml?'<p class="quiet">Les extraits XML sont pédagogiques : déclarations de namespaces, éléments voisins et paramètres d’exécution peuvent être omis hors du contexte de la question.</p>':'')+'<div class="actions"><span class="quiet">'+count+' questions disponibles pour cette sélection · '+BANK.filter(belongs).length+' dans ce parcours</span><button class="primary" id="start" '+(!count?'disabled':'')+'>Commencer le quiz →</button></div>';
 document.getElementById('backTracks').onclick=goLanding;
 main.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{state.level=b.dataset.level;homeView();main.querySelector('[data-level="'+state.level+'"]').focus()});
 main.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{state.mode=b.dataset.mode;if(['statements','story'].includes(state.mode))state.content=special;else if(['qcm','reveal'].includes(state.mode)&&state.content===special)state.content='all';homeView();main.querySelector('[data-mode="'+state.mode+'"]').focus()});
 main.querySelectorAll('[data-content]').forEach(b=>b.onclick=()=>{state.content=b.dataset.content;if((state.content===special&&['qcm','reveal'].includes(state.mode))||(state.content!==special&&state.content!=='all'&&['statements','story'].includes(state.mode)))state.mode='mixed';homeView();main.querySelector('[data-content="'+state.content+'"]').focus()});
 main.querySelectorAll('[data-length]').forEach(b=>b.onclick=()=>{let n=b.dataset.length;state.length=n==='all'?'all':Number(n);homeView();main.querySelector('[data-length="'+n+'"]').focus()});
 document.getElementById('start').onclick=()=>begin();
}
function begin(retry=null){
 let list=randomize(retry||filtered()),count=retry||state.length==='all'?list.length:Math.min(state.length,list.length);if(!count)return;
 if(!retry&&state.mode==='mixed'){
  let picked=[];const add=(predicate)=>{if(picked.length>=count)return;const candidate=list.find(q=>!picked.includes(q)&&predicate(q)&&(!q.kind||!picked.some(p=>(p.title||p.visual?.[1])===(q.title||q.visual?.[1])&&p.kind)))||list.find(q=>!picked.includes(q)&&predicate(q));if(candidate)picked.push(candidate)};
  add(q=>q.kind==='statements');add(q=>q.kind==='story');
  add(q=>!q.kind&&q.visual&&q.visual[0]!=='diagram');add(q=>!q.kind&&q.visual?.[0]==='diagram');if(state.track==='xml'){add(q=>!q.kind&&q.xml&&q.category==='Correspondances');add(q=>q.category==='Diagnostic');add(q=>!q.kind&&q.category!=='Correspondances')}add(q=>!q.kind);
  for(const q of list){if(picked.length>=count)break;if(!picked.includes(q)&&(!q.kind||!picked.some(p=>p.kind&&(p.title||p.visual?.[1])===(q.title||q.visual?.[1]))))picked.push(q)}
  for(const q of list){if(picked.length>=count)break;if(!picked.includes(q))picked.push(q)}
  list=randomize(picked);
 }
 let oldCount=list.slice(0,count).filter(q=>!q.kind).length,modes=randomize(Array.from({length:oldCount},(_,i)=>i%2===0?'qcm':'reveal')),j=0;
 state.deck=list.slice(0,count).map(q=>({...q,mode:q.kind||(state.mode==='mixed'?modes[j++]:['qcm','reveal'].includes(state.mode)?state.mode:'qcm'),options:randomize(q.kind?q.choices:[q.answer,...q.wrong])}));
 state.index=0;state.records=[];state.status=null;questionView();window.scrollTo({top:0,behavior:'instant'});
}
function isCorrect(q,selected){return q.kind==='statements'?q.options.every(o=>o.correct===selected.includes(o.text)):q.kind==='story'?q.options.find(o=>o.text===selected)?.correct===true:selected===q.answer}
function correctionList(q,selected,skipped=false){
 if(!q.kind)return '';
 return '<div class="correction-list">'+q.options.map(o=>{
  const userTrue=q.kind==='statements'&&Array.isArray(selected)&&selected.includes(o.text);
  const selectedHere=q.kind==='story'&&selected===o.text;
  const match=q.kind==='statements'?userTrue===o.correct:!selectedHere||o.correct;
  return '<div class="correction-item '+(!skipped&&!match?'misclassified':'')+'"><span class="truth '+(o.correct?'yes':'no')+'">'+(q.kind==='statements'?(o.correct?'Vrai':'Faux'):(o.correct?'Description correcte':'Description incorrecte'))+'</span>'+(!skipped&&q.kind==='statements'?'<span class="choice-status">'+(match?'✓':'✗')+' Votre choix : '+(userTrue?'vrai':'faux')+'</span>':!skipped&&selectedHere?'<span class="choice-status">Votre choix</span>':'')+'<p><strong>'+esc(o.text)+'</strong></p><p>'+esc(o.why)+'</p></div>';
 }).join('')+'</div>';
}
function questionView(){
 state.screen='quiz';let q=state.deck[state.index],n=state.index+1,total=state.deck.length,z=state.status,done=z?.graded,shown=z?.shown,full=!!q.kind||q.track==='xml';
 main.className='wrap quizwrap'+(full?' fullQuiz':'');
 const correct=state.records.filter(r=>r.ok===true).length;
 let answers='';
 if(q.kind==='statements'){
  if(!done)answers='<p class="instructions">Cochez toutes les affirmations vraies. Les affirmations non cochées seront considérées comme fausses.</p><div class="answers" role="group" aria-labelledby="qtitle">'+q.options.map((o,i)=>'<label class="option check-option"><input type="checkbox" data-statement="'+i+'"><span>'+esc(o.text)+'</span></label>').join('')+'</div><div class="validate-row"><button class="primary" id="validate">Valider mes choix</button><span class="quiet">Un point si toutes les affirmations sont bien classées.</span></div>';
  else answers=correctionList(q,z.selected,z.skipped);
 }else if(q.kind==='story'||q.mode==='qcm'){
  if(q.kind==='story')answers+='<p class="instructions">'+(q.track==='xml'?'Choisissez la seule description compatible avec le code affiché.':'Choisissez le seul texte qui décrit correctement le déroulement du début à la fin, y compris les variantes du processus.')+'</p>';
  answers+='<div class="answers" role="group" aria-labelledby="qtitle">'+q.options.map((o,i)=>{let opt=q.kind?o.text:o,good=q.kind?o.correct:opt===q.answer;return '<button class="option '+(done&&good?'correct':done&&opt===z?.selected?'wrong':'')+'" data-choice="'+i+'" '+(done?'disabled':'')+'><span class="key">'+String.fromCharCode(65+i)+'</span>'+answerText(opt)+'</button>'}).join('')+'</div>';
 }else if(!shown)answers='<p class="quiet">Formulez votre réponse mentalement, puis comparez-la à la correction.</p><button class="primary" id="reveal">Afficher la réponse</button>';
 let feedback='';
 if(shown||done){
  let heading=q.mode==='reveal'?'Réponse':z.skipped?'Correction':z.ok?'Bonne réponse !':'Réponse incorrecte';
  let body=q.kind==='statements'?(z.skipped?'Les affirmations sont corrigées ci-dessus.':q.options.filter(o=>o.correct===z.selected.includes(o.text)).length+' / '+q.options.length+' affirmations correctement classées. '+(z.ok?'1 point.':'0 point : toutes les affirmations doivent être correctement classées.')):q.kind==='story'?(q.track==='xml'?'Une seule description respecte le code affiché. Examinez les justifications ci-dessous.':'Une seule description respecte l’ensemble du diagramme. Examinez les justifications ci-dessous.'):'';
  feedback='<div class="feedback '+(done&&z.ok===false?'bad':'')+'" aria-live="polite"><h3>'+heading+'</h3>'+(q.kind?'<p>'+esc(body)+'</p>':'<div class="answer-value">'+answerText(q.answer)+'</div><p>'+esc(q.explanation)+'</p>')+'<p class="citation">BPMN 2.0.2 · '+esc(q.ref||'Notation des processus')+'</p></div>'+(q.kind==='story'?correctionList(q,z.selected,z.skipped):'')+solutionVisual(q);
 }
 main.innerHTML='<div class="quizbar"><span class="pill">'+trackName()+' · '+levelName(state.level)+'</span><strong>Question '+n+' / '+total+'</strong><span class="quiet">'+correct+' correcte'+(correct===1?'':'s')+'</span></div><div class="progress" role="progressbar" aria-label="Progression" aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+(state.index+(done?1:0))+'"><div style="width:'+((state.index+(done?1:0))/total*100)+'%"></div></div><section class="questionCard"><div class="meta"><span class="tag">'+esc(q.category)+'</span><span class="tag">'+MODE_NAMES[q.mode]+'</span></div><h2 id="qtitle" tabindex="-1">'+esc(q.prompt)+'</h2>'+(q.title?'<h3 class="process-title">'+esc(q.title)+'</h3>':'')+(q.xml?codeBlock(q.xml):'')+(q.visual?'<div class="visual '+(q.visual[0]==='process'?'diagram full-process':q.visual[0]==='diagram'?'diagram':'symbol')+'">'+picture(q.visual)+'</div>'+(q.visual[0]!=='event'&&['diagram','process'].includes(q.visual[0])?'<p class="scrollhint">Faites défiler le diagramme horizontalement si nécessaire.</p>':''):'')+answers+feedback+(q.mode==='reveal'&&shown&&!done?'<div class="selfeval"><button id="known" class="primary">✓ Je connaissais la réponse</button><button id="unknown" class="secondary">À revoir</button></div>':'')+'<div class="nextbar"><button class="secondary" id="exit">Quitter</button>'+(done?'<button id="next" class="primary">'+(n===total?'Voir le bilan':'Question suivante')+' →</button>':!shown?'<button class="secondary" id="skip">Passer</button>':'')+'</div></section>';
 main.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>choose(Number(b.dataset.choice)));
 const validate=document.getElementById('validate');if(validate)validate.onclick=()=>{const selected=Array.from(main.querySelectorAll('[data-statement]:checked'),b=>q.options[Number(b.dataset.statement)].text);grade(isCorrect(q,selected),selected)};
 const reveal=document.getElementById('reveal');if(reveal)reveal.onclick=()=>{state.status={shown:true,graded:false};questionView();document.getElementById('known').focus()};
 const known=document.getElementById('known');if(known)known.onclick=()=>grade(true,'Auto-évaluation : connue');
 const unknown=document.getElementById('unknown');if(unknown)unknown.onclick=()=>grade(false,'Auto-évaluation : à revoir');
 const skip=document.getElementById('skip');if(skip)skip.onclick=()=>grade(null,'Passée',true);
 const next=document.getElementById('next');if(next)next.onclick=advance;
 document.getElementById('exit').onclick=goHome;
}
function choose(i){const q=state.deck[state.index];if(state.status?.graded||!['story','qcm'].includes(q.mode)||q.options[i]===undefined)return;let selected=q.kind?q.options[i].text:q.options[i];grade(isCorrect(q,selected),selected)}
function grade(ok,selected,skipped=false){if(state.status?.graded)return;let q=state.deck[state.index];state.status={shown:true,graded:true,ok,selected,skipped};state.records.push({q,ok,selected,skipped});questionView();document.getElementById('next').focus()}
function advance(){if(!state.status?.graded)return;if(state.index+1===state.deck.length){resultView();return}state.index++;state.status=null;questionView();document.getElementById('qtitle').focus();window.scrollTo({top:0,behavior:'instant'})}
function resultView(){
 state.screen='result';main.className='wrap quizwrap fullQuiz';let correct=state.records.filter(r=>r.ok===true).length,errors=state.records.filter(r=>r.ok===false).length,skips=state.records.filter(r=>r.skipped).length,total=state.deck.length,pct=Math.round(correct/total*100),retry=state.records.filter(r=>r.ok!==true).map(r=>BANK.find(q=>q.id===r.q.id));
 main.innerHTML='<section class="resultHead"><p class="eyebrow">'+trackName()+' · '+levelName(state.level)+' · Bilan</p><h1>Quiz terminé</h1><div class="score">'+pct+' %</div><p class="sub" style="margin:auto">'+correct+' bonne'+(correct===1?'':'s')+' réponse'+(correct===1?'':'s')+' sur '+total+'.</p><div class="stats"><div class="stat"><b>'+correct+'</b>Correctes</div><div class="stat"><b>'+errors+'</b>À revoir</div><div class="stat"><b>'+skips+'</b>Passées</div></div><p class="quiet">Les réponses révélées sont comptées selon votre auto-évaluation. Les affirmations rapportent un point si toutes sont correctement classées.</p><div class="actions" style="justify-content:center"><button class="primary" id="new">Nouvelle série</button>'+(retry.length?'<button class="secondary" id="retry">Revoir les '+retry.length+' question'+(retry.length===1?'':'s')+'</button>':'')+'</div></section><section class="review"><h2 class="sectionTitle">Correction détaillée</h2>'+state.records.map((r,i)=>'<details '+(r.ok===true?'':'open')+'><summary><span>'+(i+1)+'. '+esc(r.q.kind?r.q.title+' — '+MODE_NAMES[r.q.mode]:r.q.track==='xml'?r.q.prompt:r.q.answer)+'</span><span class="'+(r.ok===true?'oktxt':r.skipped?'skiptext':'badtxt')+'">'+(r.ok===true?'Correcte':r.skipped?'Passée':'À revoir')+'</span></summary><div class="rd"><p>'+esc(r.q.prompt)+'</p>'+(r.q.xml?codeBlock(r.q.xml):'')+(r.q.visual?'<div class="visual '+(r.q.kind?'diagram full-process':r.q.visual[0]==='diagram'?'diagram':'symbol')+'">'+picture(r.q.visual)+'</div>':'')+(r.q.kind?correctionList(r.q,r.selected,r.skipped):'<p><b>Votre réponse :</b></p>'+answerText(r.selected)+'<p><b>Réponse correcte :</b></p>'+answerText(r.q.answer)+'<p>'+esc(r.q.explanation)+'</p>')+solutionVisual(r.q)+'<p class="quiet">BPMN 2.0.2 · '+esc(r.q.ref||'Notation des processus')+'</p></div></details>').join('')+'</section>';
 document.getElementById('new').onclick=homeView;let b=document.getElementById('retry');if(b)b.onclick=()=>begin(retry);window.scrollTo({top:0,behavior:'instant'});
}
function goHome(){if(state.screen==='quiz'&&!confirm('Quitter cette série ? Votre progression actuelle sera perdue.'))return;homeView();window.scrollTo({top:0,behavior:'instant'})}
document.addEventListener('keydown',e=>{if(state.screen!=='quiz'||e.ctrlKey||e.metaKey||e.altKey||['INPUT','TEXTAREA','BUTTON'].includes(e.target.tagName))return;const q=state.deck[state.index];if(!state.status?.graded&&['qcm','story'].includes(q.mode)&&/^[a-d]$/i.test(e.key)){e.preventDefault();choose(e.key.toLowerCase().charCodeAt(0)-97)}});

export async function initQuiz(){
 try{
  if(!['xml','diagram'].includes(state.track))throw Error('Parcours inconnu');
  if(state.track==='diagram'){
   const [questions,cases]=await Promise.all([loadJSON('questions-diagrammes.json'),loadJSON('processus.json')]);
   BANK=questions;setProcessCases(cases);
  }else{
   BANK=await loadJSON('questions-xml.json');
   if(BANK.some(q=>q.visual?.[0]==='process'||q.solutionVisual?.[0]==='process'))setProcessCases(await loadJSON('processus.json'));
  }
  homeView();
 }catch(e){loadError(e)}
}
document.getElementById('home').addEventListener('click',e=>{
 if(state.screen==='quiz'&&!confirm('Quitter cette série ? Votre progression actuelle sera perdue.'))e.preventDefault();
});
export {state,filtered,deckCount,homeView,begin,choose,grade,advance,isCorrect,resultView,questionView};
export const ready=initQuiz();

// Confirm navigation away from an unfinished session.
document.querySelectorAll('.site-nav a').forEach(a=>a.addEventListener('click',e=>{
 if(state.screen==='quiz'&&!confirm('Quitter cette série ? Votre progression actuelle sera perdue.'))e.preventDefault();
}));
