import React, { useState } from 'react';
import {
  Card,
  CardHeader,
  CardBody,
  Heading,
  HStack,
  Input,
  Select,
  Box,
  Flex,
  Spinner,
  Button,
  Text,
} from '@chakra-ui/react';
import UserTable from './UserTable';
import { User } from '../context/AuthContext';
import { PaginationData } from '../types';

interface UsersPanelProps {
  users: User[];
  pagination: PaginationData | null;
  loading: boolean;
  userSearchInput: string;
  onSearchChange: (value: string) => void;
  onRoleFilterChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onStatusFilterChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  sortField: string;
  sortOrder: 'asc' | 'desc';
  onSort: (field: string) => void;
  onPageChange: (page: number) => void;
  onViewDetails: (user: User) => void;
}

const UsersPanel: React.FC<UsersPanelProps> = ({
  users,
  pagination,
  loading,
  userSearchInput,
  onSearchChange,
  onRoleFilterChange,
  onStatusFilterChange,
  sortField,
  sortOrder,
  onSort,
  onPageChange,
  onViewDetails,
}) => {
  return (
    <Card>
      <CardHeader>
        <Heading size="md">User Management</Heading>
        <HStack spacing={4} mt={4}>
          <Input
            placeholder="Search by name or email..."
            value={userSearchInput}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          <Select placeholder="Filter by role" w="200px" onChange={onRoleFilterChange}>
            <option value="user">User</option>
            <option value="creator">Creator</option>
            <option value="admin">Admin</option>
          </Select>
          <Select placeholder="Filter by status" w="200px" onChange={onStatusFilterChange}>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="banned">Banned</option>
          </Select>
        </HStack>
      </CardHeader>
      <CardBody>
        <Box position="relative">
          {loading && (
            <Flex position="absolute" top="0" left="0" right="0" bottom="0" bg="whiteAlpha.700" zIndex="1" align="center" justify="center" borderRadius="md">
              <Spinner size="xl" />
            </Flex>
          )}
          <UserTable
            users={users}
            onViewDetails={onViewDetails}
            sortField={sortField}
            sortOrder={sortOrder}
            onSort={onSort}
          />
        </Box>
        <HStack mt={4} justify="flex-end">
          <Button
            onClick={() => onPageChange(pagination?.page ? pagination.page - 1 : 1)}
            isDisabled={pagination?.page === 1}
          >
            Previous
          </Button>
          <Text>Page {pagination?.page} of {pagination?.pages}</Text>
          <Button
            onClick={() => onPageChange(pagination?.page ? pagination.page + 1 : 1)}
            isDisabled={pagination?.page === pagination?.pages || pagination?.total === 0}
          >
            Next
          </Button>
        </HStack>
      </CardBody>
    </Card>
  );
};

export default UsersPanel;