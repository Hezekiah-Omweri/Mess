import React, { useState } from 'react';
import {
  Card,
  CardHeader,
  CardBody,
  Heading,
  HStack,
  Select,
  Box,
  Flex,
  Spinner,
  Button,
  Text,
  useDisclosure,
} from '@chakra-ui/react';
import { useWithdrawalManagement } from '../hooks/useWithdrawalManagement';
import WithdrawalTable from './WithdrawalTable';
import { SuspendWithdrawalDialog } from './SuspendWithdrawalDialog';
import { Withdrawal } from '../types';

interface WithdrawalsPanelProps {
  handleFilterChange: (
    setter: React.Dispatch<React.SetStateAction<string>>,
    pageSetter: React.Dispatch<React.SetStateAction<number>>
  ) => (e: React.ChangeEvent<HTMLSelectElement>) => void;
  handleSort: (
    field: string,
    currentField: string,
    setField: React.Dispatch<React.SetStateAction<string>>,
    setOrder: React.Dispatch<React.SetStateAction<'asc' | 'desc'>>
  ) => void;
}

const WithdrawalsPanel: React.FC<WithdrawalsPanelProps> = ({ handleFilterChange, handleSort }) => {
  const [withdrawalPage, setWithdrawalPage] = useState(1);
  const [withdrawalStatusFilter, setWithdrawalStatusFilter] = useState('');
  const [withdrawalSortField, setWithdrawalSortField] = useState('createdAt');
  const [withdrawalSortOrder, setWithdrawalSortOrder] = useState<'asc' | 'desc'>('desc');

  const { withdrawals: managedWithdrawals, pagination: managedWithdrawalPagination, loading: withdrawalsLoading, handleWithdrawalAction: performWithdrawalAction } = useWithdrawalManagement({
    page: withdrawalPage,
    statusFilter: withdrawalStatusFilter,
    sortField: withdrawalSortField,
    sortOrder: withdrawalSortOrder,
  });

  const [selectedWithdrawal, setSelectedWithdrawal] = useState<Withdrawal | null>(null);
  const { isOpen: isSuspendAlertOpen, onOpen: onSuspendAlertOpen, onClose: onSuspendAlertClose } = useDisclosure();
  const cancelRef = React.useRef<HTMLButtonElement>(null);

  return (
    <Card>
      <CardHeader>
        <Heading size="md">Withdrawal Management</Heading>
        <HStack spacing={4} mt={4}>
          <Select placeholder="Filter by status" w="200px" onChange={handleFilterChange(setWithdrawalStatusFilter, setWithdrawalPage)}>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="suspended">Suspended</option>
          </Select>
        </HStack>
      </CardHeader>
      <CardBody>
        <Box position="relative">
          {withdrawalsLoading && (
            <Flex position="absolute" top="0" left="0" right="0" bottom="0" bg="whiteAlpha.700" zIndex="1" align="center" justify="center" borderRadius="md">
              <Spinner size="xl" />
            </Flex>
          )}
          <WithdrawalTable
            withdrawals={managedWithdrawals}
            onApprove={(id) => performWithdrawalAction('approve', id)}
            onReject={(id) => performWithdrawalAction('reject', id)}
            onSuspend={(id) => {
              setSelectedWithdrawal(managedWithdrawals.find(w => w._id === id) || null);
              onSuspendAlertOpen();
            }}
            onUnsuspend={(id) => performWithdrawalAction('unsuspend', id)}
            sortField={withdrawalSortField}
            sortOrder={withdrawalSortOrder}
            onSort={(field) => handleSort(field, withdrawalSortField, setWithdrawalSortField, setWithdrawalSortOrder)}
          />
        </Box>
        <HStack mt={4} justify="flex-end">
          <Button onClick={() => setWithdrawalPage(p => p - 1)} isDisabled={withdrawalPage === 1}>Previous</Button>
          <Text>Page {managedWithdrawalPagination?.page} of {managedWithdrawalPagination?.pages}</Text>
          <Button onClick={() => setWithdrawalPage(p => p + 1)} isDisabled={withdrawalPage === managedWithdrawalPagination?.pages || managedWithdrawalPagination?.total === 0}>Next</Button>
        </HStack>
      </CardBody>
      <SuspendWithdrawalDialog
        isOpen={isSuspendAlertOpen}
        onClose={onSuspendAlertClose}
        onConfirm={async (details) => {
          if (selectedWithdrawal) {
            const success = await performWithdrawalAction('suspend', selectedWithdrawal._id, details);
            if (success) onSuspendAlertClose();
          }
        }}
        cancelRef={cancelRef}
      />
    </Card>
  );
};

export default WithdrawalsPanel;