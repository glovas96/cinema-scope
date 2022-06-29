import { Box, Heading } from '@chakra-ui/react'
import RegisterActions from '@/views/auth/RegisterActions'

export default function RegisterPage() {
  return (
    <Box maxW="400px" mx="auto" mt="80px">
      <Heading mb="6" textAlign="center">
        Register
      </Heading>

      <RegisterActions />
    </Box>
  )
}