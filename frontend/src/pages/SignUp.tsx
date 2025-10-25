import {
  Container,
  VStack,
  Flex,
  Heading,
  Text,
  Box,
  Link,
  HStack,
} from "@chakra-ui/react";
import React from "react";
import { Link as RouterLink } from "react-router-dom";
import SignUpForm from "../components/SignUpForm";

const SignUpPage = () => {
  return (
    <Flex minHeight="100vh" width="full" align="center" justifyContent="center" bg="gray.50">
      <Container maxW="md">
        <Box w="100%" p={8} borderWidth="1px" borderRadius="lg" boxShadow="lg" bg="white">
          <VStack spacing={4} align="stretch">
            <Heading as="h1" size="xl" fontWeight="bold" textAlign="center" color="brand.600">
              SemaChat
            </Heading>
            <Text fontSize="lg" mb={4} textAlign="center">Create your account</Text>
            <SignUpForm />
            <HStack mt={4} justify="center">
              <Text fontSize="sm">Already have an account? <Link as={RouterLink} to="/login" color="brand.500">Login</Link></Text>
            </HStack>
          </VStack>
        </Box>
      </Container>
    </Flex>
  );
};

export default SignUpPage;