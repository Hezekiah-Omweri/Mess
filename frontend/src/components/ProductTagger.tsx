import React from 'react';
import {
  VStack,
  Heading,
  SimpleGrid,
  Box,
  Image,
  Text,
  Checkbox,
  Button,
} from '@chakra-ui/react';

interface Product {
  id: string;
  name: string;
  image: string;
}

interface ProductTaggerProps {
  products: Product[];
  taggedProductIds: string[];
  onProductTag: (productId: string) => void;
  onDone: () => void;
}

const ProductTagger: React.FC<ProductTaggerProps> = ({ products, taggedProductIds, onProductTag, onDone }) => {
  return (
    <VStack spacing={4}>
      <Heading size="sm">Select products to feature in this moment</Heading>
      <SimpleGrid columns={3} spacing={4} w="full">
        {products.map(product => (
          <Box
            key={product.id}
            p={2}
            border="1px solid"
            borderColor={taggedProductIds.includes(product.id) ? 'purple.500' : 'gray.200'}
            borderRadius="md"
            cursor="pointer"
            onClick={() => onProductTag(product.id)}
            position="relative"
          >
            <Checkbox
              isChecked={taggedProductIds.includes(product.id)}
              position="absolute"
              top={2}
              right={2}
              colorScheme="purple"
            />
            <Image src={product.image} alt={product.name} borderRadius="md" mb={2} />
            <Text fontSize="xs" fontWeight="bold" noOfLines={2}>{product.name}</Text>
          </Box>
        ))}
      </SimpleGrid>
      <Button w="full" colorScheme="purple" onClick={onDone}>
        Done
      </Button>
    </VStack>
  );
};

export default ProductTagger;