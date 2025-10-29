import {
  Button,
  Container,
  Box,
  FormControl,
  FormLabel,
  Input,
  VStack,
  useToast,
  Flex,
  Heading,
  Text,
  InputGroup,
  InputRightElement,
  FormErrorMessage,
  Link,
  HStack,
} from "@chakra-ui/react";
import React, { useState, useEffect } from "react";
import { useNavigate, useParams, Link as RouterLink } from "react-router-dom";
import { useAuthForm } from "../hooks/useAuthForm";
import { resetPassword } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import PasswordStrengthIndicator from "../components/PasswordStrengthIndicator";

const ResetPassword = () => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();
  const { token } = useParams<{ token: string }>();
  const { login } = useAuth();
  const [passwordStrength, setPasswordStrength] = useState(0);

  const { loading, handleSubmit } = useAuthForm({
    apiCall: (data: { password: string }) => resetPassword({ ...data, token: token! }),
    onSuccess: (response) => {
      // The backend sends a new JWT upon successful reset
      if (response.token) {
        login(response.token); // Use the login function from useAuth to set the token
        navigate("/chats"); // Redirect to the main app
      }
    },
    successMessage: "Your password has been reset successfully!",
    errorMessage: "Failed to reset password. The link may be invalid or expired.",
  });

  const isFormValid =
    password &&
    confirmPassword &&
    password === confirmPassword &&
    passwordStrength >= 3; // Require at least 'Good' strength

  const submitHandler = () => {
    if (!token) {
      toast({ title: "Invalid or missing reset token.", status: "error", duration: 5000, isClosable: true, position: "bottom" });
      return;
    }
    handleSubmit({ password });
  };

  useEffect(() => {
    const calculateStrength = (password: string) => {
      let score = 0;
      if (password.length >= 8) score++;
      if (/\d/.test(password)) score++;
      if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
      if (/[^A-Za-z0-9]/.test(password)) score++;
      setPasswordStrength(score > 4 ? 4 : score);
    };
    calculateStrength(password);
  }, [password]);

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
            <Heading as="h1" size="lg" fontWeight="bold" textAlign="center">Reset Your Password</Heading>
            <Text textAlign="center" color="gray.600">Enter your new password below.</Text>
            <FormControl id="password-reset" isRequired>
              <FormLabel>New Password</FormLabel>
              <InputGroup>
                <Input
                  placeholder="Enter new password"
                  type={showPassword ? "text" : "password"}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <InputRightElement width="4.5rem">
                  <Button h="1.75rem" size="sm" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? "Hide" : "Show"}
                  </Button>
                </InputRightElement>
              </InputGroup>
              {password.length > 0 && <PasswordStrengthIndicator strength={passwordStrength} />}
            </FormControl>
            <FormControl id="confirm-password-reset" isRequired isInvalid={password !== confirmPassword && confirmPassword.length > 0}>
              <FormLabel>Confirm New Password</FormLabel>
              <Input
                placeholder="Confirm new password"
                type="password"
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              <FormErrorMessage>Passwords do not match.</FormErrorMessage>
            </FormControl>
            <Button
              colorScheme="purple"
              width="100%"
              onClick={submitHandler}
              isLoading={loading}
              isDisabled={!isFormValid}
            >
              Reset Password
            </Button>
            <HStack mt={2} justify="center">
              <Text fontSize="sm">
                <Link as={RouterLink} to="/login" color="purple.500">
                  Back to Login
                </Link>
              </Text>
            </HStack>
          </VStack>
        </Box>
      </Container>
    </Flex>
  );
};

export default ResetPassword;
