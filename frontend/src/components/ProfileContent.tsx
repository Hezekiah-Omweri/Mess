import React from 'react';
import {
  Box,
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
  Grid,
  Text,
  Flex,
} from '@chakra-ui/react';
import { Moment, Product, User } from '../types';
import MomentsGrid from './MomentsGrid';
import ProductCard from './ProductCard';

interface ProfileContentProps {
  creator: User;
  isMyProfile: boolean;
  moments: Moment[];
  allProducts: Product[];
  onMessage: (productName?: string) => void;
}

const ProfileContent: React.FC<ProfileContentProps> = ({
  creator,
  isMyProfile,
  moments,
  allProducts,
  onMessage,
}) => {
  return (
    <Box mt={4}>
      <Tabs isFitted variant="enclosed-colored" colorScheme="purple">
        <TabList>
          <Tab>Moments</Tab>
          <Tab>Shop</Tab>
        </TabList>
        <TabPanels>
          <TabPanel p={0} pt={2}>
            <MomentsGrid moments={moments} />
          </TabPanel>
          <TabPanel>
            {allProducts.length > 0 ? (
              <Grid templateColumns="repeat(auto-fill, minmax(200px, 1fr))" gap={4}>
                {allProducts.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </Grid>
            ) : (
              <Flex justify="center" align="center" h="200px"><Text color="gray.500">No products in the shop yet.</Text></Flex>
            )}
          </TabPanel>
        </TabPanels>
      </Tabs>
    </Box>
  );
};

export default ProfileContent;