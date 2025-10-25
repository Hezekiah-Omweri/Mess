import {
    Button,
    FormControl,
    FormLabel,
    Input,
    Select,
    FormHelperText,
    VStack,
    useToast,
    FormErrorMessage,
  InputGroup,
  InputRightElement,
  IconButton,
  } from "@chakra-ui/react";
  import React, { useState, useEffect } from "react";
  import { useNavigate } from "react-router-dom";
import { ViewIcon, ViewOffIcon } from '@chakra-ui/icons';
  import { useAuth } from "../hooks/useAuth";
  import { useAuthForm } from "../hooks/useAuthForm";
  import { signupUser, checkUsernameAvailability } from "../services/api";
  import { useApiRequest } from "../hooks/useApiRequest";
  import { SignupData } from "../types";
  import { useDebounce } from "use-debounce";
  import PasswordStrengthIndicator from "./PasswordStrengthIndicator";
  
  
  const countryOptions = [
    { code: "+1", name: "United States", phoneLength: 10 },
    { code: "+44", name: "United Kingdom", phoneLength: 10 },
    { code: "+91", name: "India", phoneLength: 10 },
    { code: "+254", name: "Kenya", phoneLength: 9 },
    { code: "+234", name: "Nigeria", phoneLength: 10 },
    { code: "+81", name: "Japan", phoneLength: 10 },
    { code: "+49", name: "Germany", phoneLength: 11 },
    { code: "+61", name: "Australia", phoneLength: 9 },
    { code: "+86", name: "China", phoneLength: 11 },
    { code: "+33", name: "France", phoneLength: 9 },
    // Add more countries as needed
  ];
  
  interface SignUpFormProps {
    onSuccess?: () => void;
  }
  
  const SignUpForm: React.FC<SignUpFormProps> = ({ onSuccess }) => {
    const [fullName, setFullName] = useState("");
    const [username, setUsername] = useState("");
    const [signupEmail, setSignupEmail] = useState("");
    const [confirmEmail, setConfirmEmail] = useState("");
    const [country, setCountry] = useState("");
    const [phone, setPhone] = useState("");
    const [signupPassword, setSignupPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [passwordStrength, setPasswordStrength] = useState(0);
    const [isPhoneInvalid, setIsPhoneInvalid] = useState(false);

    const selectedCountryInfo = React.useMemo(
      () => countryOptions.find((opt) => opt.name === country),
      [country]
    );

  
    const toast = useToast();
    const navigate = useNavigate();
    const { login: authLogin } = useAuth();

    const { loading: signupLoading, handleSubmit } = useAuthForm({
      apiCall: signupUser,
      onSuccess: async (data: any) => {
        await authLogin(data.token);
        if (onSuccess) {
          onSuccess();
        } else {
          navigate("/chats");
        }
      },
      successMessage: "Signup Successful!",
      onError: (error: any) => {
        // Display the specific error message from the backend
        const message = error.response?.data?.message || "Failed to sign up. Please check your details and try again.";
        toast({ title: "Signup Error", description: message, status: "error", duration: 5000, isClosable: true });
      }
    });
  
    const isFormValid =
      fullName &&
      signupEmail &&
      confirmEmail &&
      signupEmail === confirmEmail &&
      username &&
      country &&
      phone &&
      !isPhoneInvalid &&
      passwordStrength >= 3; // Require at least 'Good' strength

    const signupHandler = () => {
      handleSubmit({
        name: fullName,
        username,
        email: signupEmail,
        country,
        phone,
        password: signupPassword,
      } as SignupData); // Explicitly cast to SignupData
    };

    useEffect(() => {
      const calculateStrength = (password: string) => {
        let score = 0;
        if (password.length >= 8) score++;
        if (/\d/.test(password)) score++; // has a digit
        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++; // has both lower and upper case
        if (/[^A-Za-z0-9]/.test(password)) score++; // has a special character
        
        // A simple bonus for length
        if (password.length > 12) score = Math.min(score + 1, 4);

        setPasswordStrength(score > 4 ? 4 : score);
      };
      calculateStrength(signupPassword);
    }, [signupPassword]);

    useEffect(() => {
      if (phone && selectedCountryInfo) {
        const phoneRegex = /^\d+$/; // Ensure it's only digits
        const isValid = phoneRegex.test(phone) && phone.length === selectedCountryInfo.phoneLength;
        setIsPhoneInvalid(!isValid);
      } else {
        setIsPhoneInvalid(false); // Don't show error if field is empty or country not selected
      }
    }, [phone, selectedCountryInfo]);

    return (
      <VStack spacing={4} align="stretch">
        <FormControl id="fullname-signup" isRequired>
          <FormLabel>Full Name</FormLabel>
          <Input
            placeholder="Enter Your Full Name"
            onChange={(e) => setFullName(e.target.value)}
            value={fullName}
          />
        </FormControl>
        <FormControl id="username-signup" isRequired>
          <FormLabel>Username</FormLabel>
          <Input
            placeholder="Enter Your Username"
            onChange={(e) => setUsername(e.target.value)}
            value={username}
          />
        </FormControl>
        <FormControl id="email-signup" isRequired>
          <FormLabel>Email</FormLabel>
          <Input
            placeholder="Enter Your Email"
            type="email"
            onChange={(e) => setSignupEmail(e.target.value)}
            value={signupEmail}
          />
        </FormControl>
        <FormControl id="confirm-email-signup" isRequired isInvalid={signupEmail !== confirmEmail && confirmEmail.length > 0}>
          <FormLabel>Confirm Email</FormLabel>
          <Input
            placeholder="Confirm Your Email"
            type="email"
            onChange={(e) => setConfirmEmail(e.target.value)}
            value={confirmEmail}
          />
          <FormErrorMessage>Emails do not match.</FormErrorMessage>
        </FormControl>
        <FormControl id="country-signup" isRequired>
          <FormLabel>Country</FormLabel>
          <Select
            placeholder="Select Country"
            onChange={(e) => setCountry(e.target.value)}
            value={country}
          >
            {countryOptions.map((country) => (
              <option key={country.code} value={country.name}>
                {country.name} ({country.code})
              </option>
            ))}
          </Select>
        </FormControl>
        <FormControl id="phone-signup" isRequired isInvalid={isPhoneInvalid}>
          <FormLabel>Phone Number</FormLabel>
          <Input
            placeholder="Enter Your Phone Number"
            type="tel"
            onChange={(e) => setPhone(e.target.value)}
            value={phone}
            isDisabled={!country}
          />
          {isPhoneInvalid ? (
            <FormErrorMessage>{`Please enter a valid ${selectedCountryInfo?.phoneLength}-digit phone number.`}</FormErrorMessage>
          ) : (
            <FormHelperText>Enter the number without the country code.</FormHelperText>
          )}
        </FormControl>
        <FormControl id="password-signup" isRequired>
          <FormLabel>Password</FormLabel>
          <InputGroup>
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="Enter password"
              onChange={(e) => setSignupPassword(e.target.value)}
              value={signupPassword}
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
          {signupPassword.length > 0 && <PasswordStrengthIndicator strength={passwordStrength} />}
        </FormControl>
        <Button
          colorScheme="purple"
          width="100%"
          onClick={signupHandler}
          isLoading={signupLoading}
          isDisabled={!isFormValid}
        >
          Sign Up
        </Button>
      </VStack>
    );
  };
  
  export default SignUpForm;