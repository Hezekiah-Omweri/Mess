import React from 'react';
import { VStack, Icon, Text, Box, BoxProps } from '@chakra-ui/react';
import { IconType } from 'react-icons';

interface ActionItemProps extends BoxProps {
  icon: IconType;
  label?: string;
  isLoading?: boolean; // Accept the prop
  isActive?: boolean; // For liked, followed states
  activeColor?: string; // Color when active (e.g., red for liked)
}

export const ActionItem = React.forwardRef<HTMLDivElement, ActionItemProps>(
  ({ icon, label, isLoading, isActive, activeColor, ...rest }, ref) => { // Destructure new props
    // Determine icon color based on active state
    const iconColor = isActive ? (activeColor || "red.500") : "black";

    return (
      <VStack
        as="div"
        spacing={1}
        align="center"
        cursor="pointer"
        color="black"
        ref={ref}
        {...rest} // Pass the rest of the props
      >
        <Box
          bg="gray.100"
          borderRadius="full"
          p={2}
          w={10}
          h={10}
          display="flex"
          alignItems="center"
          justifyContent="center"
          _hover={{ bg: 'gray.200' }}
          transition="all 0.2s"
        >
          <Icon as={icon} boxSize={6} dropShadow="lg" color={iconColor} />
        </Box>
        {label && <Text fontSize="sm" fontWeight="bold">{label}</Text>}
      </VStack>
    );
  }
);
