# BPMN Quiz — version 6

Application statique en français, fondée sur la notation BPMN 2.0.2.

- Quiz diagrammes : 175 questions.
- Quiz XML : 138 questions.
- Entraînement : 114 flashcards.
- Trois niveaux pédagogiques, filtres, corrections et révision des erreurs.

## Publication sur GitHub Pages

1. Extraire l'archive.
2. Copier **tout le contenu de l'archive** à la racine du dépôt GitHub (ou dans le dossier déjà utilisé par GitHub Pages). Conserver l'arborescence des dossiers `css/`, `js/` et `data/`.
3. Dans les paramètres du dépôt, ouvrir **Settings → Pages**, puis sélectionner la branche `main` et le dossier `/ (root)` si le site est publié depuis la racine.
4. Ouvrir l'adresse affichée par GitHub Pages. Les liens internes sont relatifs : ils fonctionnent aussi dans un dépôt de projet, par exemple `https://utilisateur.github.io/bpmn-quiz/`.

Le fichier `.nojekyll` permet de servir directement les fichiers statiques. Il n'y a aucune installation de dépendance ni étape de compilation.

## Test local

Les banques JSON sont chargées avec `fetch()` et les scripts utilisent des modules JavaScript. Pour tester localement, lancez un serveur HTTP **depuis la racine des fichiers extraits** :

```sh
python -m http.server 8000
```

Puis ouvrez http://localhost:8000/ dans votre navigateur. L'ouverture du fichier par double-clic (`file://`) peut être bloquée par les restrictions du navigateur.

## Organisation

```text
index.html                Page d'accueil / choix du parcours
quiz-diagrammes.html      Interface du quiz graphique
quiz-xml.html             Interface du quiz XML
entrainement.html         Interface des cartes mémoire
css/style.css             Styles communs
js/accueil.js             Navigation et compteurs
js/common.js              Utilitaires et chargement des fichiers JSON
js/quiz.js                Moteur commun des deux quiz
js/symboles-bpmn.js       Affichage SVG des symboles et des diagrammes
js/flashcards.js          Moteur des cartes mémoire
data/questions-diagrammes.json   Questions graphiques (175)
data/questions-xml.json          Questions XML (138)
data/flashcards.json             Cartes mémoire (114)
data/processus.json              Géométrie des 15 processus complets
```

## Maintenance

- Ajouter ou modifier des questions dans le fichier JSON du parcours concerné. Ne pas ajouter de virgule après le dernier élément d'un tableau JSON.
- Chaque question a un identifiant `id` unique et un niveau `beginner`, `intermediate` ou `expert`.
- Une question classique possède `prompt`, `answer`, `wrong` (trois distracteurs), `explanation`, `category`, `ref` et éventuellement `visual`, `xml` ou `solutionVisual`.
- Les questions XML possèdent aussi `track: "xml"`. Les questions graphiques ne nécessitent pas cet attribut.
- Une question à affirmations ou à description utilise `kind: "statements"` ou `kind: "story"`, et un tableau `choices` où chaque entrée comporte `text`, `correct` (booléen) et `why`. Les descriptions ont exactement une réponse correcte.
- Une flashcard possède `id`, `level`, `category`, `answer`, `explanation`, `visual` et `ref`.
- La propriété `visual` désigne un type de symbole, ou `["process", "identifiant"]` pour un processus de `processus.json`. Les tracés et marqueurs sont définis dans `js/symboles-bpmn.js`.
- Les données de flashcards sont indépendantes des questions : la modification d'une explication de quiz ne modifie pas automatiquement la carte correspondante.
- Les parcours sont statiques et ne mémorisent pas les scores entre les visites.

Référence normative : [OMG BPMN 2.0.2](https://www.omg.org/spec/BPMN/2.0.2/). Les fragments XML pédagogiques peuvent omettre des déclarations d'espaces de noms ou des éléments voisins.

## Identité visuelle

Thème adapté à partir de la palette et de la typographie publiques du site www.vs.ch. Le fichier assets/logo-canton-valais.svg reprend le SVG original du composant public https://www.vs.ch/o/vs-cdn/webcomponents/svg-standart-logo.js, avec les couleurs par défaut. La police Source Sans 3 est distribuée sous licence OFL (assets/OFL.txt).

Le quiz demeure un outil d’entraînement indépendant : vérifier les conditions d’utilisation du logo cantonal avant une publication publique.
