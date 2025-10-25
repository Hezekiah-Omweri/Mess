import React from 'react';
import {
  Modal, ModalOverlay, ModalContent, ModalHeader, ModalFooter, ModalBody, ModalCloseButton,
  AlertDialog, AlertDialogBody, AlertDialogFooter, AlertDialogHeader, AlertDialogContent, AlertDialogOverlay,
  VStack, HStack, Avatar, Heading, Text, Badge, FormControl, FormLabel, Select, Button, ButtonGroup, Divider, Textarea, NumberInput, NumberInputField, NumberInputStepper, NumberIncrementStepper, NumberDecrementStepper, SimpleGrid,
  Drawer, DrawerBody, DrawerFooter, DrawerHeader, DrawerOverlay, DrawerContent, DrawerCloseButton
, Box} from '@chakra-ui/react';
import { User } from '../../context/AuthContext';

const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin': return <Badge colorScheme="purple">Admin</Badge>;
      case 'creator': return <Badge colorScheme="purple" variant="outline">Creator</Badge>;
      default: return <Badge colorScheme="gray">User</Badge>;
    }
};

interface UserDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedUser: User | null;
  newRole: string;
  setNewRole: (role: string) => void;
  onOpenDialog: (dialogName: 'role' | 'suspend' | 'ban' | 'delete' | 'suspend-withdrawals') => void;
  onUnsuspend: () => void;
  onUnban: () => void;
  onUnsuspendWithdrawals: () => void;
  // New props to control button states
  canUpdateRole: boolean;
  canSuspend: boolean;
  canBan: boolean;
  canSuspendWithdrawals: boolean;
  canDelete: boolean;
}

export const UserDetailsModal: React.FC<UserDetailsModalProps> = ({
  isOpen, onClose, selectedUser, newRole, setNewRole, onOpenDialog,
  onUnsuspend, onUnban, onUnsuspendWithdrawals,
  canUpdateRole, canSuspend, canBan, canSuspendWithdrawals, canDelete
}) => {
  if (!selectedUser) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg">
      <ModalOverlay bg="transparent" />
      <ModalContent>
        <ModalHeader>User Details</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <VStack spacing={4} align="stretch">
            <HStack>
              <Avatar size="lg" src={selectedUser.avatar} name={selectedUser.name} />
              <VStack align="start" spacing={1}>
                <Heading size="md">{selectedUser.name}</Heading>
                <Text>@{selectedUser.username}</Text>
                <Text>{selectedUser.email}</Text>
                {getRoleBadge(selectedUser.role)}
              </VStack>
            </HStack>
            <SimpleGrid columns={2} spacing={4}>
              <Box>
                <Text fontWeight="medium">Account Status:</Text>
                {selectedUser.isBanned ? (
                  <Badge colorScheme="red" ml={2}>Banned</Badge>
                ) : selectedUser.isSuspended ? (
                  <Badge colorScheme="orange" ml={2}>Suspended</Badge>
                ) : (
                  <Badge colorScheme="green" ml={2}>Active</Badge>
                )}
              </Box>
              <Box>
                <Text fontWeight="medium">Withdrawal Status:</Text>
                {selectedUser.withdrawalsSuspended ? (
                  <Badge colorScheme="orange" ml={2}>Suspended</Badge>
                ) : (
                  <Badge colorScheme="green" ml={2}>Active</Badge>
                )}
              </Box>
            </SimpleGrid>
            <Box>
              <Text fontWeight="medium">Joined:</Text>
              <Text ml={2}>{new Date(selectedUser.createdAt).toLocaleDateString()}</Text>
            </Box>
            <FormControl>
              <FormLabel>Change Role</FormLabel>
              <Select value={newRole} onChange={(e) => setNewRole(e.target.value)}>
                <option value="user">User</option>
                <option value="creator">Creator</option>
                <option value="admin">Admin</option>
              </Select>
              <Button size="sm" mt={2} colorScheme="green" isDisabled={newRole === selectedUser.role || !canUpdateRole} onClick={() => onOpenDialog('role')}>
                Update Role
              </Button>
            </FormControl>
            <Divider my={2} />
            <Text fontWeight="medium">Admin Actions</Text>
            <ButtonGroup>
              {selectedUser.isSuspended ? (
                <Button colorScheme="green" onClick={onUnsuspend} isDisabled={!canSuspend}>Unsuspend</Button>
              ) : (
                <Button colorScheme="orange" onClick={() => onOpenDialog('suspend')} isDisabled={!canSuspend}>Suspend</Button>
              )}
              {selectedUser.isBanned ? (
                <Button colorScheme="teal" onClick={onUnban} isDisabled={!canBan}>Unban</Button>
              ) : (
                <Button colorScheme="red" onClick={() => onOpenDialog('ban')} isDisabled={!canBan}>Ban</Button>
              )}
              {selectedUser.withdrawalsSuspended ? (
                <Button colorScheme="cyan" onClick={onUnsuspendWithdrawals} isDisabled={!canSuspendWithdrawals}>Unsuspend Withdrawals</Button>
              ) : (
                <Button colorScheme="yellow" onClick={() => onOpenDialog('suspend-withdrawals')} isDisabled={!canSuspendWithdrawals}>Suspend Withdrawals</Button>
              )}
              <Button variant="outline" colorScheme="red" onClick={() => onOpenDialog('delete')} isDisabled={!canDelete}>Delete</Button>
            </ButtonGroup>
          </VStack>
        </ModalBody>
        <ModalFooter>
          <Button onClick={onClose}>Close</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

interface ActionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  header: string;
  actionColor: string;
  actionText: string;
  onConfirm: () => void;
  cancelRef: React.RefObject<HTMLButtonElement>;
  children: React.ReactNode;
}

