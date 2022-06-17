import { ChakraProvider } from '@chakra-ui/react'
import { CacheProvider } from '@emotion/react'
import createCache from '@emotion/cache'
import { useMemo } from 'react'

const createEmotionCache = () =>
  createCache({
    key: 'chakra-ui',
    prepend: true,
  })

export function Providers({ children }) {
  const cache = useMemo(() => createEmotionCache(), [])

  return (
    <CacheProvider value={cache}>
      <ChakraProvider>{children}</ChakraProvider>
    </CacheProvider>
  )
}