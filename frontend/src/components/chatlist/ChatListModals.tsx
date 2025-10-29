import React from 'react';
import Modals from '../Modals';
import { useModalManager } from '../../hooks/useModalManager';

export interface ModalHandles {
  onProfileOpen: () => void;
  onNewGroupOpen: () => void;
  onNewChatOpen: () => void;
  onNewCommunityOpen: () => void;
  onAirtimeOpen: () => void;
  onPayBillsOpen: () => void;
  onTicketsOpen: () => void;
}

interface ChatListModalsProps {
  isPaymentModalOpen: boolean;
  onPaymentModalClose: () => void;
  selectedGroupForPayment: { id: string; name: string } | null;
}

const ChatListModals = React.forwardRef<ModalHandles, ChatListModalsProps>(({
  isPaymentModalOpen,
  onPaymentModalClose,
  selectedGroupForPayment,
}, ref) => {
  const {
    profileModal,
    airtimeModal,
    payBillsModal,
    ticketsModal,
    newGroupModal,
    newChatModal, // Assuming this exists in useModalManager
    newCommunityModal,
  } = useModalManager();

  // We expose the onOpen handlers for the parent to use.
  // This is a common pattern for decoupling state from parent components.
  React.useImperativeHandle(ref, () => ({
    onProfileOpen: profileModal.onOpen,
    onAirtimeOpen: airtimeModal.onOpen,
    onPayBillsOpen: payBillsModal.onOpen,
    onTicketsOpen: ticketsModal.onOpen,
    onNewGroupOpen: newGroupModal.onOpen,
    onNewChatOpen: newChatModal.onOpen,
    onNewCommunityOpen: newCommunityModal.onOpen,
  }), [
    profileModal.onOpen,
    airtimeModal.onOpen,
    payBillsModal.onOpen,
    ticketsModal.onOpen,
    newGroupModal.onOpen,
    newChatModal.onOpen,
    newCommunityModal.onOpen
  ]);

  return (
    <Modals
      isProfileOpen={profileModal.isOpen} onProfileClose={profileModal.onClose}
      isNewGroupModalOpen={newGroupModal.isOpen} onNewGroupModalClose={newGroupModal.onClose}
      isNewChatModalOpen={newChatModal.isOpen} onNewChatModalClose={newChatModal.onClose}
      isNewCommunityModalOpen={newCommunityModal.isOpen} onNewCommunityModalClose={newCommunityModal.onClose}
      isAirtimeModalOpen={airtimeModal.isOpen} onAirtimeModalClose={airtimeModal.onClose}
      isPayBillsModalOpen={payBillsModal.isOpen} onPayBillsModalClose={payBillsModal.onClose}
      isTicketsModalOpen={ticketsModal.isOpen} onTicketsModalClose={ticketsModal.onClose}
      isPaymentModalOpen={isPaymentModalOpen} onPaymentModalClose={onPaymentModalClose}
      selectedGroupForPayment={selectedGroupForPayment}
    />
  );
});

export default ChatListModals;