import React from 'react';
import { Box, VStack, HStack, Skeleton, SkeletonCircle, SkeletonText } from '@chakra-ui/react';

const MomentCardSkeleton = () => {
  return (
    <Box
      w="490px"
      h="98vh"
      position="relative"
      bg="gray.900" // A solid, dark background
      borderRadius="xl"
      overflow="hidden"
    >
      {/* Shimmering Skeleton as the base */}
      <Skeleton w="full" h="full" startColor="gray.800" endColor="gray.900" speed={1.2} />

      {/* Overlay for user info and text skeletons */}
      <Box
        position="absolute"
        bottom="0"
        left="0"
        w="100%"
        p={4}
        bg="linear-gradient(to top, rgba(0,0,0,0.6), transparent)"
        color="white"
      >
        <HStack spacing={3} mb={2}>
          <SkeletonCircle size="10" startColor="whiteAlpha.200" endColor="whiteAlpha.400" />
          <VStack align="start" spacing={2}>
            <Skeleton height="12px" width="100px" startColor="whiteAlpha.200" endColor="whiteAlpha.400" />
            <Skeleton height="10px" width="70px" startColor="whiteAlpha.200" endColor="whiteAlpha.400" />
          </VStack>
        </HStack>
        <SkeletonText mt="4" noOfLines={3} spacing="4" skeletonHeight="2" startColor="whiteAlpha.200" endColor="whiteAlpha.400" />
      </Box>
    </Box>
  );
};

export default MomentCardSkeleton;