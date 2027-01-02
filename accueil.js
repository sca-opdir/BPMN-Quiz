// Accessible page navigation. Counts are derived from JSON rather than hard-coded.
import {main,esc,codeBlock,loadJSON} from './common.js';
import {diagram,flashArt} from './symboles-bpmn.js';
const routes=[
 {href:'quiz-diagrammes.html',title:'Diagrammes BPMN',desc:'Symboles, grammaire visuelle, jetons, passerelles et lecture de processus complets.',art:diagram(['diagram','linear']),file:'questions-diagrammes.json',unit:'questions'},
 {href:'quiz-xml.html',title:'XML BPMN',desc:'Balises, correspondances graphiques, références, BPMN DI et interprétation du code.',art:codeBlock('<bpmn:startEvent id="Debut"/>\n<bpmn:userTask id="Controle"/>\n<bpmn:sequenceFlow id="F1"\n  sourceRef="Debut"\n  targetRef="Controle"/>'),file:'questions-xml.json',unit:'questions',xml:true},
 {href:'entrainement.html',title:'Entraînement',desc:'Retournez les cartes pour mémoriser les symboles, leur nom et leur signification.',art:flashArt(),file:'flashcards.json',unit:'cartes'}
];
main.className='wrap landing';
main.innerHTML='<div class="hero landingHero"><div><p class="eyebrow">BPMN 2.0.2</p><h1>Entraînez-vous au BPMN.</h1><p class="sub">Révisez les symboles, testez votre lecture des diagrammes et apprenez à comprendre le modèle XML.</p></div></div><h2 class="sectionTitle">Choisissez votre parcours</h2><div class="tracks">'+routes.map((r,i)=>'<a class="track" href="'+r.href+'"><div class="trackArt '+(r.xml?'xmlArt':'')+'">'+r.art+'</div><div class="trackBody"><h2>'+esc(r.title)+'</h2><p>'+esc(r.desc)+'</p><span class="trackFoot"><span id="count-'+i+'">3 niveaux</span><span aria-hidden="true">→</span></span></div></a>').join('')+'</div><p class="quiet landingNote">Deux quiz pour tester vos acquis et des cartes mémoire pour réviser à votre rythme.</p>';
export const ready=Promise.allSettled(routes.map(r=>loadJSON(r.file))).then(results=>results.forEach((r,i)=>{
 if(r.status==='fulfilled')document.getElementById('count-'+i).textContent=r.value.length+' '+routes[i].unit+' · 3 niveaux';
}));
