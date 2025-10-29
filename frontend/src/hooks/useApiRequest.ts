import { useState, useCallback, useEffect, useRef } from 'react';
import { useToast } from '@chakra-ui/react';

type ApiRequest<T, R> = (params: T) => Promise<R>;

interface UseApiRequestOptions<T, R> {
  onSuccess?: (data: R, params: T) => void;
  onError?: (error: any, params: T) => void;
  successMessage?: string | ((params: T, data: R) => string);
  errorMessage?: string;
}

export const useApiRequest = <T, R>(
  apiRequest: ApiRequest<T, R>,
  options: UseApiRequestOptions<T, R> = {}
) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<any>(null);
  const toast = useToast();
  const isMounted = useRef(true);
  const optionsRef = useRef(options);

  // Keep the ref updated with the latest options without causing re-renders of consumers
  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  // Track mounted state to prevent state updates on unmounted components
  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  const execute = useCallback(async (params: T) => {
    setLoading(true);
    setError(null); // Reset error on new request
    try {
      const response = await apiRequest(params);
      if (optionsRef.current.successMessage) {
        const message = typeof optionsRef.current.successMessage === 'function'
          ? optionsRef.current.successMessage(params, response)
          : optionsRef.current.successMessage;
        if (message) {
          toast({ title: 'Success', description: message, status: 'success', duration: 3000 });
        }
      }
      optionsRef.current.onSuccess?.(response, params);
      return response;
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        optionsRef.current.errorMessage ||
        error.message || // Add this to catch non-API errors (e.g., network issues)
        'An unexpected error occurred.';
      toast({ title: 'Error', description: message, status: 'error', duration: 5000 });
      optionsRef.current.onError?.(error, params);
      setError(error); // Set error state
    } finally {
      // Only update state if the component is still mounted.
      if (isMounted.current) {
        setLoading(false);
      }
    }
  }, [apiRequest, toast]); // The key is that `options` is not in the dependency array.

  return { execute, loading, error };
};
