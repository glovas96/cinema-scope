import HomePage from '@/views/home/HomePage'
import { searchMovies } from '@/services/omdb'

export default function IndexPage(props) {
  return <HomePage {...props} />
}

export async function getServerSideProps({ query }) {
  const initialQuery = (query.q || '').trim()
  const initialPage = Number(query.page) || 1

  if (!initialQuery) {
    return {
      props: {
        initialMovies: [],
        initialTotal: 0,
        initialQuery: '',
        initialPage: 1,
      },
    }
  }

  try {
    const { movies, totalResults } = await searchMovies(initialQuery, initialPage)
    return {
      props: {
        initialMovies: movies,
        initialTotal: totalResults,
        initialQuery,
        initialPage,
      },
    }
  } catch (error) {
    console.error('Home SSR failed', error)
    return {
      props: {
        initialMovies: [],
        initialTotal: 0,
        initialQuery,
        initialPage,
      },
    }
  }
}