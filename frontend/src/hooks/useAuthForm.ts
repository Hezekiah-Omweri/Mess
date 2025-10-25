import { useState } from 'react';
import { useToast } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';

interface UseAuthFormOptions<T, R> {
  apiCall: (data: T) => Promise<R>;
  onSuccess: (response: R) => void;
  onError?: (error: any) => void; // Add optional onError callback
  successMessage: string;
  errorMessage: string;
}

export const useAuthForm = <T, R>({
  apiCall,
  onSuccess,
  successMessage,
  errorMessage,
}: UseAuthFormOptions<T, R>) => {
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const handleSubmit = async (formData: T) => {
    setLoading(true);
    try {
      console.log("useAuthForm: handleSubmit called with formData:", formData);
      const response = await apiCall(formData);
      toast({
        title: successMessage,
        status: 'success',
        duration: 5000,
        isClosable: true,
        position: 'bottom',
      });
      onSuccess(response);
    } catch (error: any) {
      console.error("useAuthForm: API call failed:", error);
      toast({
        title: 'Error Occurred!',
        description: error.response?.data?.message || errorMessage,
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'bottom',
      });
      if (onError) {
        onError(error);
      }
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    handleSubmit,
  };
};