import { VStack, Heading } from '@chakra-ui/react'
import FavoritesActions from '@/views/favorites/FavoritesActions'

export default function FavoritesPage() {
  return (
    <VStack spacing={6} align="stretch" p={6}>
      <Heading size="2xl" color="blue.600">
        My Favorites ⭐
      </Heading>

      <FavoritesActions />
    </VStack>
  )
}