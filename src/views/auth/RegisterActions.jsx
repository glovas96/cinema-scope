import { Button, Input, VStack, Text } from '@chakra-ui/react'
import { AuthService } from '@/features/auth/AuthService'
import { useAuth } from '@/features/auth/AuthContext'
import { useRouter } from 'next/router'
import { useState, useEffect } from 'react'

export default function RegisterActions() {
  const { user } = useAuth()
  const router = useRouter()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (user) router.push('/')
  }, [user, router])

  const onSubmit = async (e) => {
    e.preventDefault()

    const { error } = await AuthService.register(email, password)

    if (error) {
      setError(error)
      return
    }

    router.push('/')
  }

  return (
    <VStack as="form" onSubmit={onSubmit} spacing="4" align="stretch">
      <Input
        placeholder="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <Input
        placeholder="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />

      {error && (
        <Text color="red.400" fontSize="sm">
          {error}
        </Text>
      )}

      <Button colorScheme="green" type="submit">
        Create account
      </Button>

      <Button variant="link" onClick={() => router.push('/auth/login')}>
        Already have an account?
      </Button>
    </VStack>
  )
}