import React, { useState, useEffect } from 'react';
import {
  Box,
  Flex,
  VStack,
  HStack,
  Text,
  Input,
  InputGroup,
  InputLeftElement,
  Select,
  Grid,
  Button,
  useDisclosure,
  Badge,
  IconButton,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Avatar,
  Heading,
  Spinner,
  Alert,
  AlertIcon,
} from '@chakra-ui/react';
import {
  SearchIcon,
  ChevronDownIcon,
  AddIcon,
  BellIcon,
  EmailIcon,
} from '@chakra-ui/icons';
import { FaShoppingCart } from 'react-icons/fa';
import { FaShoppingBag, FaUser, FaCog, FaSignOutAlt, FaVideo, FaPlus } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import ProductCard from '../components/ProductCard';
import AddShopProductModal from '../components/AddShopProductModal';
import { useProducts } from '../hooks/useProducts';
import { Product } from '../types';
import { useDebounce } from '../hooks/useDebounce';

const ShopHome: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { isOpen: isAddProductOpen, onOpen: onAddProductOpen, onClose: onAddProductClose } = useDisclosure();

  const [searchInput, setSearchInput] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const debouncedSearchQuery = useDebounce(searchInput, 500);

  const { products, loading, error, refetch } = useProducts({
    search: debouncedSearchQuery,
    category: selectedCategory,
    sort: sortBy,
  });

  const categories = ['Electronics', 'Fashion', 'Home & Garden', 'Sports', 'Books', 'Health & Beauty'];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleProductAdded = () => {
    refetch();
    onAddProductClose();
  };

  return (
    <Flex h="100vh" w="100%" bg="#FFFFFF">
      {/* Sidebar */}
      <VStack
        w="240px"
        zIndex={20}
        p={4}
        justify="space-between"
        align="stretch"
        bg="gray.50"
        borderRight="1px solid"
        borderColor="gray.200"
        h="100vh"
      >
        <VStack spacing={2} align="stretch">
          <Button
            variant="solid"
            colorScheme="purple"
            justifyContent="flex-start"
            leftIcon={<FaShoppingBag />}
          >
            SemaShop
          </Button>
          <Button
            variant="ghost"
            justifyContent="flex-start"
            onClick={() => navigate('/moments')}
          >
            Moments
          </Button>
        </VStack>

        <VStack spacing={4} align="stretch">
          <InputGroup>
            <InputLeftElement pointerEvents="none" children={<SearchIcon color="gray.400" />} />
            <Input
              type="text"
              placeholder="Search products"
              borderRadius="full"
              size="sm"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </InputGroup>
          <Button leftIcon={<FaVideo />} colorScheme="red" onClick={() => navigate('/live-setup')}>
            LIVE
          </Button>
          <Button leftIcon={<FaPlus />} variant="outline" onClick={() => navigate('/create-moment')}>
            Upload
          </Button>
        </VStack>

        <VStack spacing={2} align="stretch">
          <Button leftIcon={<EmailIcon />} variant="ghost" justifyContent="flex-start" onClick={() => navigate('/chats')}>
            Messages
          </Button>
          <Button leftIcon={<BellIcon />} variant="ghost" justifyContent="flex-start" onClick={() => navigate('/activity')}>
            Notifications
          </Button>
          <Menu>
            <MenuButton as={Button} variant="ghost" w="full">
              <Flex align="center">
                <Avatar size="sm" src={user?.avatar} name={user?.name} mr={2} />
                <Text isTruncated>{user?.name || 'Profile'}</Text>
              </Flex>
            </MenuButton>
            <MenuList>
              <MenuItem icon={<FaUser />} onClick={() => navigate(`/profile/${user?.username}`)}>
                View Profile
              </MenuItem>
              <MenuItem icon={<FaCog />} onClick={() => navigate('/settings')}>
                Settings
              </MenuItem>
              <MenuItem icon={<FaSignOutAlt />} onClick={handleLogout} color="red.500">
                Logout
              </MenuItem>
            </MenuList>
          </Menu>
        </VStack>
      </VStack>

      {/* Main Content */}
      <Box flex="1" p={6} overflowY="auto">
        <VStack spacing={6} align="stretch">
          {/* Header */}
          <Flex justify="space-between" align="center">
            <Heading size="lg">SemaShop</Heading>
            <HStack spacing={4}>
              <Button leftIcon={<AddIcon />} colorScheme="purple" onClick={onAddProductOpen}>
                Add Product
              </Button>
              <Button leftIcon={<FaShoppingCart />} variant="outline">
                Cart
              </Button>
            </HStack>
          </Flex>

          {/* Filters */}
          <HStack spacing={4} wrap="wrap">
            <Select
              placeholder="All Categories"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              maxW="200px"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
            <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)} maxW="200px">
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </Select>
          </HStack>

          {/* Products Grid */}
          {loading ? (
            <Flex justify="center" py={12}>
              <Spinner size="xl" />
            </Flex>
          ) : error ? (
            <Alert status="error">
              <AlertIcon />
              {error}
            </Alert>
          ) : (
            <Grid templateColumns="repeat(auto-fill, minmax(280px, 1fr))" gap={6}>
              {products.map((product: Product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </Grid>
          )}

          {products.length === 0 && !loading && (
            <Flex justify="center" py={12}>
              <VStack spacing={4}>
                <Text fontSize="lg" color="gray.500">
                  No products found
                </Text>
                <Button leftIcon={<AddIcon />} colorScheme="purple" onClick={onAddProductOpen}>
                  Add Your First Product
                </Button>
              </VStack>
            </Flex>
          )}
        </VStack>
      </Box>

      {/* Add Product Modal */}
      <AddShopProductModal isOpen={isAddProductOpen} onClose={onAddProductClose} onProductAdded={handleProductAdded} />
    </Flex>
  );
};

export default ShopHome;
