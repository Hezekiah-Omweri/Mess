import { useState, useEffect, useCallback } from 'react';
import { useApiRequest } from './useApiRequest';
import { api } from '../services/api';
import { User } from '../context/AuthContext';

interface UserPagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

interface UseUserManagementProps {
  page: number;
  search: string;
  roleFilter: string;
  statusFilter: string;
  sortField: string;
  sortOrder: 'asc' | 'desc';
}

export const useUserActions = (refreshCallback: () => void) => {
  const { execute: performUserAction, loading: actionLoading } = useApiRequest(
    async (params: { action: string; userId: string; details?: object }) => {
      const { action, userId, details } = params;
      const url = action === 'delete' ? `/admin/users/${userId}` : `/admin/users/${userId}/${action}`;
      const method = action === 'delete' ? 'DELETE' : 'PUT';
      const { data } = await api.request({ url, method, data: details && Object.keys(details).length > 0 ? details : undefined });
      return data;
    },
    {
      onSuccess: refreshCallback,
      successMessage: (params) => `User ${params.action}${params.action.endsWith('e') ? 'd' : 'ed'} successfully.`
    }
  );

  const { execute: performUpdateRole, loading: updateRoleLoading } = useApiRequest(
    async (params: { userId: string; newRole: string }) => {
      const { userId, newRole } = params;
      const { data } = await api.put(`/admin/users/${userId}/role`, { role: newRole });
      return data;
    },
    { onSuccess: refreshCallback, successMessage: "User role updated successfully." }
  );

  return {
    handleUserAction: async (action: string, userId: string, details: { reason?: string; duration?: number } = {}) => {
      const response = await performUserAction({ action, userId, details });
      return response?.success;
    },
    handleUpdateRole: async (userId: string, newRole: string) => {
      const response = await performUpdateRole({ userId, newRole });
      return response?.success;
    },
    actionLoading: actionLoading || updateRoleLoading,
  };
};

export const useUserManagement = ({ page, search, roleFilter, statusFilter, sortField, sortOrder }: UseUserManagementProps) => {
  const [users, setUsers] = useState<User[]>([]);
  const [pagination, setPagination] = useState<UserPagination | null>(null);
  
  const { execute: fetchUsers, loading } = useApiRequest(
    async (params: UseUserManagementProps) => {
      const { page, search, roleFilter, statusFilter, sortField, sortOrder } = params;
      const sort = { [sortField]: sortOrder };
      const apiParams = { page, limit: 10, search, role: roleFilter, status: statusFilter, sort: JSON.stringify(sort) };
      return await api.get('/admin/users', { params: apiParams });
    },
    {
      onSuccess: (response) => {
        if (response.data.success) {
          setUsers(response.data.data.users || []);
          setPagination(response.data.data.pagination);
        }
      },
      errorMessage: 'Could not load user data.'
    }
  );

  useEffect(() => {
    fetchUsers({ page, search, roleFilter, statusFilter, sortField, sortOrder });
  }, [page, search, roleFilter, statusFilter, sortField, sortOrder, fetchUsers]);

  const refreshUsers = () => fetchUsers({ page, search, roleFilter, statusFilter, sortField, sortOrder });
  const { handleUserAction, handleUpdateRole, actionLoading } = useUserActions(refreshUsers);

  return {
    users,
    pagination,
    loading,
    refreshUsers,
    handleUserAction,
    handleUpdateRole,
    actionLoading,
  };
};