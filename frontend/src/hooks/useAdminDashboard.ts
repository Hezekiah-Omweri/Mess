import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { useApiRequest } from './useApiRequest';

// Define more specific types for the dashboard
interface AdminStats {
  users: { total: number; creators: number; admins: number; suspended: number; banned: number; };
  withdrawals: { total: number; pending: number; approved: number; rejected: number; suspended: number; };
  content: { groups: number; moments: number; };
}

export const useAdminDashboard = (isAdmin: boolean | undefined) => {
  const [stats, setStats] = useState<AdminStats | null>(null);

  const { execute: fetchStats, loading, error } = useApiRequest(
    async () => await api.get('/admin/stats'),
    {
      onSuccess: (response) => {
        if (response.data.success) {
          setStats(response.data.data);
        }
      },
      errorMessage: 'Failed to fetch admin statistics.'
    }
  );

  useEffect(() => {
    if (isAdmin) {
      fetchStats();
    }
  }, [isAdmin, fetchStats]);

  return { stats, loading, error, refreshData: fetchStats };
};