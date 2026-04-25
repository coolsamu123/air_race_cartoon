import type { MoveKey } from './moves'

export interface Participant {
  id: string
  name: string
  /**
   * Nom du dossier dans /public/avatars/ contenant level-1.webp … level-5.webp
   */
  avatarFolder: string
  /** Couleur de la lane sur la piste de course (Tailwind/CSS color). */
  laneColor: string
  /** Mouvement athlétique idle (référence pour `staticPose`). */
  move: MoveKey
  /**
   * 1..10 — frame du mouvement utilisé en image fixe dans l'écran de
   * sélection et la transition. `undefined` = utilise le level-3 par
   * défaut (debout neutre). Samuel choisit la pose qu'il préfère pour
   * chaque participant.
   */
  staticPose?: number
}

const laneColors = [
  '#F59E0B', // amber
  '#10B981', // emerald
  '#3B82F6', // blue
  '#EC4899', // pink
  '#8B5CF6', // violet
  '#EF4444', // red
  '#14B8A6', // teal
  '#F97316', // orange
  '#84CC16', // lime
  '#06B6D4', // cyan
]

export const participants: Participant[] = [
  { id: '1',  name: 'Amélie',   avatarFolder: 'amelie',   laneColor: laneColors[0], move: 'balance'     },
  { id: '2',  name: 'Cyril',    avatarFolder: 'cyril',    laneColor: laneColors[1], move: 'jumpingJack' },
  { id: '3',  name: 'Freddy',   avatarFolder: 'freddy',   laneColor: laneColors[2], move: 'sideStep'    },
  { id: '4',  name: 'Jean-Luc', avatarFolder: 'jeanluc',  laneColor: laneColors[3], move: 'sideStretch' },
  { id: '5',  name: 'Lionel',   avatarFolder: 'lionel',   laneColor: laneColors[4], move: 'squat'       },
  { id: '6',  name: 'Maylis',   avatarFolder: 'maylis',   laneColor: laneColors[5], move: 'march'       },
  { id: '7',  name: 'Pauline',  avatarFolder: 'pauline',  laneColor: laneColors[6], move: 'calfRaise'   },
  { id: '8',  name: 'Rodolphe', avatarFolder: 'rodolphe', laneColor: laneColors[7], move: 'jump'        },
  { id: '9',  name: 'Samuel',   avatarFolder: 'samuel',   laneColor: laneColors[8], move: 'reachUp'     },
  { id: '10', name: 'Victor',   avatarFolder: 'victor',   laneColor: laneColors[9], move: 'stretchUp'   },
]
