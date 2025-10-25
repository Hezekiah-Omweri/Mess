import React from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  Button,
  Textarea,
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay,
} from '@chakra-ui/react';
import { useCommentSystemContext } from '../../context/CommentSystemContext';

interface CommentModalsProps {
  cancelRef: React.RefObject<HTMLButtonElement>;
}

const CommentModals: React.FC<CommentModalsProps> = ({ cancelRef }) => {
  const {
    isEditModalOpen, onEditModalClose, editedContent, setEditedContent, handleUpdateComment, isUpdating,
    isDeleteAlertOpen, onDeleteAlertClose, confirmDeleteComment, isDeleting
  } = useCommentSystemContext();

  return (
    <>
      {/* Edit Comment Modal */}
      <Modal isOpen={isEditModalOpen} onClose={onEditModalClose} isCentered>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Edit Comment</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Textarea value={editedContent} onChange={(e) => setEditedContent(e.target.value)} />
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={() => { setEditedContent(''); onEditModalClose(); }}>Cancel</Button>
            <Button colorScheme="blue" onClick={handleUpdateComment} isLoading={isUpdating}>Save Changes</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Delete Confirmation Dialog */}
      <AlertDialog isOpen={isDeleteAlertOpen} leastDestructiveRef={cancelRef} onClose={onDeleteAlertClose} isCentered>
        <AlertDialogOverlay>
          <AlertDialogContent>
            <AlertDialogHeader fontSize="lg" fontWeight="bold">Delete Comment</AlertDialogHeader>
            <AlertDialogBody>Are you sure? You can't undo this action afterwards.</AlertDialogBody>
            <AlertDialogFooter>
              <Button ref={cancelRef} onClick={onDeleteAlertClose} isDisabled={isDeleting}>Cancel</Button>
              <Button colorScheme="red" onClick={confirmDeleteComment} ml={3} isLoading={isDeleting}>Delete</Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </>
  );
};

export default CommentModals;