const ActionDialog: React.FC<ActionDialogProps> = ({ isOpen, onClose, header, actionColor, actionText, onConfirm, cancelRef, children }) => (
  <AlertDialog isOpen={isOpen} leastDestructiveRef={cancelRef} onClose={onClose}>
    <AlertDialogOverlay bg="transparent">
      <AlertDialogContent>
        <AlertDialogHeader fontSize="lg" fontWeight="bold">{header}</AlertDialogHeader>
        <AlertDialogBody>{children}</AlertDialogBody>
        <AlertDialogFooter>
          <Button ref={cancelRef} onClick={onClose}>Cancel</Button>
          <Button colorScheme={actionColor} onClick={onConfirm} ml={3}>{actionText}</Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialogOverlay>
  </AlertDialog>
);

interface SuspendUserDialogProps {
  isOpen: boolean;
  onClose: () => void;
  selectedUser: User | null;
  handleUserAction: (action: string, userId: string, details: { reason?: string; duration?: number }) => void;
  cancelRef: React.RefObject<HTMLButtonElement>;
}

export const SuspendUserDialog: React.FC<SuspendUserDialogProps> = (props) => {
  const [reason, setReason] = React.useState('');
  const [duration, setDuration] = React.useState(7);

  return (
    <ActionDialog
      isOpen={props.isOpen}
      onClose={props.onClose}
      header="Suspend User"
      actionColor="red"
      actionText="Suspend"
      onConfirm={() => {
        if (props.selectedUser) props.handleUserAction('suspend', props.selectedUser._id, { reason, duration });
      }}
      cancelRef={props.cancelRef}
    >
      <VStack spacing={4} align="stretch">
        <Text>Are you sure you want to suspend {props.selectedUser?.name}?</Text>
        <FormControl>
          <FormLabel>Reason for suspension</FormLabel>
          <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Enter reason for suspension..." />
        </FormControl>
        <FormControl>
          <FormLabel>Suspension duration (days)</FormLabel>
          <NumberInput value={duration} onChange={(_, val) => setDuration(val)} min={1} max={365}>
            <NumberInputField />
            <NumberInputStepper><NumberIncrementStepper /><NumberDecrementStepper /></NumberInputStepper>
          </NumberInput>
        </FormControl>
      </VStack>
    </ActionDialog>
  );
};

interface SuspendWithdrawalsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  selectedUser: User | null;
  handleUserAction: (action: string, userId: string, details: { reason?: string; duration?: number }) => void;
  cancelRef: React.RefObject<HTMLButtonElement>;
}

export const SuspendWithdrawalsDialog: React.FC<SuspendWithdrawalsDialogProps> = (props) => {
  const [reason, setReason] = React.useState('');
  const [duration, setDuration] = React.useState(7);

  return (
    <ActionDialog
      isOpen={props.isOpen}
      onClose={props.onClose}
      header="Suspend User Withdrawals"
      actionColor="yellow"
      actionText="Suspend Withdrawals"
      onConfirm={() => {
        if (props.selectedUser) props.handleUserAction('suspend-withdrawals', props.selectedUser._id, { reason, duration });
      }}
      cancelRef={props.cancelRef}
    >
      <VStack spacing={4} align="stretch">
        <Text>Are you sure you want to suspend withdrawals for {props.selectedUser?.name}?</Text>
        <FormControl>
          <FormLabel>Reason for suspension</FormLabel>
          <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g., Suspicious activity, rule violation..." />
        </FormControl>
        <FormControl>
          <FormLabel>Suspension duration (days)</FormLabel>
          <NumberInput value={duration} onChange={(_, val) => setDuration(val)} min={1} max={365}><NumberInputField /><NumberInputStepper><NumberIncrementStepper /><NumberDecrementStepper /></NumberInputStepper></NumberInput>
        </FormControl>
      </VStack>
    </ActionDialog>
  );
};

