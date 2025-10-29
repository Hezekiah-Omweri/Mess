import React from 'react';
import {
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Button,
  Avatar,
  HStack,
  Text,
  VStack,
  Badge,
  Box,
  Icon,
} from '@chakra-ui/react';
import { TriangleDownIcon, TriangleUpIcon } from '@chakra-ui/icons';
import { User } from '../context/AuthContext';

interface UserTableProps {
  users: User[];
  onViewDetails: (user: User) => void;
  sortField: string;
  sortOrder: 'asc' | 'desc';
  onSort: (field: string) => void;
}

const getRoleBadgeColor = (role: string) => {
  switch (role) {
    case 'admin':
      return 'red';
    case 'creator':
      return 'purple';
    default:
      return 'gray';
  }
};

const SortableHeader: React.FC<{ field: string; label: string; onSort: (field: string) => void; sortField: string; sortOrder: 'asc' | 'desc' }> = ({ field, label, onSort, sortField, sortOrder }) => {
  const isCurrentSortField = sortField === field;
  return (
    <Th cursor="pointer" onClick={() => onSort(field)}>
      <HStack spacing={2}>
        <Text>{label}</Text>
        {isCurrentSortField && (
          <Icon as={sortOrder === 'asc' ? TriangleUpIcon : TriangleDownIcon} boxSize={3} />
        )}
      </HStack>
    </Th>
  );
};

const UserTable: React.FC<UserTableProps> = ({ users, onViewDetails, sortField, sortOrder, onSort }) => {
  return (
    <Box overflowX="auto">
      <Table variant="simple">
        <Thead>
          <Tr>
            <Th>User</Th>
            <SortableHeader field="email" label="Email" onSort={onSort} sortField={sortField} sortOrder={sortOrder} />
            <SortableHeader field="role" label="Role" onSort={onSort} sortField={sortField} sortOrder={sortOrder} />
            <SortableHeader field="country" label="Country" onSort={onSort} sortField={sortField} sortOrder={sortOrder} />
            <SortableHeader field="createdAt" label="Joined" onSort={onSort} sortField={sortField} sortOrder={sortOrder} />
            <Th>Actions</Th>
          </Tr>
        </Thead>
        <Tbody>
          {users.map((user) => (
            <Tr key={user._id}>
              <Td>
                <HStack>
                  <Avatar size="sm" name={user.name} src={user.avatar} />
                  <VStack align="start" spacing={0}>
                    <Text fontWeight="bold">{user.name}</Text>
                    <Text fontSize="xs" color="gray.500">@{user.username}</Text>
                  </VStack>
                </HStack>
              </Td>
              <Td>{user.email}</Td>
              <Td>
                <Badge colorScheme={getRoleBadgeColor(user.role)}>{user.role}</Badge>
              </Td>
              <Td>{user.country || 'N/A'}</Td>
              <Td>{new Date(user.createdAt).toLocaleDateString()}</Td>
              <Td>
                <Button size="sm" onClick={() => onViewDetails(user)}>
                  View Details
                </Button>
              </Td>
            </Tr>
          ))}
        </Tbody>
      </Table>
    </Box>
  );
};

export default UserTable;