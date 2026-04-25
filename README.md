# 🏋️ MuscleRace

Mini-jeu web interactif pour conclure une présentation sur l'importance de la musculation et la prévention des chutes. Jusqu'à 10 participants, quiz de 10 questions, puis course finale sur une piste horizontale avec podium et confettis.

## 🚀 Lancer en local

```bash
npm install
npm run dev
```

Puis ouvre http://localhost:5173.

## 🎮 Déroulé de la session

1. **Écran d'accueil** — les avatars se préchargent (barre de progression).
2. **Sélection de personnage** — chaque participant tape sa carte, fait le quiz, puis le dispositif passe au suivant. Quand les 10 sont terminés, un bouton « Lancer la course » apparaît.
3. **Quiz (10 questions)** — Oui / Non. Chaque « Oui » fait évoluer l'avatar (5 niveaux, du magrelo au Hulk).
4. **Transition** — révélation des 10 avatars à leur niveau final + décompte 3-2-1-GO.
5. **Course** — animation horizontale, caméra qui suit le leader, événements aléatoires (sprint, trébuchement, comeback), notifications flottantes.
6. **Podium** — top 3 avec confettis, classement complet, bouton « Rejouer ».

### Mode démo

Bouton discret « Mode démo » sur l'écran de sélection : attribue des scores aléatoires et va direct au décompte. Parfait pour répéter avant le jour J sans répondre aux 10 questions.

## 👥 Ajouter les vrais participants

1. **Créer le dossier d'avatars** dans `public/avatars/<slug>/`, par exemple `public/avatars/marie/`.
2. Y placer 5 images : `level-1.svg` … `level-5.svg` (ou `.png`, voir note ci-dessous).
   - `level-1` = version la plus frêle, `level-5` = version « hulk ».
   - Format recommandé : portrait 200×260 px, fond transparent ou sombre.
3. Ouvrir `src/data/participants.ts` et remplacer la liste :

```ts
export const participants: Participant[] = [
  { id: '1', name: 'Marie', avatarFolder: 'marie', laneColor: '#F59E0B' },
  { id: '2', name: 'Paul',  avatarFolder: 'paul',  laneColor: '#10B981' },
  // ...
]
```

### Générer des avatars cartoon

Utilise **GPT-4o (image)**, **Midjourney**, ou **Leonardo.ai** avec un prompt du genre :

> *Cartoon portrait of [nom], friendly style, vector-like, centered on transparent/dark background, full body, chibi proportions, wearing athletic clothing. Generate 5 versions: level 1 = skinny, arms thin; level 2 = average; level 3 = fit; level 4 = muscular; level 5 = extreme bodybuilder with glowing green aura. Keep the face consistent across all 5 images. 200x260 portrait.*

Itère pour garder le visage identique entre les 5 niveaux (important pour l'effet d'évolution). Les fichiers **SVG** donnent le meilleur poids ; **PNG/WebP** marchent aussi.

### Avatars en PNG ou WebP

Si tu utilises du PNG, modifie l'extension dans `src/utils/assets.ts` :

```ts
const EXT = 'png' // ou 'webp'
```

Pour convertir tes PNG en WebP (plus léger), tu peux utiliser **sharp-cli** :

```bash
npx sharp-cli -i "public/avatars/**/*.png" -o public/avatars -f webp --webp-quality 85
```

## 🔊 Sons

Placer les fichiers MP3 dans `public/sounds/` :

- `background-music.mp3` — musique de fond (loop, volume 30%)
- `correct.mp3` — feedback réponse « Oui »
- `race-start.mp3` — démarrage de la course (3-2-1-GO)
- `victory.mp3` — fin de course

L'app fonctionne sans les sons (ils sont optionnels). Le bouton mute est toujours visible en haut à droite.

Recommandations : [Mixkit](https://mixkit.co/free-sound-effects/), [Freesound](https://freesound.org/) — chercher « 8-bit race », « arcade victory », « power-up ».

## 🏗️ Build de production

```bash
npm run build      # → dossier dist/
npm run preview    # test local du build
```

Bundle attendu : ~400 KB gzippé (hors avatars).

## ☁️ Déployer sur Vercel

```bash
npm install -g vercel
vercel           # première fois — suit les instructions
vercel --prod    # déploiement production
```

Vercel auto-détecte Vite. Aucune configuration serveur requise.

## 🎨 Stack

- **Vite 8** + **React 19** + **TypeScript** (strict)
- **Tailwind CSS v4** (config via `@theme` dans `src/index.css`)
- **Framer Motion** — animations et transitions
- **Zustand** — state global
- **Howler** — audio
- **canvas-confetti** — podium

## 🗂️ Structure

```
musclerace/
├── public/
│   ├── avatars/<slug>/level-1..5.svg    # avatars des participants
│   └── sounds/*.mp3                      # optionnel
├── src/
│   ├── components/     # Avatar, MuteButton, RaceRunner, RaceBackground
│   ├── screens/        # Loading, CharacterSelect, Quiz, Transition, Race, Podium
│   ├── store/          # Zustand store
│   ├── hooks/          # useImagePreloader, useRaceAnimation, useSound
│   ├── utils/          # raceLogic.ts, assets.ts
│   └── data/           # questions.ts, participants.ts
```

## 🧠 Notes perfos

- **Code splitting** : chaque écran est lazy-loadé.
- **Course à 60 fps** : `requestAnimationFrame`, animations uniquement via `transform` + `opacity`, state publié à ~30 Hz pour limiter les re-renders.
- **Préchargement** : toutes les images d'avatars sont chargées avant l'écran d'accueil.
- **prefers-reduced-motion** : les animations ambiantes sont désactivées.

## 🛠️ Dépannage

**La musique de fond ne démarre pas**  
C'est volontaire : les navigateurs interdisent l'audio auto-play. Elle démarre au premier clic (sélection de personnage ou bouton démo).

**Les images n'apparaissent pas**  
Vérifie que les fichiers sont bien dans `public/avatars/<slug>/level-N.<ext>` et que `avatarFolder` correspond au dossier. Le chemin est sensible à la casse.

**Le build échoue**  
Vérifie `npm run lint` et `npx tsc -b`. TypeScript est en mode strict.

**La course est trop rapide / trop lente**  
Ajuster `MIN_SPEED` et `MAX_SPEED` dans `src/utils/raceLogic.ts`.

---

Bonne présentation ! 💪🚀
