import { useDisclosure } from '@chakra-ui/react';

/**
 * A custom hook to centralize the state management for all modals
 * related to the chat list and its actions.
 */
export const useChatModals = () => {
  const newGroupModal = useDisclosure();
  const newCommunityModal = useDisclosure();
  const airtimeModal = useDisclosure();
  const payBillsModal = useDisclosure();
  const ticketsModal = useDisclosure();

  return {
    newGroupModal,
    newCommunityModal,
    airtimeModal,
    payBillsModal,
    ticketsModal,
  };
};