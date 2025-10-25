import {
  Container,
  Box,
  Flex,
  Text,
  Link,
  VStack,
  HStack,
  Spacer,
} from "@chakra-ui/react";
import React from "react";
import { Link as RouterLink } from "react-router-dom";
import LoginForm from "../components/LoginForm";

const LoginPage: React.FC = () => {
  return (
    <Flex minHeight="100vh" width="full" align="center" justifyContent="center" bg="gray.50">
      <Container maxW="md">
        <Box w="100%" p={8} borderWidth="1px" borderRadius="lg" boxShadow="lg" bg="white">
          <VStack spacing={4} align="stretch">
            <Text fontSize="3xl" fontWeight="bold" mb={4} textAlign="center" color="brand.600">
              SemaChat
            </Text>
            <Text fontSize="xl" mb={4} textAlign="center">Login to your account</Text>
            <LoginForm />
            <HStack mt={4} justify="space-between">
              <Text>
                <Link as={RouterLink} to="/forgot-password" color="brand.500" fontSize="sm">
                  Forgot password?
                </Link>
              </Text>
              <Spacer />
              <Text fontSize="sm">Don't have an account? <Link as={RouterLink} to="/signup" color="brand.500">Sign Up</Link></Text>
            </HStack>
          </VStack>
        </Box>
      </Container>
    </Flex>
  );
};

export default LoginPage;