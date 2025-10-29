import { extendTheme } from '@chakra-ui/react';

const theme = extendTheme({
  colors: {
    brand: {
      50: '#e3f2fd',
      100: '#bbdefb',
      200: '#90caf9',
      300: '#64b5f6',
      400: '#42a5f5',
      500: '#2196f3', // The primary brand color
      600: '#1e88e5',
      700: '#1976d2',
      800: '#1565c0',
      900: '#0d47a1',
    },
    // Define chakra-specific colors if they are being used as CSS variables
    // and are not implicitly provided by Chakra's default theme.
    // This resolves the "--chakra-colors-chakra-border-color is not defined" error.
    chakra: {
      'border-color': 'gray.200', // Default border color
    },
  },
  styles: {
    global: {
      'a': { color: 'brand.500', _hover: { textDecoration: 'underline' } },
    },
  },
  fonts: {
    heading: `'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif`,
    body: `'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif`,
    mono: `'Menlo', 'Monaco', 'Consolas', 'Liberation Mono', 'Courier New', monospace`,
  },
  textStyles: {
    subheading: {
      fontSize: ['md', 'lg'],
      fontWeight: 'semibold',
      lineHeight: 'short',
    },
    normalText: {
      fontSize: ['sm', 'md'],
      lineHeight: 'base',
    },
    timestamp: {
      fontSize: ['xs', 'sm'],
      color: 'gray.500',
    },
  },
  // You can add more customizations here, like colors, components, etc.
});

export default theme;