import { VStack, Heading } from '@chakra-ui/react'
import HomeActions from '@/views/home/HomeActions'

export default function HomePage({
  initialMovies,
  initialTotal,
  initialQuery,
  initialPage,
}) {
  return (
    <VStack spacing={6} align="stretch" p={6}>
      <Heading size="2xl" color="blue.600">
        Search Movies
      </Heading>

      <HomeActions
        initialMovies={initialMovies}
        initialTotal={initialTotal}
        initialQuery={initialQuery}
        initialPage={initialPage}
      />
    </VStack>
  )
}