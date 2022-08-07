import fetch from 'node-fetch'

const OMDB_BASE = process.env.OMDB_API_URL || process.env.NEXT_PUBLIC_OMDB_API_URL
const OMDB_KEY = process.env.OMDB_API_KEY || process.env.NEXT_PUBLIC_OMDB_API_KEY

if (!OMDB_BASE || !OMDB_KEY) {
  throw new Error('OMDb environment variables are not configured')
}

const buildUrl = (params) => `${OMDB_BASE}/?apikey=${OMDB_KEY}&${new URLSearchParams(params)}`

const fetchJson = async (url) => {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`OMDb request failed: ${response.status}`)
  }
  return response.json()
}

export async function searchMovies(query, page = 1) {
  if (!query) return { movies: [], totalResults: 0 }

  const searchUrl = buildUrl({ s: query, type: 'movie', page })
  const data = await fetchJson(searchUrl)
  const baseResults = data.Search || []
  const detailed = await Promise.all(
    baseResults.map((item) => fetchJson(buildUrl({ i: item.imdbID })))
  )

  return {
    movies: detailed,
    totalResults: Number(data.totalResults) || 0,
  }
}

export async function getMovieDetails(imdbId) {
  if (!imdbId) throw new Error('Missing imdb id')

  const url = buildUrl({ i: imdbId })
  return fetchJson(url)
}