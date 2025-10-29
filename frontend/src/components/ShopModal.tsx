import React from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Image,
  HStack,
  VStack,
  Text,
  Button,
  Divider,
} from '@chakra-ui/react';
import { FaPlus } from 'react-icons/fa';
import { Moment, Product } from '../types';

interface ShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  moment: Moment;
  products: Product[];
  currency: string;
  isCreator: boolean;
  handleChatToBuy: (productName: string) => void;
  onAddProductClick: () => void;
}

const ShopModal: React.FC<ShopModalProps> = ({
  isOpen,
  onClose,
  moment,
  products,
  currency,
  isCreator,
  handleChatToBuy,
  onAddProductClick,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered size="sm">
      <ModalOverlay />
      <ModalContent bg="white" color="black" borderRadius="xl" boxShadow="lg">
        <ModalHeader fontWeight="bold" borderBottomWidth="1px" borderColor="gray.200">
          Products
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody p={4}>
          <VStack spacing={4} align="stretch">
            {products.map((product) => (
              <React.Fragment key={product._id || product.name}>
                <Image src={product.image} alt={product.name} borderRadius="lg" objectFit="cover" boxSize="280px" mx="auto" />
                <Text fontSize="sm" color="gray.600" noOfLines={2}>
                  {product.description}
                </Text>
                <HStack justify="space-between" align="center">
                  <Text fontSize="xl" fontWeight="bold" color="green.600">
                    {currency} {product.price}
                  </Text>
                  <Button colorScheme="purple" onClick={() => handleChatToBuy(product.name)}>
                    Chat to Buy
                  </Button>
                </HStack>
                <Divider />
              </React.Fragment>
            ))}
            {isCreator && (
              <Button
                leftIcon={<FaPlus />}
                colorScheme="purple"
                size="sm"
                onClick={onAddProductClick}
              >
                Add Another Product
              </Button>
            )}
          </VStack>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default ShopModal;