import React from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  Text,
  VStack,
  Icon,
} from '@chakra-ui/react';
import { FaLock } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();

  const handleLoginRedirect = () => {
    onClose();
    navigate('/login');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Action Required</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <VStack spacing={4} align="center" textAlign="center">
            <Icon as={FaLock} boxSize={8} color="gray.500" />
            <Text fontWeight="bold">Please log in to continue.</Text>
            <Text>You need to be logged in to perform this action.</Text>
          </VStack>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" mr={3} onClick={onClose}>Cancel</Button>
          <Button colorScheme="purple" onClick={handleLoginRedirect}>Log In / Sign Up</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default LoginModal;