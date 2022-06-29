import { getMovieDetails } from '@/services/omdb'
import MoviePage from '@/views/movie/MoviePage'

export default function MovieRoutePage({ movie, error }) {
  if (error) {
    return <p>Error loading movie details 😢</p>
  }

  return <MoviePage movie={movie} />
}

export async function getServerSideProps({ params }) {
  try {
    const movie = await getMovieDetails(params.id)
    return { props: { movie, error: null } }
  } catch (error) {
    console.error('Movie SSR failed', error)
    return { props: { movie: null, error: true } }
  }
}