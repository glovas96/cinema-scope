import { Box, Heading } from '@chakra-ui/react'
import LoginActions from '@/views/auth/LoginActions'

export default function LoginPage() {
  return (
    <Box maxW="400px" mx="auto" mt="80px">
      <Heading mb="6" textAlign="center">
        Login
      </Heading>

      <LoginActions />
    </Box>
  )
}