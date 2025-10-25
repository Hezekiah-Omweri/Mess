import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { Product } from '../types';

interface UseProductsParams {
  search?: string;
  category?: string;
  sort?: string;
}

export const useProducts = (params: UseProductsParams) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/products', {
        params: {
          search: params.search,
          category: params.category,
          sort: params.sort,
        },
      });
      setProducts(response.data.products);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch products.');
    } finally {
      setLoading(false);
    }
  }, [params.search, params.category, params.sort]);

  useEffect(() => {
    const debounceTimeout = setTimeout(() => {
      fetchProducts();
    }, 300); // Debounce to prevent rapid API calls while typing

    return () => clearTimeout(debounceTimeout);
  }, [fetchProducts]);

  return {
    products,
    loading,
    error,
    refetch: fetchProducts,
  };
};