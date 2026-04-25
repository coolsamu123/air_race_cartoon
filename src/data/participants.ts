export interface Participant {
  id: string
  name: string
  /**
   * Nom du dossier dans /public/avatars/ contenant level-1.webp … level-5.webp
   */
  avatarFolder: string
  /** Couleur de la lane sur la piste de course (Tailwind/CSS color). */
  laneColor: string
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
  { id: '1',  name: 'Amélie',   avatarFolder: 'amelie',   laneColor: laneColors[0] },
  { id: '2',  name: 'Cyril',    avatarFolder: 'cyril',    laneColor: laneColors[1] },
  { id: '3',  name: 'Freddy',   avatarFolder: 'freddy',   laneColor: laneColors[2] },
  { id: '4',  name: 'Jean-Luc', avatarFolder: 'jeanluc',  laneColor: laneColors[3] },
  { id: '5',  name: 'Lionel',   avatarFolder: 'lionel',   laneColor: laneColors[4] },
  { id: '6',  name: 'Maylis',   avatarFolder: 'maylis',   laneColor: laneColors[5] },
  { id: '7',  name: 'Pauline',  avatarFolder: 'pauline',  laneColor: laneColors[6] },
  { id: '8',  name: 'Rodolphe', avatarFolder: 'rodolphe', laneColor: laneColors[7] },
  { id: '9',  name: 'Samuel',   avatarFolder: 'samuel',   laneColor: laneColors[8] },
  { id: '10', name: 'Victor',   avatarFolder: 'victor',   laneColor: laneColors[9] },
]
