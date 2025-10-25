import React from 'react';
import { Box, Progress, Text } from '@chakra-ui/react';

interface PasswordStrengthIndicatorProps {
  strength: number; // A number from 0 to 4
}

const PasswordStrengthIndicator: React.FC<PasswordStrengthIndicatorProps> = ({ strength }) => {
  const strengthLevels = [
    { label: 'Very Weak', color: 'red.500', value: 25 },
    { label: 'Weak', color: 'orange.500', value: 50 },
    { label: 'Good', color: 'yellow.500', value: 75 },
    { label: 'Strong', color: 'green.500', value: 100 },
  ];

  const currentLevel = strength > 0 ? strengthLevels[strength - 1] : null;

  return (
    <Box w="full" mt={2}>
      {currentLevel && (
        <>
          <Progress
            value={currentLevel.value}
            size="xs"
            colorScheme={
              strength === 1 ? 'red' :
              strength === 2 ? 'orange' :
              strength === 3 ? 'yellow' : 'green'
            }
            borderRadius="md"
          />
          <Text fontSize="xs" color={currentLevel.color} textAlign="right">
            {currentLevel.label}
          </Text>
        </>
      )}
    </Box>
  );
};

export default PasswordStrengthIndicator;