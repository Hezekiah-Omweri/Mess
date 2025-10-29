import React, { useState, useEffect } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Image,
  Box,
  Input,
  Button,
  Flex,
  Text,
  Icon,
} from '@chakra-ui/react';
import { FaFilePdf, FaFileWord, FaFileExcel, FaFileAlt } from 'react-icons/fa';

interface AttachmentPreviewProps {
  file: File;
  isOpen: boolean;
  onClose: () => void;
  onSend: (caption: string, file: File) => void;
  isSending: boolean;
}

const AttachmentPreview: React.FC<AttachmentPreviewProps> = ({ file, isOpen, onClose, onSend, isSending }) => {
  const [caption, setCaption] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (file && (file.type.startsWith('image/') || file.type.startsWith('video/'))) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setPreviewUrl(null);
  }, [file]);

  const handleSend = () => {
    onSend(caption, file);
  };

  const renderPreview = () => {
    if (!file) return null;

    if (file.type.startsWith('image/')) {
      return <Image src={previewUrl!} alt="Image preview" maxH="50vh" mx="auto" />;
    }
    if (file.type.startsWith('video/')) {
      return <video src={previewUrl!} controls style={{ maxHeight: '50vh', margin: '0 auto', maxWidth: '100%' }} />;
    }

    let icon = FaFileAlt;
    if (file.type.includes('pdf')) icon = FaFilePdf;
    if (file.type.includes('word')) icon = FaFileWord;
    if (file.type.includes('excel') || file.type.includes('spreadsheet')) icon = FaFileExcel;

    return (
      <Flex direction="column" align="center" justify="center" bg="gray.100" p={10} borderRadius="md">
        <Icon as={icon} boxSize={16} color="gray.500" />
        <Text mt={4} fontWeight="bold">{file.name}</Text>
        <Text fontSize="sm" color="gray.500">{(file.size / 1024).toFixed(2)} KB</Text>
      </Flex>
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl" isCentered>
      <ModalOverlay bg="transparent" />
      <ModalContent>
        <ModalHeader>Send Attachment</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <Flex direction="column" align="center" justify="center">
            {renderPreview()}
          </Flex>
        </ModalBody>
        <ModalFooter>
          <Flex w="100%" align="center">
            <Input
              flex="1"
              placeholder="Add a caption..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              mr={3}
              onKeyPress={(e) => {
                if (e.key === 'Enter') handleSend();
              }}
            />
            <Button
              colorScheme="purple"
              onClick={handleSend}
              isLoading={isSending}
              isDisabled={!file}
            >
              Send
            </Button>
          </Flex>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default AttachmentPreview;