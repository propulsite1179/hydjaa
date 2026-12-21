# Hydjaa ♥ — pour Lucile

Un site-cadeau immersif, codé à la main, offert pour Noël.
Nuit étoilée, rose en particules qui éclot, cœur matrix multilingue,
galaxie de l'amour, terminal qui tape une lettre, enveloppe à ouvrir…

> **L'histoire courte** : huit vidéos TikTok/Instagram de créateurs qui codent
> des sites d'amour (fleurs de mots, cœurs matrix, galaxies…) ont été analysées,
> puis leurs idées réunies dans ce site 100 % code — aucune photo, aucune
> bibliothèque externe obligatoire, tout tourne en HTML/CSS/JS pur.

---

## 📖 Ce qu'il contient

| # | Section | Inspiration |
|---|---------|-------------|
| — | **Préchargeur** — sceau de cire à maintenir pour ouvrir | les enveloppes scellées |
| 01 | **Héros** — rose 3D en particules qui éclot dans un ciel étoilé | *« I coded you a rose »*, *Language of Love* |
| 02 | **Cœur matrix** — « je t'aime » en 40 langues qui tombent en pluie, découpées en cœur + compteurs (117 langues…) | *cœur matrix*, *Language of Love* (compteurs) |
| 03 | **Cinq raisons** — cartes de verre élégantes | cartes-messages *« Para ti / Para Siempre »* |
| 04 | **Terminal** — une lettre tapée ligne par ligne + art ASCII | *« art made with code »*, *portrait ASCII* |
| 05 | **Le temps** — compteur en direct (jours/heures/min/s) | compteurs animés des vidéos |
| 06 | **Galaxie** — galaxie en spirale, cœur scintillant, mots en orbite dans 19 langues | *« Una Galaxia de Amor para Ti »* |
| 07 | **Enveloppe finale** — sceau, lettre de Noël sur papier crème | la lettre scellée |

Plus : musique d'ambiance générée (WebAudio, aucun fichier audio), curseur
lumineux, pluie de pétales permanente, barre de progression, révélations au
scroll, cœur qui clignote en rythme, easter egg sur le titre.

---

## ✏️ Personnaliser (c'est là que tout se passe)

**Un seul fichier à toucher : [`js/config.js`](js/config.js).**

```js
name: "Hydjaa",          // le grand titre
forName: "Lucile",       // à qui c'est offert
since: "2024-06-15",     // date de début → active le compteur en direct
reasons: [...],          // les cinq raisons
terminal.lines: [...],   // la lettre tapée par le terminal
quote: [...],            // la phrase de la galaxie
letterTitle / letterBody // la lettre de Noël finale
author: "ton prénom",    // la signature
```

Rien d'autre n'a besoin d'être modifié.

---

## 🖥️ Voir le site en local

```bash
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

(Aucune construction, aucun `npm install` : c'est du statique.)

---

## 🚀 Déploiement (GitHub Pages)

Le site est déjà configuré pour GitHub Pages (chemins relatifs).
Dans le dépôt : *Settings → Pages → Source* = branche du dépôt, dossier `/root`.

Une fois publié : `https://<ton-user>.github.io/hydjaa/`

---

## 🎁 Pour l'offrir

1. Personnalise `js/config.js` (prénom, date, textes).
2. Pousse sur GitHub.
3. Envoie le lien dans un message — avec un simple :

   > *« Joyeux Noël Lucile. Ouvre-moi, et maintiens le sceau. ♥ »*

---

## 🎬 Analyse des vidéos

Voir [`ANALYSIS.md`](ANALYSIS.md) pour le détail des 8 vidéos analysées
et la correspondance avec chaque section du site.

## 🛠️ Technique

- **Vanilla JS** + [three.js](https://threejs.org) (r150, vendorisé dans `vendor/`)
- Canvas 2D pour la pluie de pétales et le cœur matrix
- WebAudio pour la nappe musicale générée
- `prefers-reduced-motion` respecté, mobile-friendly, zéro dépendance externe
  sauf les polices Google (avec repli système)
