import React from 'react';
import { Flex, IconButton, Heading, InputGroup, InputLeftElement, Input, Button } from '@chakra-ui/react';
import { ArrowBackIcon, SearchIcon, AddIcon } from '@chakra-ui/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

interface MomentsHeaderProps {
  onCreateMomentClick: () => void;
}

const MomentsHeader: React.FC<MomentsHeaderProps> = ({ onCreateMomentClick }) => {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <Flex as="header" align="center" justify="space-between" p={4} bg="white" borderBottomWidth="1px" borderColor="gray.200">
      <IconButton
        aria-label="Go back"
        icon={<ArrowBackIcon />}
        onClick={() => navigate(-1)} // Navigates to the previous page
        variant="ghost"
      />
      <Heading size="md" mx={4} flex={1} textAlign="center">Moments</Heading>
      <Flex align="center">
        <InputGroup maxW="200px" mr={2}>
          <InputLeftElement pointerEvents="none">
            <SearchIcon color="gray.300" />
          </InputLeftElement>
          <Input type="text" placeholder="Search" borderRadius="full" size="sm" />
        </InputGroup>
        {(user?.role === 'creator' || user?.role === 'admin') && (
          <Button colorScheme="purple" size="sm" onClick={() => navigate('/creator-dashboard')} mr={2}>
            Dashboard
          </Button>
        )}
        <IconButton
          aria-label="Create Moment"
          icon={<AddIcon />}
          onClick={onCreateMomentClick}
        />
      </Flex>
    </Flex>
  );
};

export default MomentsHeader;