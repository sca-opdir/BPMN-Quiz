// Shared utilities and interface conventions. No question data is stored here.
export const main=document.getElementById('main');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LV=[{id:'beginner',name:'Débutant',desc:'Reconnaître les symboles essentiels et les flux simples.'},{id:'intermediate',name:'Intermédiaire',desc:'Maîtriser les variantes, les couloirs et les événements.'},{id:'expert',name:'Expert',desc:'Interpréter les exceptions, les jetons et les symboles rares.'}];
function randomize(a){let b=[...a];for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function levelName(id){return LV.find(l=>l.id===id).name}
function chips(items,attr,current){return items.map(([k,l])=>'<button class="chip" data-'+attr+'="'+k+'" aria-pressed="'+(current===k)+'">'+esc(l)+'</button>').join('')}
function codeBlock(v){return '<pre class="xmlcode"><code>'+esc(v)+'</code></pre>'}
function answerText(v){return typeof v==='string'&&v.trim().startsWith('<')?codeBlock(v):'<span>'+esc(v)+'</span>'}

export async function loadJSON(name){
 const response=await fetch(new URL('../data/'+name,import.meta.url));
 if(!response.ok)throw Error('HTTP '+response.status+' — '+name);
 const value=await response.json();
 if(!Array.isArray(value))throw Error('Format de données invalide — '+name);
 return value;
}
export function loadError(error){
 console.error(error);
 main.innerHTML='<section class="load-state" role="alert"><h1>Impossible de charger les données</h1><p>Vérifiez que le dossier data est bien présent et que la page est ouverte depuis GitHub Pages ou un serveur HTTP local.</p><p><a href="index.html">Retour à l’accueil</a></p></section>';
}
export function goLanding(){window.location.href='index.html'}
export {esc,LV,randomize,levelName,chips,codeBlock,answerText};
