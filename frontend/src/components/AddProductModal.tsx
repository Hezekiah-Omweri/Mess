import React, { useState } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  useToast,
  Image,
} from '@chakra-ui/react';
import { addProductToMoment } from '../services/api';
import { useApiRequest } from '../hooks/useApiRequest';

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  momentId: string;
  onProductAdded: (product: any) => void;
}

const AddProductModal: React.FC<AddProductModalProps> = ({ isOpen, onClose, momentId, onProductAdded }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const toast = useToast();

  const { execute: submitProduct, loading: isSubmitting } = useApiRequest(
    addProductToMoment,
    {
      onSuccess: (response) => {
        toast({ title: 'Product added', description: 'Your product has been added successfully.', status: 'success', duration: 3000, isClosable: true });
        onProductAdded(response.data.product);
        handleClose();
      },
      errorMessage: 'Failed to add product.'
    }
  );

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleSubmit = () => {
    if (!name || !price || !imageFile) {
      toast({ title: 'Missing fields', description: 'Please provide product name, price, and image.', status: 'error', duration: 3000, isClosable: true });
      return;
    }

    const formData = new FormData();
    formData.append('momentId', momentId);
    formData.append('name', name);
    formData.append('description', description);
    formData.append('price', price);
    formData.append('image', imageFile);

    submitProduct(formData);
  };

  const handleClose = () => {
    onClose();
    setName('');
    setDescription('');
    setPrice('');
    setImageFile(null);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay bg="transparent" />
      <ModalContent>
        <ModalHeader>Add Product</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <FormControl mb={3} isRequired>
            <FormLabel>Product Name</FormLabel>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter product name" />
          </FormControl>
          <FormControl mb={3}>
            <FormLabel>Description</FormLabel>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Enter product description" />
          </FormControl>
          <FormControl mb={3} isRequired>
            <FormLabel>Price</FormLabel>
            <Input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Enter price" min="0" />
          </FormControl>
          <FormControl mb={3} isRequired>
            <FormLabel>Product Image</FormLabel>
            <Input type="file" accept="image/*" onChange={handleImageChange} />
            {imageFile && <Image src={URL.createObjectURL(imageFile)} alt="Preview" mt={2} maxH="150px" objectFit="contain" />}
          </FormControl>
        </ModalBody>
        <ModalFooter>
          <Button colorScheme="purple" mr={3} onClick={handleSubmit} isLoading={isSubmitting}>
            Add Product
          </Button>
          <Button variant="ghost" onClick={handleClose} isDisabled={isSubmitting}>Cancel</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default AddProductModal;
