import { VStack, SimpleGrid, Image, Text, Box, Button } from '@chakra-ui/react'
import Link from 'next/link'
import { useFavorites } from '@/features/favorites/FavoritesContext'
import { useRouter } from 'next/router'

export default function FavoritesActions() {
  const { favorites } = useFavorites()
  const router = useRouter()

  return (
    <VStack spacing={6} align="stretch">
      <Button
        onClick={() => router.back()}
        colorScheme="gray"
        variant="outline"
        size="md"
        alignSelf="flex-start"
      >
        ⬅ Back
      </Button>

      {favorites.length === 0 ? (
        <Box borderWidth="1px" borderRadius="md" p={6} textAlign="center">
          <Text color="gray.600">No favorites yet. Add movies you love!</Text>
        </Box>
      ) : (
        <SimpleGrid columns={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing={4}>
          {favorites.map((m) => (
            <Link href={`/movie/${m.imdbID}`} key={m.imdbID} passHref>
              <Box as="a" borderWidth="1px" borderRadius="md" p={3} _hover={{ shadow: 'md' }}>
                <Image
                  src={m.Poster !== 'N/A' ? m.Poster : '/placeholder-poster.png'}
                  alt={m.Title}
                  w="100%"
                  h="240px"
                  objectFit="cover"
                  borderRadius="md"
                />

                <VStack align="start" spacing={1} mt={3}>
                  <Text fontWeight="bold" noOfLines={1}>
                    {m.Title}
                  </Text>
                  <Text color="gray.500">{m.Year}</Text>
                </VStack>
              </Box>
            </Link>
          ))}
        </SimpleGrid>
      )}
    </VStack>
  )
}