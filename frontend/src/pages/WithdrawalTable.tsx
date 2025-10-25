import React from 'react';
import {
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Badge,
  Button,
  ButtonGroup,
  Text,
  HStack,
} from '@chakra-ui/react';
import { Withdrawal } from '../types';
import { formatCurrency } from '../utils/currency';
import { SortableTh } from '../components/SortableTh';

interface WithdrawalTableProps {
  withdrawals: Withdrawal[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onSuspend: (id: string) => void;
  onUnsuspend: (id: string) => void;
  sortField: string;
  sortOrder: 'asc' | 'desc';
  onSort: (field: string) => void;
}

const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
        case 'approved': return <Badge colorScheme="green">Approved</Badge>;
        case 'pending': return <Badge colorScheme="yellow">Pending</Badge>;
        case 'rejected': return <Badge colorScheme="red">Rejected</Badge>;
        case 'suspended': return <Badge colorScheme="orange">Suspended</Badge>;
        default: return <Badge>{status}</Badge>;
    }
}

const WithdrawalTable: React.FC<WithdrawalTableProps> = ({
  withdrawals,
  onApprove,
  onReject,
  onSuspend,
  onUnsuspend,
  sortField,
  sortOrder,
  onSort,
}) => {
  return (
    <Table variant="simple">
      <Thead>
        <Tr>
          <SortableTh field="requester.name" currentSort={sortField} currentOrder={sortOrder} onSort={onSort}>User</SortableTh>
          <SortableTh field="amount" currentSort={sortField} currentOrder={sortOrder} onSort={onSort} isNumeric>Amount</SortableTh>
          <SortableTh field="status" currentSort={sortField} currentOrder={sortOrder} onSort={onSort}>Status</SortableTh>
          <SortableTh field="createdAt" currentSort={sortField} currentOrder={sortOrder} onSort={onSort}>Date</SortableTh>
          <Th>Actions</Th>
        </Tr>
      </Thead>
      <Tbody>
        {withdrawals.map((w) => (
          <Tr key={w._id}>
            <Td>
                <Text fontWeight="medium">{w.requester.name}</Text>
                <Text fontSize="sm" color="gray.500">{w.requester.email}</Text>
            </Td>
            <Td isNumeric>{formatCurrency(w.amount, 'KES')}</Td> {/* Assuming KES, might need to be dynamic */}
            <Td>{getStatusBadge(w.status)}</Td>
            <Td>{new Date(w.createdAt).toLocaleDateString()}</Td>
            <Td>
              <ButtonGroup size="sm" variant="outline">
                {w.status === 'pending' && (
                  <>
                    <Button colorScheme="green" onClick={() => onApprove(w._id)}>Approve</Button>
                    <Button colorScheme="red" onClick={() => onReject(w._id)}>Reject</Button>
                  </>
                )}
                {w.status === 'suspended' ? (
                  <Button colorScheme="teal" onClick={() => onUnsuspend(w._id)}>Unsuspend</Button>
                ) : (
                  w.status !== 'rejected' && (
                    <Button colorScheme="orange" onClick={() => onSuspend(w._id)}>Suspend</Button>
                  )
                )}
              </ButtonGroup>
            </Td>
          </Tr>
        ))}
      </Tbody>
    </Table>
  );
};

export default WithdrawalTable;