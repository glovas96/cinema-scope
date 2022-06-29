import Head from 'next/head'
import { Providers } from '@/components/ui/Providers'
import { FavoritesProvider } from '@/features/favorites/FavoritesContext'
import { AuthProvider } from '@/features/auth/AuthContext'
import { Header } from '@/components/ui/Header'

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <title>CinemaScope 🎬</title>
        <meta
          name="description"
          content="Movie search app built with Next.js + Chakra UI"
        />
      </Head>
      <AuthProvider>
        <FavoritesProvider>
          <Providers>
            <Header />
            <main>
              <Component {...pageProps} />
            </main>
          </Providers>
        </FavoritesProvider>
      </AuthProvider>
    </>
  )
}