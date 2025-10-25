import React, { useMemo } from 'react';
import { Table, Thead, Tbody, Tr, Th, Td, Text } from '@chakra-ui/react';
import { User } from '../context/AuthContext';

interface UserGeoTableProps {
  users: User[];
}

const UserGeoTable: React.FC<UserGeoTableProps> = ({ users }) => {
  const geoData = useMemo(() => {
    const countryMap = new Map<string, number>();
    users.forEach(user => {
      if (user.country) {
        countryMap.set(user.country, (countryMap.get(user.country) || 0) + 1);
      }
    });
    return Array.from(countryMap.entries())
      .map(([country, count]) => ({ country, count }))
      .sort((a, b) => b.count - a.count);
  }, [users]);

  return (
    <Table variant="simple" size="sm">
      <Thead>
        <Tr>
          <Th>Country</Th>
          <Th isNumeric>Users</Th>
        </Tr>
      </Thead>
      <Tbody>
        {geoData.map(({ country, count }) => (
          <Tr key={country}>
            <Td>{country}</Td>
            <Td isNumeric>{count}</Td>
          </Tr>
        ))}
      </Tbody>
    </Table>
  );
};

export default UserGeoTable;