import { lazy, Suspense, useEffect } from 'react'
import { useGameStore } from './store/gameStore'
import { LoadingScreen } from './screens/LoadingScreen'
import { useImagePreloader } from './hooks/useImagePreloader'
import { getAllAvatarUrls } from './utils/assets'

const CharacterSelectScreen = lazy(() =>
  import('./screens/CharacterSelectScreen').then(m => ({ default: m.CharacterSelectScreen }))
)
const QuizScreen = lazy(() =>
  import('./screens/QuizScreen').then(m => ({ default: m.QuizScreen }))
)
const TransitionScreen = lazy(() =>
  import('./screens/TransitionScreen').then(m => ({ default: m.TransitionScreen }))
)
const RaceScreen = lazy(() =>
  import('./screens/RaceScreen').then(m => ({ default: m.RaceScreen }))
)
const PodiumScreen = lazy(() =>
  import('./screens/PodiumScreen').then(m => ({ default: m.PodiumScreen }))
)

export default function App() {
  const screen = useGameStore(s => s.screen)
  const setScreen = useGameStore(s => s.setScreen)
  const participants = useGameStore(s => s.participants)

  const avatarUrls = getAllAvatarUrls(participants)
  const { loaded, total, isReady } = useImagePreloader(avatarUrls)

  useEffect(() => {
    if (isReady && screen === 'loading') {
      const t = setTimeout(() => setScreen('select'), 400)
      return () => clearTimeout(t)
    }
  }, [isReady, screen, setScreen])

  if (screen === 'loading') {
    return <LoadingScreen loaded={loaded} total={total} />
  }

  return (
    <Suspense fallback={<LoadingScreen loaded={1} total={1} />}>
      {screen === 'select' && <CharacterSelectScreen />}
      {screen === 'quiz' && <QuizScreen />}
      {screen === 'transition' && <TransitionScreen />}
      {screen === 'race' && <RaceScreen />}
      {screen === 'podium' && <PodiumScreen />}
    </Suspense>
  )
}
