export type QuestionCategory =
  | 'clinical'
  | 'fun'
  | 'daily'
  | 'mobility'
  | 'habit'
  | 'nutrition'

export interface Question {
  id: number
  text: string
  category: QuestionCategory
  icon: string
}

export const questions: Question[] = [
  {
    id: 1,
    text: "Tu peux te lever d'une chaise, bras croisés sur la poitrine, 5 fois de suite en moins de 12 secondes ?",
    category: 'clinical',
    icon: '🪑',
  },
  {
    id: 2,
    text: 'Tu tiens en équilibre sur un pied, yeux ouverts, pendant 30 secondes ?',
    category: 'clinical',
    icon: '🦩',
  },
  {
    id: 3,
    text: "Tu peux t'asseoir par terre puis te relever sans utiliser tes mains ni tes genoux ?",
    category: 'clinical',
    icon: '🧘',
  },
  {
    id: 4,
    text: "Tu arrives à ouvrir un pot de cornichons neuf sans demander d'aide ?",
    category: 'fun',
    icon: '🥒',
  },
  {
    id: 5,
    text: "Tu montes 4 étages à pied sans t'arrêter et sans être essoufflé au point de ne pas pouvoir parler ?",
    category: 'daily',
    icon: '🪜',
  },
  {
    id: 6,
    text: "Tu peux t'accroupir complètement (fesses sur talons) et tenir 30 secondes ?",
    category: 'mobility',
    icon: '🐸',
  },
  {
    id: 7,
    text: 'Tu fais de la musculation (ou exercices de force) au moins 2 fois par semaine ?',
    category: 'habit',
    icon: '💪',
  },
  {
    id: 8,
    text: 'Tu portes 2 sacs de courses pleins sur 3 étages sans pause ?',
    category: 'daily',
    icon: '🛍️',
  },
  {
    id: 9,
    text: 'Quand tu te lèves du canapé, tu NE fais PAS de bruit de vieillard ?',
    category: 'fun',
    icon: '🛋️',
  },
  {
    id: 10,
    text: 'Tu consommes au moins 1g de protéines par kg de poids corporel par jour ?',
    category: 'nutrition',
    icon: '🥩',
  },
]
