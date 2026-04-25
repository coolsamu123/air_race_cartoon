import { useEffect, useRef, useState } from 'react'

interface PreloaderState {
  loaded: number
  total: number
  isReady: boolean
}

/**
 * Preloads a list of image URLs. Uses a Set of completed URLs as the source
 * of truth, so StrictMode's double-effect cannot over-count or reset progress.
 */
export function useImagePreloader(urls: string[]): PreloaderState {
  const key = urls.join('|')
  const [loaded, setLoaded] = useState(0)
  const [total, setTotal] = useState(urls.length)
  const doneSetRef = useRef<Set<string>>(new Set())
  const currentKeyRef = useRef<string>('')

  useEffect(() => {
    if (currentKeyRef.current !== key) {
      currentKeyRef.current = key
      doneSetRef.current = new Set()
      setLoaded(0)
      setTotal(urls.length)
    }

    if (urls.length === 0) return

    const markDone = (url: string) => {
      // Guard against stale effects firing after the key changed
      if (currentKeyRef.current !== key) return
      doneSetRef.current.add(url)
      setLoaded(doneSetRef.current.size)
    }

    for (const url of urls) {
      if (doneSetRef.current.has(url)) continue
      const img = new Image()
      img.decoding = 'async'
      img.onload = () => markDone(url)
      img.onerror = () => markDone(url)
      img.src = url
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return { loaded, total, isReady: total > 0 && loaded >= total }
}
