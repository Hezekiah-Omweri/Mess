import React from 'react';
import { Th, HStack, Text } from '@chakra-ui/react';
import { TriangleDownIcon, TriangleUpIcon } from '@chakra-ui/icons';

interface SortableThProps {
  field: string;
  currentSort: string;
  currentOrder: 'asc' | 'desc';
  onSort: (field: string) => void;
  children: React.ReactNode;
  isNumeric?: boolean;
}

export const SortableTh: React.FC<SortableThProps> = ({ field, currentSort, currentOrder, onSort, children, isNumeric }) => (
  <Th cursor="pointer" onClick={() => onSort(field)} isNumeric={isNumeric}>
    <HStack justify={isNumeric ? 'flex-end' : 'flex-start'}>
      <Text>{children}</Text>
      {currentSort === field && (currentOrder === 'asc' ? <TriangleUpIcon aria-label="sorted ascending" /> : <TriangleDownIcon aria-label="sorted descending" />)}
    </HStack>
  </Th>
);