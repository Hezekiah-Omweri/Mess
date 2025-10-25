import {
  Button,
  Container,
  FormControl,
  FormLabel,
  Input,
  VStack,
  useToast,
  Flex,
  Heading,
  Text,
  Link,
  Box,
} from "@chakra-ui/react";
import React, { useState } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { useAuthForm } from "../hooks/useAuthForm";
import { forgotPassword } from "../services/api";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const toast = useToast();
  const navigate = useNavigate();

  const { loading, handleSubmit } = useAuthForm({
    apiCall: forgotPassword,
    onSuccess: () => {
      setEmail(""); // Clear email field on success
    },
    successMessage: "Password reset link sent to your email.",
    errorMessage: "Failed to send reset email. Please check the address and try again.",
  });

  const submitHandler = () => {
    if (!email) {
      toast({ title: "Please enter your email address", status: "warning", duration: 5000, isClosable: true, position: "bottom" });
      return;
    }
    handleSubmit({ email });
  };

  return (
    <Flex
      minHeight="100vh"
      width="full"
      align="center"
      justifyContent="center"
      bg="gray.50"
    >
      <Container maxW="md">
        <Box w="100%" p={8} borderWidth="1px" borderRadius="lg" boxShadow="lg" bg="white">
          <VStack spacing={4} align="stretch" color="purple.600">
            <Heading as="h1" size="lg" fontWeight="bold" textAlign="center">Forgot Password</Heading>
            <Text textAlign="center" color="gray.600">Enter your email and we'll send you a link to reset your password.</Text>
            <FormControl id="email-forgot" isRequired>
              <FormLabel>Email Address</FormLabel>
              <Input
                placeholder="Enter your email"
                type="email"
                onChange={(e) => setEmail(e.target.value)}
                value={email}
              />
            </FormControl>
            <Button
              colorScheme="purple"
              width="100%"
              onClick={submitHandler}
              isLoading={loading}
            >
              Send Reset Link
            </Button>
            <Text fontSize="sm" textAlign="center" mt={2}>
              Remember your password?{" "}
              <Link as={RouterLink} to="/login" color="purple.500">Login</Link>
            </Text>
          </VStack>
        </Box>
      </Container>
    </Flex>
  );
};

export default ForgotPassword;