interface BanUserDialogProps {
  isOpen: boolean;
  onClose: () => void;
  selectedUser: User | null;
  handleUserAction: (action: string, userId: string, details: { reason?: string }) => void;
  cancelRef: React.RefObject<HTMLButtonElement>;
}

export const BanUserDialog: React.FC<BanUserDialogProps> = (props) => {
  const [reason, setReason] = React.useState('');

  return (
    <ActionDialog
      isOpen={props.isOpen}
      onClose={props.onClose}
      header="Permanently Ban User"
      actionColor="red"
      actionText="Ban User"
      onConfirm={() => {
        if (props.selectedUser) props.handleUserAction('ban', props.selectedUser._id, { reason });
      }}
      cancelRef={props.cancelRef}
    >
      <VStack spacing={4} align="stretch">
        <Text>Are you sure? This action is permanent and will ban {props.selectedUser?.name} from the platform.</Text>
        <FormControl>
          <FormLabel>Reason for banning</FormLabel>
          <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Enter reason for banning..." />
        </FormControl>
      </VStack>
    </ActionDialog>
  );
};

interface DeleteUserDialogProps {
  isOpen: boolean;
  onClose: () => void;
  selectedUser: User | null;
  handleUserAction: (action: string, userId: string) => void;
  cancelRef: React.RefObject<HTMLButtonElement>;
}

export const DeleteUserDialog: React.FC<DeleteUserDialogProps> = (props) => (
  <ActionDialog
    isOpen={props.isOpen}
    onClose={props.onClose}
    header="Delete User"
    actionColor="red"
    actionText="Delete User"
    onConfirm={() => { if (props.selectedUser) props.handleUserAction('delete', props.selectedUser._id); }}
    cancelRef={props.cancelRef}
  >
    <Text>
      Are you absolutely sure you want to delete {props.selectedUser?.name}? This action is irreversible and will permanently remove all of their data, including moments, comments, and chat history.
    </Text>
  </ActionDialog>
);

interface RoleChangeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  selectedUser: User | null;
  newRole: string;
  handleUpdateRole: () => void;
  cancelRef: React.RefObject<HTMLButtonElement>;
}

export const RoleChangeDialog: React.FC<RoleChangeDialogProps> = (props) => (
  <ActionDialog
    isOpen={props.isOpen}
    onClose={props.onClose}
    header="Confirm Role Change"
    actionColor="green"
    actionText="Confirm"
    onConfirm={props.handleUpdateRole}
    cancelRef={props.cancelRef}
  >
    <Text>
      Are you sure you want to change {props.selectedUser?.name}'s role to <strong>{props.newRole}</strong>?
    </Text>
  </ActionDialog>
);

interface ReportMomentDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  cancelRef: React.RefObject<HTMLButtonElement>;
  isLoading: boolean;
}

const reportReasons = [
  "Spam or Misleading",
  "Nudity or Sexual Content",
  "Hate Speech or Symbols",
  "Violence or Dangerous Content",
  "Harassment or Bullying",
  "Intellectual Property Violation",
  "Other",
];

export const ReportMomentDialog: React.FC<ReportMomentDialogProps> = ({ isOpen, onClose, onConfirm, cancelRef, isLoading }) => {
  const [reason, setReason] = React.useState('');

  return (
    <AlertDialog isOpen={isOpen} leastDestructiveRef={cancelRef} onClose={onClose}>
      <AlertDialogOverlay bg="transparent">
        <AlertDialogContent>
          <AlertDialogHeader fontSize="lg" fontWeight="bold">Report Moment</AlertDialogHeader>
          <AlertDialogBody>
            <Text mb={4}>Why are you reporting this moment? Your report is anonymous.</Text>
            <Select placeholder="Select a reason" value={reason} onChange={(e) => setReason(e.target.value)}>
              {reportReasons.map(r => <option key={r} value={r}>{r}</option>)}
            </Select>
          </AlertDialogBody>
          <AlertDialogFooter>
            <Button ref={cancelRef} onClick={onClose}>Cancel</Button>
            <Button colorScheme="red" onClick={() => onConfirm(reason)} ml={3} isDisabled={!reason} isLoading={isLoading}>Submit Report</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialogOverlay>
    </AlertDialog>
  );
};