import { HStack, Button, Spacer, Text, Box } from '@chakra-ui/react'
import Link from 'next/link'
import { useAuth } from '@/features/auth/AuthContext'
import { useRouter } from 'next/router'
import { useHydrated } from '@/hooks/useHydrated'

export function Header() {
  const { user, logout, loading } = useAuth()
  const router = useRouter()
  const hydrated = useHydrated()

  const handleLogout = async () => {
    await logout()
    router.push('/auth/login')
  }

  return (
    <HStack w="100%" px={6} py={4} borderBottom="1px solid" borderColor="gray.700" bg="gray.100">
      <Link href="/" passHref>
        <Text as="a" fontSize="2xl" fontWeight="bold" cursor="pointer">
          CinemaScope 🎬
        </Text>
      </Link>

      <Spacer />

      {hydrated ? (
        <HStack spacing={4}>
          {!user && !loading && (
            <>
              <Button
                variant="outline"
                colorScheme="blue"
                onClick={() => router.push('/auth/login')}
              >
                Login
              </Button>
              <Button colorScheme="green" onClick={() => router.push('/auth/register')}>
                Register
              </Button>
            </>
          )}
          {user && (
            <>
              <Link href="/favorites" passHref>
                <Button as="a" colorScheme="yellow">
                  Favorites ⭐
                </Button>
              </Link>
              <Button colorScheme="red" onClick={handleLogout}>
                Logout
              </Button>
            </>
          )}
        </HStack>
      ) : (
        <Box minW="180px" />
      )}
    </HStack>
  )
}