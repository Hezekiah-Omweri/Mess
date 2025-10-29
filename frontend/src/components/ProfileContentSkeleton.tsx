import React from 'react';
import { Box, SimpleGrid, Skeleton, SkeletonText, VStack } from '@chakra-ui/react';

const ProfileContentSkeleton: React.FC = () => {
  return (
    <VStack align="stretch" pt={4} spacing={4}>
      <SkeletonText noOfLines={1} skeletonHeight="40px" w="200px" />
      <SimpleGrid columns={{ base: 3, md: 4, lg: 6 }} spacing={1}>
        {Array.from({ length: 12 }).map((_, index) => (
          <Skeleton
            key={index}
            aspectRatio={9 / 16}
            w="100%"
            h="auto"
          />
        ))}
      </SimpleGrid>
    </VStack>
  );
};

export default ProfileContentSkeleton;