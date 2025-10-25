import {
  Button,
  FormControl,
  FormLabel,
  Input,
  useToast,
  VStack,
  InputRightElement,
  InputGroup,
  IconButton,
} from "@chakra-ui/react";
import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { loginUser, verify2FA as verify2FACode } from "../services/api";
import { ViewIcon, ViewOffIcon } from '@chakra-ui/icons';
import { useAuthForm } from '../hooks/useAuthForm';

interface LoginFormProps {
  onSuccess?: () => void;
}

const LoginForm: React.FC<LoginFormProps> = ({ onSuccess }) => {
  const [email, setEmail] = useState("alice@example.com");
  const [password, setPassword] = useState("password123");
  const [showPassword, setShowPassword] = useState(false);
  const [is2faStep, setIs2faStep] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [userIdFor2fa, setUserIdFor2fa] = useState<string | null>(null);
  const twoFactorInputRef = useRef<HTMLInputElement>(null);

  const toast = useToast();
  const navigate = useNavigate();
  const { login: authLogin } = useAuth();

  // Hook for the initial login step
  const { loading: loginLoading, handleSubmit: handleLoginSubmit } = useAuthForm({
    apiCall: loginUser,
    onSuccess: (response: any) => {
      if (response.requires2FA) {
        // Stay on the page, switch to 2FA step
        setIs2faStep(true);
        setUserIdFor2fa(response.userId);
      } else if (response.token) {
        authLogin(response.token);
        navigate('/chats');
      }
    },
    successMessage: "Login Successful",
    errorMessage: "Failed to login. Please check your credentials.",
    onError: (error) => {
      console.error("Login API call failed:", error);
    },
  });

  // Hook for the 2FA verification step
  const { loading: verifyLoading, handleSubmit: handleVerifySubmit } = useAuthForm({
    apiCall: verify2FACode,
    onSuccess: (response: any) => {
      if (response.token) {
        authLogin(response.token);
        navigate('/chats');
      }
    },
    successMessage: "Verification Successful!",
    errorMessage: "Failed to verify. The code may be invalid or expired.",
  });

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("LoginForm: handleFormSubmit called.");
    console.log("LoginForm: Email:", email, "Password:", password);
    if (is2faStep) {
      if (!twoFactorCode || !userIdFor2fa) {
        toast({ title: "Please enter the 6-digit code", status: "warning", duration: 5000, isClosable: true, position: "bottom" });
        return;
      }
      handleVerifySubmit({ userId: userIdFor2fa, twoFactorCode });
    } else {
      if (!email || !password) {
        toast({ title: "Please fill all the fields", status: "warning", duration: 5000, isClosable: true, position: "bottom" });
        return;
      }
      handleLoginSubmit({ email, password });
    }
  };

  useEffect(() => {
    // When the form switches to the 2FA step, automatically focus the input.
    if (is2faStep && twoFactorInputRef.current) {
      twoFactorInputRef.current.focus();
    }
  }, [is2faStep]);

  return (
    <VStack as="form" onSubmit={handleFormSubmit} spacing={4} w="100%">
      <FormControl id="email-login" isRequired>
        <FormLabel>Email Address</FormLabel>
        <Input
          type="email"
          placeholder="Enter Your Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          isReadOnly={is2faStep}
        />
      </FormControl>
      <FormControl id="password-login" isRequired>
        <FormLabel>Password</FormLabel>
        <InputGroup>
          <Input
            type={showPassword ? "text" : "password"}
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            isReadOnly={is2faStep}
          />
          <InputRightElement>
            <IconButton
              aria-label={showPassword ? "Hide password" : "Show password"}
              icon={showPassword ? <ViewOffIcon /> : <ViewIcon />}
              onClick={() => setShowPassword(!showPassword)}
              variant="ghost"
            />
          </InputRightElement>
        </InputGroup>
      </FormControl>

      {is2faStep && (
        <FormControl id="2fa-code-login" isRequired>
          <FormLabel>Verification Code</FormLabel>
          <Input
            type="text"
            placeholder="Enter 6-digit code from email"
            value={twoFactorCode}
            onChange={(e) => setTwoFactorCode(e.target.value)}
            ref={twoFactorInputRef}
            maxLength={6}
          />
        </FormControl>
      )}
      <Button type="submit" colorScheme="blue" width="100%" isLoading={loginLoading || verifyLoading}>
        {is2faStep ? 'Verify and Log In' : 'Login'}
      </Button>
    </VStack>
  );
};

export default LoginForm;