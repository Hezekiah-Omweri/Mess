import React from 'react';
import { Flex, Spinner } from '@chakra-ui/react';

const FullScreenLoader: React.FC = () => {
  return (
    <Flex
      minHeight="100vh"
      width="full"
      align="center"
      justifyContent="center"
      bg="gray.50"
    >
      <Spinner size="xl" color="purple.500" />
    </Flex>
  );
};

export default FullScreenLoader;