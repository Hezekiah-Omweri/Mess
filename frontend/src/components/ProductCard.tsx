import React, { useState } from 'react';
import {
  Box,
  Image,
  Text,
  Badge,
  Button,
  VStack,
  HStack,
  Avatar,
  Flex,
  useColorModeValue,
  useToast,
} from '@chakra-ui/react';
import { FaShoppingCart, FaHeart } from 'react-icons/fa';
import { useAuth } from '../hooks/useAuth';
import { Product } from '../types';
import { useApiRequest } from '../hooks/useApiRequest';
import * as api from '../services/api';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { user } = useAuth();
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const toast = useToast();
  const [isFavorited, setIsFavorited] = useState(product.isFavorited || false);

  const { execute: executeAddToCart, loading: isAddingToCart } = useApiRequest(api.addToCart, {
    onSuccess: () => toast({ title: 'Added to cart!', status: 'success', duration: 2000 }),
    errorMessage: 'Failed to add to cart.'
  });

  const { execute: executeToggleFavorite, loading: isFavoriting } = useApiRequest(api.toggleFavorite, {
    onSuccess: () => setIsFavorited(prev => !prev),
    errorMessage: 'Failed to update favorite.'
  });

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click
    if (executeAddToCart) {
      executeAddToCart({ productId: product._id, quantity: 1 });
    } else {
      toast({ title: 'Feature not available', description: 'The "Add to Cart" functionality is not yet implemented.', status: 'warning' });
    }
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click
    if (executeToggleFavorite) {
      executeToggleFavorite(product._id);
    } else {
      toast({ title: 'Feature not available', description: 'The "Favorite" functionality is not yet implemented.', status: 'warning' });
    }
  };

  return (
    <Box
      bg={bgColor}
      borderWidth="1px"
      borderColor={borderColor}
      borderRadius="lg"
      overflow="hidden"
      shadow="md"
      transition="all 0.3s"
      _hover={{ shadow: 'lg', transform: 'translateY(-2px)' }}
      cursor="pointer"
    >
      {/* Product Image */}
      <Box position="relative">
        <Image
          src={product.image || '/placeholder-product.jpg'}
          alt={product.name}
          h="200px"
          w="100%"
          objectFit="cover"
        />
        <Button
          position="absolute"
          top={2}
          right={2}
          size="sm"
          variant={isFavorited ? 'solid' : 'ghost'}
          colorScheme={isFavorited ? 'red' : 'gray'}
          color={isFavorited ? 'white' : 'red.500'}
          isLoading={isFavoriting}
          onClick={handleToggleFavorite}
          _hover={{ bg: 'whiteAlpha.800' }}
        >
          <FaHeart />
        </Button>
      </Box>

      {/* Product Info */}
      <VStack p={4} align="stretch" spacing={2}>
        <Flex justify="space-between" align="center">
          <Text fontWeight="bold" fontSize="lg" color="green.500">
            KES {product.price.toLocaleString()}
          </Text>
        </Flex>

        <Text fontWeight="semibold" fontSize="md" noOfLines={2}>
          {product.name}
        </Text>

        <Text fontSize="sm" color="gray.600" noOfLines={2}>
          {product.description}
        </Text>

        {/* Action Buttons */}
        <HStack spacing={2} pt={2}>
          <Button
            leftIcon={<FaShoppingCart />}
            colorScheme="purple"
            size="sm"
            flex="1"
            isLoading={isAddingToCart}
            onClick={handleAddToCart}
          >
            Add to Cart
          </Button>
        </HStack>
      </VStack>
    </Box>
  );
};

export default ProductCard;
