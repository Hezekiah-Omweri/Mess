import React from 'react';
import {
  HStack,
  VStack,
  SkeletonCircle,
  SkeletonText,
} from '@chakra-ui/react';

const CommentSkeleton = () => (
  <HStack spacing={4} w="full" py={2}>
    <SkeletonCircle size="10" />
    <VStack align="start" flex={1}>
      <SkeletonText noOfLines={1} skeletonHeight="3" w="100px" />
      <SkeletonText noOfLines={2} spacing="2" skeletonHeight="2" w="full" />
    </VStack>
  </HStack>
);

export default CommentSkeleton;