import React, { useMemo } from 'react';
import { Box, Heading, Text } from '@chakra-ui/react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { User } from '../context/AuthContext';
import { format, subDays, parseISO } from 'date-fns';

interface UserGrowthChartProps {
  users: User[];
}

const UserGrowthChart: React.FC<UserGrowthChartProps> = ({ users }) => {
  const chartData = useMemo(() => {
    const dataMap = new Map<string, number>();
    const days = 30; // Show last 30 days

    // Initialize the last 30 days with 0 signups
    for (let i = 0; i < days; i++) {
      const date = subDays(new Date(), i);
      const formattedDate = format(date, 'MMM dd');
      dataMap.set(formattedDate, 0);
    }

    // Populate with actual user signups
    users.forEach(user => {
      const signupDate = format(parseISO(user.createdAt), 'MMM dd');
      if (dataMap.has(signupDate)) {
        dataMap.set(signupDate, (dataMap.get(signupDate) || 0) + 1);
      }
    });

    // Convert map to array and sort by date
    return Array.from(dataMap.entries())
      .map(([date, signups]) => ({ date, signups }))
      .reverse(); // To show oldest to newest
  }, [users]);

  return (
    <Box h="350px" w="100%">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />
          <XAxis dataKey="date" fontSize="12px" />
          <YAxis allowDecimals={false} fontSize="12px" />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="signups" name="New Users" stroke="#8884d8" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
        </LineChart>
      </ResponsiveContainer>
    </Box>
  );
};

export default UserGrowthChart;