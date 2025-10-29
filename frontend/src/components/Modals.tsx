import React from 'react';
import SideDrawer from './miscellaneous/SideDrawer';
import { useModalManager } from '../hooks/useModalManager';
import NewGroupModal from './NewGroupModal';
import NewCommunityModal from './NewCommunityModal';
import NewChatModal from './NewChatModal'; // Import the new modal
import BuyAirtimeModal from './BuyAirtimeModal';
import PayBillsModal from './PayBillsModal';
import BuyTicketsModal from './BuyTicketsModal';
import PaymentModal from './common/PaymentModal';
import ErrorBoundary from './ErrorBoundary'; // Assuming ErrorBoundary.tsx is in the same directory

export interface ModalHandles {
  onProfileOpen: () => void;
  onNewGroupOpen: () => void;
  onNewChatOpen: () => void;
  onNewCommunityOpen: () => void;
  onAirtimeOpen: () => void;
  onPayBillsOpen: () => void;
  onTicketsOpen: () => void;
}

interface ModalsProps {
  isPaymentModalOpen: boolean;
  isNewChatModalOpen: boolean;
  onPaymentModalClose: () => void;
  onNewChatModalClose: () => void;
  selectedGroupForPayment: { id: string; name: string } | null;
}

const Modals = React.forwardRef<ModalHandles, ModalsProps>(({
  isPaymentModalOpen,
  onPaymentModalClose,
  selectedGroupForPayment,
  isNewChatModalOpen,
  onNewChatModalClose,
}, ref) => {
  const {
    profileModal,
    airtimeModal,
    payBillsModal,
    ticketsModal,
    newGroupModal,
    newChatModal,
    newCommunityModal,
  } = useModalManager();

  React.useImperativeHandle(ref, () => ({
    onProfileOpen: profileModal.onOpen,
    onAirtimeOpen: airtimeModal.onOpen,
    onPayBillsOpen: payBillsModal.onOpen,
    onTicketsOpen: ticketsModal.onOpen,
    onNewGroupOpen: newGroupModal.onOpen,
    onNewChatOpen: newChatModal.onOpen,
    onNewCommunityOpen: newCommunityModal.onOpen,
  }), [profileModal, airtimeModal, payBillsModal, ticketsModal, newGroupModal, newChatModal, newCommunityModal]);

  return (
    <>
      {profileModal.isOpen && <SideDrawer isOpen={profileModal.isOpen} onClose={profileModal.onClose} />}
      {newGroupModal.isOpen && (
        <ErrorBoundary componentName="NewGroupModal">
          <NewGroupModal isOpen={newGroupModal.isOpen} onClose={newGroupModal.onClose} />
        </ErrorBoundary>
      )}
      {newChatModal.isOpen && (
        <ErrorBoundary componentName="NewChatModal">
          <NewChatModal isOpen={newChatModal.isOpen} onClose={newChatModal.onClose} />
        </ErrorBoundary>
      )}
      {newCommunityModal.isOpen && (
        <ErrorBoundary componentName="NewCommunityModal">
          <NewCommunityModal isOpen={newCommunityModal.isOpen} onClose={newCommunityModal.onClose} />
        </ErrorBoundary>
      )}
      {airtimeModal.isOpen && (
        <ErrorBoundary componentName="BuyAirtimeModal">
          <BuyAirtimeModal isOpen={airtimeModal.isOpen} onClose={airtimeModal.onClose} />
        </ErrorBoundary>
      )}
      {payBillsModal.isOpen && <PayBillsModal isOpen={payBillsModal.isOpen} onClose={payBillsModal.onClose} />}
      {ticketsModal.isOpen && <BuyTicketsModal isOpen={ticketsModal.isOpen} onClose={ticketsModal.onClose} />}
      {selectedGroupForPayment && (
        <ErrorBoundary componentName="PaymentModal">
          <PaymentModal isOpen={isPaymentModalOpen} onClose={onPaymentModalClose} groupId={selectedGroupForPayment.id} />
        </ErrorBoundary>
      )}
    </>
  );
});

export default Modals;