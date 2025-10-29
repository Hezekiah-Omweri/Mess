import React from 'react';
import { Box, Flex, Skeleton, SkeletonCircle, SkeletonText, VStack, HStack } from '@chakra-ui/react';

const ProfileHeaderSkeleton: React.FC = () => {
  return (
    <>
      <Box position="relative" bg="gray.50">
        <Skeleton w="100%" h={{ base: '150px', md: '250px' }} />
        <SkeletonCircle
          boxSize="160px"
          position="absolute"
          bottom="-80px"
          left={{ base: '50%', md: '24px' }}
          transform={{ base: 'translateX(-50%)', md: 'none' }}
          border="4px solid"
          borderColor="gray.50"
        />
      </Box>

      <Flex direction={{ base: 'column', md: 'row' }} justify="space-between" align="center" pt={{ base: '90px', md: 4 }} px={6}>
        <VStack align={{ base: 'center', md: 'start' }} spacing={2} pl={{ md: '180px' }}>
          <SkeletonText noOfLines={2} spacing="3" w="200px" />
        </VStack>

        <HStack spacing={8} pt={{ base: 4, md: 0 }} justify="center">
          {[...Array(3)].map((_, i) => (
            <VStack key={i} spacing={1}>
              <Skeleton height="20px" width="40px" />
              <Skeleton height="14px" width="60px" />
            </VStack>
          ))}
        </HStack>
      </Flex>

      <HStack p={6} pt={2} w="full" spacing={2} pl={{ md: '204px' }}>
        <Skeleton height="40px" flex={1} />
        <Skeleton height="40px" flex={1} />
        <Skeleton height="40px" flex={1} />
      </HStack>

      <Box px={6} pl={{ md: '204px' }}>
        <SkeletonText noOfLines={2} spacing="3" />
      </Box>
    </>
  );
};

export default ProfileHeaderSkeleton;