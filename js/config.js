/* ============================================================
   HYDJAA — Fichier de personnalisation
   ------------------------------------------------------------
   Tout ce qui est modifiable se trouve ici. Rien d'autre
   n'a besoin d'être touché pour changer les textes.
   ============================================================ */

window.HYDJAA = {

  /* --- Prénoms / titre ------------------------------------- */
  name: "Hydjaa",           // le grand titre du site
  forName: "Lucile",        // à qui c'est offert
  eyebrow: "un univers codé avec amour",
  subtitle: "joyeux Noël",

  /* --- Dates ------------------------------------------------ */
  // Date de début de votre histoire (format AAAA-MM-JJ).
  // Mets null pour masquer le compteur en direct.
  since: null, // ex : "2024-06-15"

  /* --- Compteur d'hommage (style "Language of Love") -------- */
  counters: [
    { value: 117,  label: "langues pour te le dire" },
    { value: 22186, label: "« je t'aime » écrits" },
    { value: 1,    label: "seul amour" }
  ],

  /* --- Cinq raisons (section cartes) ------------------------ */
  reasons: [
    {
      n: "01",
      title: "Ton sourire",
      text: "Tu changes la couleur des journées les plus grises. Un simple « coucou » de ta part et tout le reste s'efface."
    },
    {
      n: "02",
      title: "Ta folie",
      text: "Nos fous rires à deux heures du matin, nos délires que personne d'autre ne comprend. Ce langage secret n'appartient qu'à nous."
    },
    {
      n: "03",
      title: "Ton regard",
      text: "Il y a tout dans ton regard : la douceur, l'orage, la complicité. C'est mon endroit préféré au monde."
    },
    {
      n: "04",
      title: "Ta douceur",
      text: "Ta façon de prendre soin des autres sans jamais rien attendre en retour. Tu rends le monde plus gentil, juste en y étant."
    },
    {
      n: "05",
      title: "Toi",
      text: "Tout simplement. Pour tout ce que tu es, pour tout ce que tu deviens, et pour tout ce que nous sommes ensemble."
    }
  ],

  /* --- Lettre du terminal ----------------------------------- */
  terminal: {
    file: "lettre-pour-lucile.txt",
    lines: [
      { t: "$ node hydjaa.js --pour lucile", c: "cmd" },
      { t: "› compilation de notre histoire ............ ok", c: "dim" },
      { t: "› chargement de 117 langues ................ ok", c: "dim" },
      { t: "› recherche du mot le plus vrai ............ trouvé", c: "dim" },
      { t: "", c: "dim" },
      { t: "Lucile,", c: "hi" },
      { t: "", c: "dim" },
      { t: "J'ai essayé de coder le plus beau des cadeaux,", c: "txt" },
      { t: "parce que les mots seuls ne suffisaient plus.", c: "txt" },
      { t: "Alors j'ai mis dedans tout ce que je sais de toi :", c: "txt" },
      { t: "ton rire, ta lumière, et ce truc inexplicable", c: "txt" },
      { t: "qui fait que chaque journée avec toi est la bonne.", c: "txt" },
      { t: "", c: "dim" },
      { t: "Joyeux Noël, ma Lucile. ♥", c: "hi" },
      { t: "", c: "dim" },
      { t: "$ cat coeur.txt", c: "cmd" },
      { t: "        ___       ___       ___       ___   ", c: "art" },
      { t: "       /   \\     /   \\     /   \\     /   \\  ", c: "art" },
      { t: "      | \\_/ |   | \\_/ |   | \\_/ |   | \\_/ | ", c: "art" },
      { t: "      |     |   |     |   |     |   |     | ", c: "art" },
      { t: "       \\   /     \\   /     \\   /     \\   /  ", c: "art" },
      { t: "        \\_/       \\_/       \\_/       \\_/   ", c: "art" },
      { t: "", c: "dim" },
      { t: "    codé à la main, à 3 h du matin, pour toi.", c: "dim" },
      { t: "$ _", c: "cmd" }
    ]
  },

  /* --- Mots en orbite (section galaxie) --------------------- */
  orbitWords: [
    "je t'aime", "te amo", "ich liebe dich", "eu te amo",
    "wo ai ni", "seni seviyorum", "s'agapo", "volim te",
    "ti amo", "jeg elsker dig", "an yê yêu em", "naku penda",
    "ya tebya lyublyu", "main tumse pyar karta hun", "miluji tě",
    "rwy'n dy garu di", "t'estimo", "seno milu", "men seni seviyorum"
  ],

  /* --- Phrase de la galaxie --------------------------------- */
  quote: [
    "L'amour n'a pas de langue,",
    "mais chaque langue sait l'exprimer."
  ],
  quoteSign: "— pour toi, ma Lucile",

  /* --- Enveloppe finale ------------------------------------- */
  letterTitle: "Joyeux Noël, Lucile",
  letterBody: [
    "Tu ouvres ce petit site en pensant que c'est juste une jolie page. C'en est une, c'est vrai — mais c'est aussi une lettre, scellée à la cire, écrite pour toi seule.",
    "Je n'ai pas de robe à t'offrir ni de voyage à réserver (peut-être plus tard), mais j'ai ce que je sais faire : prendre le temps, écrire, recommencer, jusqu'à ce que ça ressemble un peu à ce que je ressens pour toi.",
    "Alors voilà : chaque particule, chaque mot, chaque étoile de cette page était une façon de te dire la même chose, cent dix-sept fois, dans toutes les langues du monde — et une seule, la mienne : je t'aime."
  ],
  signature: "avec tout mon amour, ♥",

  /* --- Auteur (à remplacer par ton prénom) ------------------- */
  author: "[ton prénom]",

  /* --- Musique ---------------------------------------------- */
  music: {
    enabled: true,
    volume: 0.5
  }
};
