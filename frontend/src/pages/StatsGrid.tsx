import React from 'react';
import {
  Grid,
  GridItem,
  Stat,
  StatLabel,
  StatNumber,
  Card,
  CardBody,
  Heading,
  Text,
} from '@chakra-ui/react';

interface AdminStats {
  users: { total: number; creators: number; admins: number; suspended: number; banned: number; };
  withdrawals: { total: number; pending: number; approved: number; rejected: number; suspended: number; };
  content: { groups: number; moments: number; };
}

interface StatsGridProps {
  stats: AdminStats | null;
}

const StatCard: React.FC<{ title: string; value: number | string; helpText?: string }> = ({ title, value, helpText }) => (
    <Card>
        <CardBody>
            <Stat>
                <StatLabel>{title}</StatLabel>
                <StatNumber>{value}</StatNumber>
                {helpText && <Text fontSize="sm" color="gray.500">{helpText}</Text>}
            </Stat>
        </CardBody>
    </Card>
);

const StatsGrid: React.FC<StatsGridProps> = ({ stats }) => {
  if (!stats) {
    return (
        <Grid templateColumns="repeat(auto-fit, minmax(200px, 1fr))" gap={6}>
            {[...Array(4)].map((_, i) => (
                <Card key={i}><CardBody><Heading size="md">Loading...</Heading></CardBody></Card>
            ))}
        </Grid>
    );
  }

  return (
    <Grid templateColumns="repeat(auto-fit, minmax(200px, 1fr))" gap={6}>
      <StatCard title="Total Users" value={stats.users.total} helpText={`${stats.users.creators} Creators`} />
      <StatCard title="Total Revenue" value={`$${(stats.withdrawals.total * 1.2).toFixed(0)}`} helpText="Estimated" />
      <StatCard
        title="Pending Withdrawals"
        value={stats.withdrawals.pending}
        helpText={`Total: ${stats.withdrawals.total}`}
      />
      <StatCard title="Total Moments" value={stats.content.moments} helpText={`${stats.content.groups} Groups`} />
    </Grid>
  );
};

export default StatsGrid;