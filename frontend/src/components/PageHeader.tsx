import React from 'react';
import { Box, Flex, HStack, Text, Icon, Spacer } from '@chakra-ui/react';

const SemaChatLogo = () => (
  <Flex
    w="20px"
    h="20px"
    bg="purple.500"
    color="white"
    borderRadius="md"
    align="center"
    justify="center"
    fontWeight="extrabold"
    fontSize="sm"
    lineHeight="1"
  >
    S
  </Flex>
);

const PageHeader: React.FC = () => {
  return (
    <Flex
      as="header"
      h="40px"
      px={4}
      w="100%"
      align="center"
      justify="space-between"
      bg="white"
      borderBottom="1px solid"
      borderColor="gray.200"
      boxShadow="sm"
    >
      <HStack spacing={2} color="purple.500">
        <SemaChatLogo />
        <Text fontSize="md" fontWeight="bold">
          SemaChat
        </Text>
      </HStack>
      <Spacer />
      {/* Future global actions like a search bar or user menu can go here */}
    </Flex>
  );
};

export default PageHeader;