import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@chakra-ui/react';
import { useApiRequest } from './useApiRequest';
import { api } from '../services/api';
import { Withdrawal } from '../types';

interface WithdrawalPagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

interface UseWithdrawalManagementProps {
  page: number;
  statusFilter: string;
  sortField: string;
  sortOrder: 'asc' | 'desc';
}

export const useWithdrawalManagement = ({ page, statusFilter, sortField, sortOrder }: UseWithdrawalManagementProps) => {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [pagination, setPagination] = useState<WithdrawalPagination | null>(null);

  const { execute: fetchWithdrawals, loading } = useApiRequest(
    async (params: UseWithdrawalManagementProps) => {
      const sort = { [params.sortField]: params.sortOrder };
      const apiParams = { page: params.page, limit: 10, status: params.statusFilter, sort: JSON.stringify(sort) };
      return await api.get('/admin/withdrawals', { params: apiParams });
    },
    {
      onSuccess: (response) => {
        if (response.data.success) {
          setWithdrawals(response.data.data.withdrawals || []);
          setPagination(response.data.data.pagination);
        }
      },
      errorMessage: 'Could not load withdrawal data.'
    }
  );

  useEffect(() => {
    fetchWithdrawals({ page, statusFilter, sortField, sortOrder });
  }, [page, statusFilter, sortField, sortOrder, fetchWithdrawals]);

  const { execute: performWithdrawalAction, loading: actionLoading } = useApiRequest(
    async (params: { action: string; withdrawalId: string; details?: object }) => {
      const { action, withdrawalId, details } = params;
      const url = `/admin/withdrawals/${withdrawalId}/${action}`;
      const { data } = await api.put(url, details && Object.keys(details).length > 0 ? details : undefined);
      return data;
    },
    {
      onSuccess: () => fetchWithdrawals({ page, statusFilter, sortField, sortOrder }),
      successMessage: (params) => `Withdrawal ${params.action}${params.action.endsWith('e') ? 'd' : 'ed'} successfully.`
    }
  );

  const handleWithdrawalAction = async (action: string, withdrawalId: string, details: { reason?: string; duration?: number } = {}) => {
    const response = await performWithdrawalAction({ action, withdrawalId, details });
    return response?.success;
  };

  return { withdrawals, pagination, loading, actionLoading, refreshWithdrawals: () => fetchWithdrawals({ page, statusFilter, sortField, sortOrder }), handleWithdrawalAction };
};