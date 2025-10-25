import { Container, Box, Text, Flex, Heading, VStack } from "@chakra-ui/react";
import SignUpForm from "./components/SignUpForm";

const SignUpPage = () => {
  return (
    <Flex minHeight="100vh" width="full" align="center" justifyContent="center" bg="gray.50">
      <Container maxW="xl">
        <Box w="100%" p={8} borderWidth="1px" borderRadius="lg" boxShadow="lg" bg="white">
          <VStack spacing={4}>
            <Heading as="h1" size="lg" fontWeight="bold" mb={4} color="blue.600">Create an Account</Heading>
            <SignUpForm />
          </VStack>
        </Box>
      </Container>
    </Flex>
  );
}

export default SignUpPage;