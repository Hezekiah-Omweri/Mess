import { useState, useEffect, useCallback } from 'react';
import {
  getCreatorTotalGifts,
  getCreatorGiftsReceived,
  getMyWithdrawalRequests,
  getCreatorEarningsAnalytics,
  getCreatorCommunityTotals,
} from '../services/api';
import { User } from '../types'; // Standardize User import
import { useApiRequest } from './useApiRequest';

// Define types for the data we expect from the API
interface Gift {
  _id: string; 
  sender: { name: string; avatar: string; };
  moment?: { content: string; mediaUrl: string; };
  value: number;
  createdAt: string;
}

interface WithdrawalRequest {
  _id: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
  processedAt?: string;
}

interface EarningsData {
  name: string;
  earnings: number;
}

export const useCreatorDashboard = (user: User | null) => {
  const [totalGifts, setTotalGifts] = useState(0);
  const [giftsReceived, setGiftsReceived] = useState<Gift[]>([]);
  const [communityGroupTotals, setCommunityGroupTotals] = useState([]); // Define a proper type if you have one
  const [withdrawalRequests, setWithdrawalRequests] = useState<WithdrawalRequest[]>([]);
  const [earningsData, setEarningsData] = useState<EarningsData[]>([]);

  const { loading: isFetching, error, execute: fetchCreatorData } = useApiRequest(
    async (userId: string) => {
      // Fetch all creator data in parallel
      const [totalGiftsRes, giftsReceivedRes, withdrawalRequestsRes, earningsDataRes, communityTotalsRes] = await Promise.all([
        getCreatorTotalGifts(userId),
        getCreatorGiftsReceived(userId),
        getMyWithdrawalRequests(),
        getCreatorEarningsAnalytics(),
        getCreatorCommunityTotals(userId),
      ]);

      return {
        totalGifts: totalGiftsRes.data.totalGifts || 0,
        giftsReceived: giftsReceivedRes.data || [],
        withdrawalRequests: withdrawalRequestsRes.data || [],
        earningsData: earningsDataRes.data.earningsData || [],
        communityGroupTotals: communityTotalsRes.data || [],
      };
    },
    {
      onSuccess: (data) => {
        setTotalGifts(data.totalGifts);
        setGiftsReceived(data.giftsReceived);
        setWithdrawalRequests(data.withdrawalRequests);
        setEarningsData(data.earningsData);
        setCommunityGroupTotals(data.communityGroupTotals);
      },
      errorMessage: 'Could not load dashboard data.'
    }
  );

  useEffect(() => {
    if (user?._id) fetchCreatorData(user._id);
  }, [user, fetchCreatorData]);

  return { totalGifts, giftsReceived, communityGroupTotals, withdrawalRequests, earningsData, isFetching, error, fetchCreatorData };
};