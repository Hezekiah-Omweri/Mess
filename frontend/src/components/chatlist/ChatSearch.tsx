import React from 'react';
import { Box, Input, InputGroup, InputLeftElement } from '@chakra-ui/react';
import { SearchIcon } from '@chakra-ui/icons';

interface ChatSearchProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
}

const ChatSearch: React.FC<ChatSearchProps> = ({ searchTerm, onSearchChange }) => {
  return (
    <Box px={3} py={3} bg="#f0f2f5">
      <InputGroup>
        <InputLeftElement pointerEvents="none" h="36px">
          <SearchIcon color="#54656f" boxSize="16px" />
        </InputLeftElement>
        <Input
          placeholder="Search or start new chat"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          bg="white"
          border="none"
          borderRadius="8px"
          h="36px"
          fontSize="14px"
          color="#3b4a54"
          _placeholder={{ color: '#8696a0' }}
          _focus={{ border: 'none', boxShadow: 'none' }}
        />
      </InputGroup>
    </Box>
  );
};

export default ChatSearch;