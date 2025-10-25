import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Box, Text, Button, VStack } from '@chakra-ui/react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  componentName?: string; // Optional prop to identify which component crashed
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(_: Error): ErrorBoundaryState {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error: _, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error in ErrorBoundary:", error, errorInfo);
    this.setState({ error, errorInfo });
    // You can also log error messages to an error reporting service here
    // For example: Sentry.captureException(error, { extra: errorInfo });
  }

  public render() {
    if (this.state.hasError) {
      // You can render any custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }
      return (
        <VStack p={4} borderWidth="1px" borderRadius="lg" borderColor="red.300" bg="red.50" color="red.800" m={4}>
          <Text fontSize="lg" fontWeight="bold">
            Oops! Something went wrong in {this.props.componentName || 'a component'}.
          </Text>
          <Text fontSize="sm">
            Please try refreshing the page or contact support if the issue persists.
          </Text>
          {process.env.NODE_ENV === 'development' && (
            <Box mt={4} textAlign="left" w="full">
              <Text fontWeight="bold">Error Details:</Text>
              <Text fontSize="xs" fontFamily="monospace" whiteSpace="pre-wrap">{this.state.error?.toString()}</Text>
              <Text fontSize="xs" fontFamily="monospace" whiteSpace="pre-wrap">{this.state.errorInfo?.componentStack}</Text>
            </Box>
          )}
          <Button onClick={() => window.location.reload()} colorScheme="red" mt={4}>Refresh Page</Button>
        </VStack>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;