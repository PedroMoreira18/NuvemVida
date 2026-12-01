import { useMemo } from 'react'

const urls = new WeakMap<Blob, string>()

const urlFor = (blob: Blob) => {
  const cached = urls.get(blob)
  if (cached) return cached
  const url = URL.createObjectURL(blob)
  urls.set(blob, url)
  return url
}

export const useObjectUrl = (blob?: Blob) => useMemo(() => (blob ? urlFor(blob) : undefined), [blob])
