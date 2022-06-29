import { useState } from 'react'
import {
  Button,
  Input,
  VStack,
  HStack,
  Image,
  Text,
  Skeleton,
  Select,
  useToast,
} from '@chakra-ui/react'
import Link from 'next/link'

export default function HomeActions({
  initialMovies = [],
  initialTotal = 0,
  initialQuery = '',
  initialPage = 1,
}) {
  const [query, setQuery] = useState(initialQuery)
  const [movies, setMovies] = useState(initialMovies)
  const [loading, setLoading] = useState(false)
  const [genre, setGenre] = useState('')
  const [year, setYear] = useState('')
  const [page, setPage] = useState(initialPage + 1)
  const [hasMore, setHasMore] = useState(initialTotal > initialMovies.length)
  const [totalResults, setTotalResults] = useState(initialTotal)
  const toast = useToast()

  const handleSearch = async (reset = true) => {
    setLoading(true)
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_OMDB_API_URL}/?apikey=${process.env.NEXT_PUBLIC_OMDB_API_KEY}&s=${query}&type=movie&page=${
          reset ? 1 : page
        }`
      )
      const data = await res.json()
      const baseResults = data.Search || []

      const details = await Promise.all(
        baseResults.map((m) =>
          fetch(
            `${process.env.NEXT_PUBLIC_OMDB_API_URL}/?apikey=${process.env.NEXT_PUBLIC_OMDB_API_KEY}&i=${m.imdbID}`
          ).then((r) => r.json())
        )
      )

      const filtered = details.filter(
        (m) => (!genre || m.Genre?.includes(genre)) && (!year || m.Year === String(year))
      )

      if (reset) {
        setMovies(filtered)
        setPage(2)
      } else {
        setMovies((prev) => [...prev, ...filtered])
        setPage((prev) => prev + 1)
      }

      setTotalResults(Number(data.totalResults) || 0)
      setHasMore(
        Number(data.totalResults) > (reset ? filtered.length : movies.length + filtered.length)
      )

      toast({
        title: 'Search complete',
        description: `${filtered.length} movies loaded`,
        status: 'success',
        duration: 2000,
        isClosable: true,
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch movies',
        status: 'error',
        duration: 3000,
        isClosable: true,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <VStack spacing={6} align="stretch">
      <HStack spacing={4} align="stretch">
        <Input
          flex="1"
          placeholder="Enter movie title..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <Select
          flex="1"
          placeholder="Genre"
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
        >
          <option value="Action">Action</option>
          <option value="Comedy">Comedy</option>
          <option value="Drama">Drama</option>
          <option value="Horror">Horror</option>
          <option value="Sci-Fi">Sci-Fi</option>
        </Select>

        <Select flex="1" placeholder="Year" value={year} onChange={(e) => setYear(e.target.value)}>
          {Array.from({ length: 30 }, (_, i) => {
            const y = 2021 - i
            return (
              <option key={y} value={y}>
                {y}
              </option>
            )
          })}
        </Select>

        <Button colorScheme="blue" onClick={() => handleSearch(true)} minW="120px" flexShrink={0}>
          Search
        </Button>
      </HStack>

      <VStack spacing={4} align="stretch">
        {loading
          ? Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} height="100px" borderRadius="md" />
            ))
          : movies.map((m) => (
              <Link href={`/movie/${m.imdbID}`} key={m.imdbID} passHref>
                <HStack
                  as="a"
                  spacing={4}
                  borderWidth="1px"
                  borderRadius="md"
                  p={3}
                  _hover={{ shadow: 'md' }}
                >
                  <Image
                    src={m.Poster !== 'N/A' ? m.Poster : '/placeholder-poster.png'}
                    alt={m.Title}
                    boxSize="80px"
                    objectFit="cover"
                    borderRadius="md"
                  />

                  <VStack align="start" spacing={1}>
                    <Text fontWeight="bold">{m.Title}</Text>
                    <Text color="gray.500">{m.Year}</Text>
                    <Text color="gray.600">{m.Genre}</Text>
                  </VStack>
                </HStack>
              </Link>
            ))}
      </VStack>

      {totalResults > 0 && (
        <Text color="gray.600">
          Showing {movies.length} of {totalResults} results
        </Text>
      )}

      {hasMore && !loading && (
        <Button onClick={() => handleSearch(false)} colorScheme="blue" variant="outline">
          Load more
        </Button>
      )}
    </VStack>
  )
}