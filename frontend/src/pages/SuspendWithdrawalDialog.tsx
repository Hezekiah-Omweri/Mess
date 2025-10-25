import React from 'react';
import {
  AlertDialog, AlertDialogBody, AlertDialogFooter, AlertDialogHeader, AlertDialogContent, AlertDialogOverlay,
  VStack, Text, FormControl, FormLabel, Textarea, NumberInput, NumberInputField, NumberInputStepper, NumberIncrementStepper, NumberDecrementStepper, Button
} from '@chakra-ui/react';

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
      <AlertDialogOverlay>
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

interface SuspendWithdrawalDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (details: { reason: string; duration: number }) => void;
    cancelRef: React.RefObject<HTMLButtonElement>;
}

export const SuspendWithdrawalDialog: React.FC<SuspendWithdrawalDialogProps> = (props) => {
    const [reason, setReason] = React.useState('');
    const [duration, setDuration] = React.useState(7);

    return (
    <ActionDialog {...props} onConfirm={() => props.onConfirm({ reason, duration })} header="Suspend Withdrawal" actionColor="orange" actionText="Suspend">
        <VStack spacing={4} align="stretch">
            <Text>Are you sure you want to suspend this withdrawal request?</Text>
            <FormControl>
                <FormLabel>Reason for suspension</FormLabel>
                <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g., Suspicious activity, needs verification" />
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