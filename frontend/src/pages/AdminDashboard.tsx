import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Box, Heading, VStack, useToast, Spinner, Flex, Input, InputGroup, InputLeftElement, SimpleGrid, Stat, StatLabel, StatNumber, Divider, Card, CardHeader, CardBody, FormControl, FormLabel, Textarea, Select, Button, HStack, IconButton } from '@chakra-ui/react';
import { SearchIcon, ArrowBackIcon } from '@chakra-ui/icons';
import * as api from '../services/api';
import { useApiRequest, ApiError } from '../hooks/useApiRequest';
import { User } from '../context/AuthContext';
import UserTable from './UserTable';
import { UserDetailsModal, SuspendUserDialog, BanUserDialog, DeleteUserDialog, RoleChangeDialog, SuspendWithdrawalsDialog } from './UserActionModals';
import { useDisclosure } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import UserGrowthChart from './UserGrowthChart';
import UserGeoTable from './UserGeoTable';
import ReportsPanel from './ReportsPanel';

const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [countryFilter, setCountryFilter] = useState('');
  const [sortField, setSortField] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [newRole, setNewRole] = useState('');
  const [stats, setStats] = useState({
    totalRevenue: 0,
    pendingWithdrawals: 0,
    totalUsers: 0,
    activeUsers: 0,
  });
  const [announcement, setAnnouncement] = useState('');
  const [targetAudience, setTargetAudience] = useState('all');

  const navigate = useNavigate();
  const toast = useToast();
  const { isOpen: isDetailsOpen, onOpen: onDetailsOpen, onClose: onDetailsClose } = useDisclosure();
  const { isOpen: isRoleDialogOpen, onOpen: onRoleDialogOpen, onClose: onRoleDialogClose } = useDisclosure();
  const { isOpen: isSuspendDialogOpen, onOpen: onSuspendDialogOpen, onClose: onSuspendDialogClose } = useDisclosure();
  const { isOpen: isBanDialogOpen, onOpen: onBanDialogOpen, onClose: onBanDialogClose } = useDisclosure();
  const { isOpen: isSuspendWithdrawalsDialogOpen, onOpen: onSuspendWithdrawalsDialogOpen, onClose: onSuspendWithdrawalsDialogClose } = useDisclosure();
  const { isOpen: isDeleteDialogOpen, onOpen: onDeleteDialogOpen, onClose: onDeleteDialogClose } = useDisclosure();
  const cancelRef = React.useRef<HTMLButtonElement>(null);

  const { execute: fetchUsers, loading: loadingUsers } = useApiRequest(api.searchUsers, {
    onSuccess: (data) => {
      setUsers(data);
      // Calculate stats from the fetched user data
      const onlineUsers = data.filter((user: User) => user.status === 'online').length;
      setStats(prevStats => ({
        ...prevStats,
        totalUsers: data.length,
        activeUsers: onlineUsers,
      }));
    },
    errorMessage: 'Failed to fetch users.',
  });

  // API request hooks for user actions
  const { execute: executeUpdateRole } = useApiRequest(api.updateUserRole, {
    onSuccess: () => { toast({ title: 'User role updated.', status: 'success' }); fetchUsers(''); onRoleDialogClose(); onDetailsClose(); },
    errorMessage: 'Failed to update role.'
  });

  const { execute: executeSuspendUser } = useApiRequest(api.suspendUser, {
    onSuccess: () => { toast({ title: 'User suspended.', status: 'success' }); fetchUsers(''); onSuspendDialogClose(); onDetailsClose(); },
    errorMessage: 'Failed to suspend user.'
  });

  const { execute: executeBanUser } = useApiRequest(api.banUser, {
    onSuccess: () => { toast({ title: 'User banned.', status: 'success' }); fetchUsers(''); onBanDialogClose(); onDetailsClose(); },
    errorMessage: 'Failed to ban user.'
  });

  const { execute: executeSuspendWithdrawals } = useApiRequest(api.suspendUserWithdrawals, {
    onSuccess: () => { toast({ title: 'User withdrawals suspended.', status: 'success' }); fetchUsers(''); onSuspendWithdrawalsDialogClose(); onDetailsClose(); },
    errorMessage: 'Failed to suspend user withdrawals.'
  });

  const { execute: executeUnsuspendWithdrawals } = useApiRequest(api.unsuspendUserWithdrawals, {
    onSuccess: () => { toast({ title: 'User withdrawals unsuspended.', status: 'success' }); fetchUsers(''); onDetailsClose(); },
    errorMessage: 'Failed to unsuspend user withdrawals.'
  });

  const { execute: executeDeleteUser } = useApiRequest(api.deleteUser, {
    onSuccess: () => { toast({ title: 'User deleted.', status: 'success' }); fetchUsers(''); onDeleteDialogClose(); onDetailsClose(); },
    errorMessage: 'Failed to delete user.'
  });

  const { execute: executeBroadcast, loading: isBroadcasting } = useApiRequest(api.sendBroadcastMessage, {
    onSuccess: () => {
      toast({ title: 'Announcement sent!', status: 'success' });
      setAnnouncement('');
    },
    errorMessage: 'Failed to send announcement.'
  });

  const handleSendAnnouncement = () => {
    executeBroadcast({ message: announcement, audience: targetAudience });
  };

  const handleUpdateRole = () => {
    if (selectedUser) {
      executeUpdateRole({ userId: selectedUser._id, role: newRole });
    }
  };

  const handleTakeActionFromReport = (reportedUser: { _id: string; name: string; avatar: string; }) => {
    // The user object from the report is partial. We need to find the full user object.
    const fullUser = users.find(u => u._id === reportedUser._id);
    if (fullUser) {
      handleViewDetails(fullUser);
    } else {
      toast({ title: 'User not found', description: 'Could not find the full details for this user. They may be filtered out.', status: 'warning' });
    }
  };

  // This useEffect is correctly configured to run only once on component mount.
  useEffect(() => {
    fetchUsers(''); // Pass an empty string to fetch all users
  }, [fetchUsers]);

  const handleSort = (field: string) => {
    const order = sortField === field && sortOrder === 'asc' ? 'desc' : 'asc';
    setSortField(field);
    setSortOrder(order);
  };

  const countries = useMemo(() => {
    if (!users) return [];
    const countrySet = new Set(users.map(user => user.country).filter(Boolean) as string[]);
    return Array.from(countrySet).sort();
  }, [users]);

  const sortedAndFilteredUsers = useMemo(() => {
    return [...users]
      .filter((user: User) => {
        const matchesSearch = searchTerm === '' ||
          user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.username.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCountry = countryFilter === '' || user.country === countryFilter;
        return matchesSearch && matchesCountry;
      }
      )
      .sort((a, b) => {
        const fieldA = a[sortField as keyof User];
        const fieldB = b[sortField as keyof User];
        if (fieldA < fieldB) return sortOrder === 'asc' ? -1 : 1;
        if (fieldA > fieldB) return sortOrder === 'asc' ? 1 : -1;
        return 0;
      });
  }, [users, searchTerm, countryFilter, sortField, sortOrder]);

  const handleViewDetails = (user: User) => {
    setSelectedUser(user);
    setNewRole(user.role);
    onDetailsOpen();
  };

  const handleUserAction = async (action: string, userId: string, details?: any) => {
    switch (action) {
      case 'suspend':
        if (executeSuspendUser) executeSuspendUser({ userId, ...details });
        break;
      case 'ban':
        if (executeBanUser) executeBanUser({ userId, ...details });
        break;
      case 'suspend-withdrawals':
        if (executeSuspendWithdrawals) executeSuspendWithdrawals({ userId, ...details });
        break;
      case 'unsuspend-withdrawals':
        if (executeUnsuspendWithdrawals) executeUnsuspendWithdrawals(userId);
        break;
      case 'delete':
        if (executeDeleteUser) executeDeleteUser(userId);
        break;
      default:
        toast({ title: 'Unknown action', status: 'error' });
    }
  };

  return (
    <Box p={{ base: 4, md: 8 }}>
      <Box maxW="1400px" mx="auto">
        <VStack spacing={6} align="stretch">
          <HStack spacing={4}>
            <IconButton
              aria-label="Go back"
              icon={<ArrowBackIcon />}
              onClick={() => navigate(-1)}
            />
            <Heading>Admin Dashboard</Heading>
          </HStack>
          
          <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6}>
            <Stat p={4} bg="white" borderRadius="md" boxShadow="sm">
              <StatLabel>Total Revenue</StatLabel>
              <StatNumber>KES {stats.totalRevenue.toLocaleString()}</StatNumber>
            </Stat>
            <Stat p={4} bg="white" borderRadius="md" boxShadow="sm">
              <StatLabel>Pending Withdrawals</StatLabel>
              <StatNumber>KES {stats.pendingWithdrawals.toLocaleString()}</StatNumber>
            </Stat>
            <Stat p={4} bg="white" borderRadius="md" boxShadow="sm">
              <StatLabel>Total Users</StatLabel>
              <StatNumber>{stats.totalUsers}</StatNumber>
            </Stat>
            <Stat p={4} bg="white" borderRadius="md" boxShadow="sm">
              <StatLabel>Currently Online</StatLabel>
              <StatNumber>{stats.activeUsers}</StatNumber>
            </Stat>
          </SimpleGrid>

          <Divider />

          <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6}>
            <Card>
              <CardHeader><Heading size="md">User Growth (Last 30 Days)</Heading></CardHeader>
              <CardBody>
                <UserGrowthChart users={users} />
              </CardBody>
            </Card>
            <Card>
              <CardHeader><Heading size="md">User Distribution</Heading></CardHeader>
              <CardBody maxH="350px" overflowY="auto">
                <UserGeoTable users={users} />
              </CardBody>
            </Card>
          </SimpleGrid>

          <ReportsPanel onTakeAction={handleTakeActionFromReport} />

          <Card>
            <CardHeader><Heading size="md">Send Global Announcement</Heading></CardHeader>
            <CardBody>
              <VStack spacing={4} align="stretch">
                <FormControl>
                  <FormLabel>Message</FormLabel>
                  <Textarea
                    placeholder="Type your announcement here... This will be sent to users as a toast notification."
                    value={announcement}
                    onChange={(e) => setAnnouncement(e.target.value)}
                  />
                </FormControl>
                <HStack>
                  <FormControl>
                    <FormLabel>Target Audience</FormLabel>
                    <Select value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)}>
                      <option value="all">All Users</option>
                      <option value="creators">Creators Only</option>
                    </Select>
                  </FormControl>
                  <Button colorScheme="purple" onClick={handleSendAnnouncement} isLoading={isBroadcasting} alignSelf="flex-end">Send</Button>
                </HStack>
              </VStack>
            </CardBody>
          </Card>

          <Heading size="lg" pt={4}>User Management</Heading>
          <HStack spacing={4}>
            <InputGroup flex="1">
              <InputLeftElement pointerEvents="none">
                <SearchIcon color="gray.300" />
              </InputLeftElement>
              <Input
                placeholder="Search users by name, username, or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </InputGroup>
            <Select
              placeholder="Filter by country"
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              maxW="200px"
            >
              {countries.map(country => <option key={country} value={country}>{country}</option>)}
            </Select>
          </HStack>
          {loadingUsers ? (
            <Flex justify="center" align="center" h="300px">
              <Spinner size="xl" />
            </Flex>
          ) : (
            <UserTable
              users={sortedAndFilteredUsers}
              onViewDetails={handleViewDetails}
              sortField={sortField}
              sortOrder={sortOrder}
              onSort={handleSort}
            />
          )}
        </VStack>
      </Box>

      {/* Modals */}
      <UserDetailsModal
        isOpen={isDetailsOpen}
        onClose={onDetailsClose}
        selectedUser={selectedUser}
        newRole={newRole}
        setNewRole={setNewRole}
        onOpenDialog={(dialog) => {
          if (dialog === 'role') onRoleDialogOpen();
          if (dialog === 'suspend') onSuspendDialogOpen();
          if (dialog === 'ban') onBanDialogOpen();
          if (dialog === 'suspend-withdrawals') onSuspendWithdrawalsDialogOpen();
          if (dialog === 'delete') onDeleteDialogOpen();
        }}
        onUnsuspend={() => {}} // Placeholder for full account unsuspend
        onUnban={() => {}}
        onUnsuspendWithdrawals={() => handleUserAction('unsuspend-withdrawals', selectedUser!._id)}
        // Pass down which features are available
        canUpdateRole={!!api.updateUserRole}
        canSuspend={!!api.suspendUser}
        canBan={!!api.banUser}
        canSuspendWithdrawals={!!api.suspendUserWithdrawals}
        canDelete={!!api.deleteUser}
      />
      <RoleChangeDialog isOpen={isRoleDialogOpen} onClose={onRoleDialogClose} selectedUser={selectedUser} newRole={newRole} handleUpdateRole={handleUpdateRole} cancelRef={cancelRef} />
      <SuspendUserDialog isOpen={isSuspendDialogOpen} onClose={onSuspendDialogClose} selectedUser={selectedUser} handleUserAction={handleUserAction} cancelRef={cancelRef} />
      <BanUserDialog isOpen={isBanDialogOpen} onClose={onBanDialogClose} selectedUser={selectedUser} handleUserAction={handleUserAction} cancelRef={cancelRef} />
      <SuspendWithdrawalsDialog isOpen={isSuspendWithdrawalsDialogOpen} onClose={onSuspendWithdrawalsDialogClose} selectedUser={selectedUser} handleUserAction={handleUserAction} cancelRef={cancelRef} />
      <DeleteUserDialog isOpen={isDeleteDialogOpen} onClose={onDeleteDialogClose} selectedUser={selectedUser} handleUserAction={handleUserAction} cancelRef={cancelRef} />
    </Box>
  );
};

export default AdminDashboard;