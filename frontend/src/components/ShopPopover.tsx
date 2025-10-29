import React, { useState } from 'react';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverArrow,
  PopoverCloseButton,
  PopoverHeader,
  PopoverBody,
  Image,
  HStack,
  VStack,
  Text,
  Button,
  IconButton,
  Tooltip,
  Divider,
  Box,
} from '@chakra-ui/react';
import { FaShoppingBag, FaPlus } from 'react-icons/fa';
import { Moment, Product } from '../types';
import { useAuth } from '../hooks/useAuth';
import { getCurrencyFromPhone } from '../utils/currency';
import AddProductModal from './AddProductModal';

interface ShopPopoverProps {
  moment: Moment;
  handleChatToBuy: (productName: string) => void;
  isUserGuest: boolean;
  onGuestAction: () => void;
  children?: React.ReactNode;
}

export const ShopPopover = React.forwardRef<HTMLDivElement, ShopPopoverProps>(({ moment, handleChatToBuy, isUserGuest, onGuestAction, children = null }, ref) => {
  const { user } = useAuth();
  const currency = user?.phone ? getCurrencyFromPhone(user.phone) : 'KES';
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);

  const isCreator = user && moment.creator._id === user._id;

  const [products, setProducts] = React.useState(moment.products || []);
  const handleProductAdded = (product: Product) => {
    setProducts((prevProducts) => [...prevProducts, product]);
    setIsAddProductModalOpen(false);
  };

  const handleAddProductClick = () => {
    setIsAddProductModalOpen(true);
  };

  const hasProducts = products && products.length > 0;

  return (
    <>
      <Popover placement="right-start" isLazy>
        <PopoverTrigger>
          <Box onClick={(e) => {
            if (isUserGuest) {
              e.preventDefault(); // Prevent popover from trying to open
              onGuestAction();
            }
          }}>
            {children}
          </Box>
        </PopoverTrigger>
          <PopoverContent bg="white" color="black" borderColor="gray.200" w="323px" borderRadius="xl" boxShadow="lg">
            <PopoverArrow bg="white" />
            <PopoverCloseButton />
            <PopoverHeader fontWeight="bold" borderBottomWidth="1px" borderColor="gray.200">
              Products
            </PopoverHeader>
            <PopoverBody p={4}>
              <VStack spacing={4} align="stretch">
                {products.map((product) => (
                  <React.Fragment key={product._id || product.name}>
                    <Image src={product.image} alt={product.name} borderRadius="lg" objectFit="cover" boxSize="266px" mx="auto" />
                    <Text fontSize="sm" color="gray.600" noOfLines={2}>
                      {product.description}
                    </Text>
                    <HStack justify="space-between" align="center">
                      <Text fontSize="xl" fontWeight="bold" color="green.600">
                        {currency} {product.price}
                      </Text>
                      <Button colorScheme="green" onClick={() => handleChatToBuy(product.name)}>
                        Chat to Buy
                      </Button>
                    </HStack>
                    <Divider />
                  </React.Fragment>
                ))}
                {isCreator && (
                  <Button leftIcon={<FaPlus />} colorScheme="purple" size="sm" onClick={handleAddProductClick}>
                    Add Another Product
                  </Button>
                )}
              </VStack>
            </PopoverBody>
          </PopoverContent>
        </Popover>
        <AddProductModal
          isOpen={isAddProductModalOpen}
          onClose={() => setIsAddProductModalOpen(false)}
          momentId={moment._id}
          onProductAdded={handleProductAdded}
        />
    </>
  );
});
