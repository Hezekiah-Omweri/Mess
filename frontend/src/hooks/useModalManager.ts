import { useDisclosure } from '@chakra-ui/react';

export const useModalManager = () => {
  const { isOpen: isProfileOpen, onOpen: onProfileOpen, onClose: onProfileClose } = useDisclosure();
  const { isOpen: isAirtimeModalOpen, onOpen: onAirtimeModalOpen, onClose: onAirtimeModalClose } = useDisclosure();
  const { isOpen: isPayBillsModalOpen, onOpen: onPayBillsModalOpen, onClose: onPayBillsModalClose } = useDisclosure();
  const { isOpen: isTicketsModalOpen, onOpen: onTicketsModalOpen, onClose: onTicketsModalClose } = useDisclosure();
  const { isOpen: isNewGroupModalOpen, onOpen: onNewGroupModalOpen, onClose: onNewGroupModalClose } = useDisclosure();
  const { isOpen: isNewCommunityModalOpen, onOpen: onNewCommunityModalOpen, onClose: onNewCommunityModalClose } = useDisclosure();
  const { isOpen: isNewChatModalOpen, onOpen: onNewChatModalOpen, onClose: onNewChatModalClose } = useDisclosure();

  return {
    profileModal: {
      isOpen: isProfileOpen,
      onOpen: onProfileOpen,
      onClose: onProfileClose,
    },
    airtimeModal: {
      isOpen: isAirtimeModalOpen,
      onOpen: onAirtimeModalOpen,
      onClose: onAirtimeModalClose,
    },
    payBillsModal: {
      isOpen: isPayBillsModalOpen,
      onOpen: onPayBillsModalOpen,
      onClose: onPayBillsModalClose,
    },
    ticketsModal: {
      isOpen: isTicketsModalOpen,
      onOpen: onTicketsModalOpen,
      onClose: onTicketsModalClose,
    },
    newGroupModal: {
      isOpen: isNewGroupModalOpen,
      onOpen: onNewGroupModalOpen,
      onClose: onNewGroupModalClose,
    },
    newCommunityModal: {
      isOpen: isNewCommunityModalOpen,
      onOpen: onNewCommunityModalOpen,
      onClose: onNewCommunityModalClose,
    },
    newChatModal: {
      isOpen: isNewChatModalOpen,
      onOpen: onNewChatModalOpen,
      onClose: onNewChatModalClose,
    },
  };
};