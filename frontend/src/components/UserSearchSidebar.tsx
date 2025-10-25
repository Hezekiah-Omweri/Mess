import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Box,
  VStack,
  InputGroup,
  InputLeftElement,
  Input,
  Text,
  Spinner,
  Flex,
  Avatar,
  HStack,
  Heading,
  useColorModeValue,
  InputRightElement,
  IconButton,
} from '@chakra-ui/react';
import { AnimatePresence, motion } from 'framer-motion';
import { SearchIcon, CloseIcon } from '@chakra-ui/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useDebounce } from '../hooks/useDebounce';
import { useApiRequest } from '../hooks/useApiRequest';
import { searchUsers } from '../services/api';
import { User } from '../types';

const SearchResultItem: React.FC<{ user: User }> = ({ user }) => {
  const navigate = useNavigate();
  const hoverBg = useColorModeValue('gray.100', 'gray.700');
  return (
    <HStack
      w="full"
      p={2.5}
      borderRadius="md"
      cursor="pointer"
      _hover={{ bg: hoverBg }}
      onClick={() => navigate(`/profile/${user.username}`)}
    >
      <Avatar size="sm" src={user.avatar} name={user.name} />
      <VStack align="start" spacing={0}>
        <Text fontSize="sm" fontWeight="medium">{user.name}</Text>
        <Text fontSize="xs" color="gray.500">@{user.username}</Text>
      </VStack>
    </HStack>
  );
};

interface UserSearchSidebarProps {
  isSearchActive: boolean;
  setSearchActive: (isActive: boolean) => void;
}

const UserSearchSidebar: React.FC<UserSearchSidebarProps> = ({ isSearchActive, setSearchActive }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<User[]>([]);
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const { user } = useAuth();

  const { execute: executeSearch, loading } = useApiRequest(searchUsers, {
    onSuccess: (data) => setResults(data),
    errorMessage: 'Failed to search users.',
  });

  useEffect(() => {
    if (debouncedSearchTerm.trim()) {
      executeSearch(debouncedSearchTerm);
    } else {
      setResults([]);
    }
  }, [debouncedSearchTerm, executeSearch]);

  const { friends, following, global } = useMemo(() => {
    const friends: User[] = [];
    const following: User[] = [];
    const global: User[] = [];

    results.forEach(resultUser => {
      if (resultUser._id === user?._id) return; // Exclude self
      if (user?.friends?.includes(resultUser._id)) {
        friends.push(resultUser);
      } else if (user?.following?.includes(resultUser._id)) {
        following.push(resultUser);
      } else {
        global.push(resultUser);
      }
    });

    return { friends, following, global };
  }, [results, user]);

  return (
    <VStack
      w="300px"
      p={3}
      spacing={4}
      align="stretch"
      h="100vh"
      overflowY="hidden"
      borderLeftWidth={isSearchActive || searchTerm ? "1px" : "0px"}
      borderColor={useColorModeValue('blackAlpha.200', 'whiteAlpha.200')}
      transition="border-width 0.2s"
    >
      <HStack w="full">
        <InputGroup>
          {!isSearchActive && !searchTerm && (
            <InputLeftElement pointerEvents="none" children={<SearchIcon color="gray.400" />} />
          )}
          <Input
            placeholder="Search for users..."
            value={searchTerm}
            onFocus={() => setSearchActive(true)}
            onChange={(e) => setSearchTerm(e.target.value)}
            borderRadius="full"
            bg={useColorModeValue('gray.100', 'gray.700')}
            borderColor="transparent"
            _placeholder={{ color: 'gray.500' }}
            _focusVisible={{
              boxShadow: 'none',
            }}
          />
        </InputGroup>
        {isSearchActive && (
          <IconButton
            aria-label="Cancel search"
            icon={<CloseIcon />}
            size="sm"
            isRound
            variant="ghost"
            onClick={() => {
              setSearchTerm('');
              setSearchActive(false);
            }}
          />
        )}
      </HStack>

      {/* Wrapper for search results */}
      <VStack
        spacing={2}
        align="stretch"
        overflowY="auto"
        flex="1"
        hidden={!isSearchActive}
        onMouseDown={(e) => e.preventDefault()}
        css={{ '&::-webkit-scrollbar': { display: 'none' }, msOverflowStyle: 'none', scrollbarWidth: 'none' }}
      >
        {loading && <Flex justify="center" p={4}><Spinner color="purple.500" /></Flex>}
        {!loading && debouncedSearchTerm && results.length === 0 && <Text color="gray.500" textAlign="center" p={4}>No users found.</Text>}
        {friends.length > 0 && <><Heading size="xs" color="gray.500" mb={1}>Friends</Heading>{friends.map(u => <SearchResultItem key={u._id} user={u} />)}</>}
        {following.length > 0 && <><Heading size="xs" color="gray.500" pt={friends.length > 0 ? 4 : 0} mb={1}>Following</Heading>{following.map(u => <SearchResultItem key={u._id} user={u} />)}</>}
        {global.length > 0 && <><Heading size="xs" color="gray.500" pt={friends.length > 0 || following.length > 0 ? 4 : 0} mb={1}>Global Results</Heading>{global.map(u => <SearchResultItem key={u._id} user={u} />)}</>}
      </VStack>
    </VStack>
  );
};

export default UserSearchSidebar;