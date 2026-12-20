import { Tldraw } from 'tldraw'
import 'tldraw/tldraw.css'

function getPersistenceKey(): string {
  const params = new URLSearchParams(window.location.search)
  const lesson = params.get('lesson')
  return lesson ? `al-raed-math-wb-${lesson}` : 'al-raed-math-whiteboard'
}

export default function App() {
  const persistenceKey = getPersistenceKey()

  return (
    <div style={{ position: 'fixed', inset: 0 }}>
      <Tldraw persistenceKey={persistenceKey} />
    </div>
  )
}
