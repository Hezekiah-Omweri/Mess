import React, { useEffect, useState, useCallback } from 'react';
import {
  Box,
  Card,
  CardHeader,
  CardBody,
  Heading,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Text,
  VStack,
  HStack,
  Avatar,
  Button,
  ButtonGroup,
  Spinner,
  Flex,
  Badge,
  useToast,
} from '@chakra-ui/react';
import { useApiRequest } from '../hooks/useApiRequest';
import * as api from '../services/api';
import { useChatState } from '../context/ChatProvider';
import { Link as RouterLink } from 'react-router-dom';

interface ReportsPanelProps {
  onTakeAction: (user: Report['moment']['creator']) => void;
}

interface Report {
  _id: string;
  moment: {
    _id: string;
    creator: {
      _id: string;
      name: string;
      avatar: string;
    };
    caption: string;
  };
  reporter: {
    _id: string;
    name: string;
  };
  reason: string;
  status: 'pending' | 'resolved';
  createdAt: string;
}

const ReportsPanel: React.FC<ReportsPanelProps> = ({ onTakeAction }) => {
  const toast = useToast();
  const { socket } = useChatState();
  const [reports, setReports] = useState<Report[]>([]);

  const { execute: fetchReports, loading } = useApiRequest<void, Report[]>(api.getReports, {
    onSuccess: (data) => {
      setReports(data);
    },
    errorMessage: "Failed to fetch reports."
  });

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  // Listen for real-time updates for new reports
  useEffect(() => {
    if (!socket) return;

    const handleNewReport = (newReport: Report) => {
      console.log('New report event received on frontend:', newReport);
      // Don't show a toast if the document is not visible
      if (document.visibilityState === 'visible') {
        toast({ title: "A new report has been submitted.", status: 'info', position: 'top-right', isClosable: true });
      }
      fetchReports();
    };

    const handleReconnect = () => {
      toast({ title: "Reconnected", description: "Fetching latest reports...", status: 'info', duration: 2000, isClosable: true });
      fetchReports();
    };

    socket.on('new report', handleNewReport);
    socket.on('reconnect', handleReconnect);

    return () => {
      socket.off('new report', handleNewReport);
      socket.off('reconnect', handleReconnect);
    };
  }, [socket, fetchReports, toast]);

  const { execute: executeResolveReport } = useApiRequest<string, any>(api.resolveReport, {
    onSuccess: () => {
      toast({ title: "Report dismissed.", status: 'info' });
      fetchReports(); // Re-fetch reports to get the updated list
    },
    errorMessage: "Failed to dismiss report."
  });

  const handleDismiss = (reportId: string) => {
    executeResolveReport(reportId);
  };

  return (
    <Card>
      <CardHeader>
        <Heading size="md">Content Reports</Heading>
      </CardHeader>
      <CardBody>
        {loading ? (
          <Flex justify="center" align="center" h="200px"><Spinner size="xl" /></Flex>
        ) : !reports || reports.filter((r: Report) => r.status === 'pending').length === 0 ? (
          <Text>No pending reports.</Text>
        ) : (
          <Table variant="simple" size="sm">
            <Thead>
              <Tr>
                <Th>Reported Moment</Th>
                <Th>Reason</Th>
                <Th>Reported By</Th>
                <Th>Date</Th>
                <Th>Actions</Th>
              </Tr>
            </Thead>
            <Tbody>
              {reports.filter((r: Report) => r.status === 'pending').map((report: Report) => (
                <Tr key={report._id}>
                  <Td><HStack><Avatar size="sm" src={report.moment.creator.avatar} /><Text noOfLines={2}>{report.moment.caption || 'No caption'}</Text></HStack></Td>
                  <Td><Badge colorScheme="red">{report.reason}</Badge></Td>
                  <Td>{report.reporter.name}</Td>
                  <Td>{new Date(report.createdAt).toLocaleDateString()}</Td>
                  <Td>
                    <ButtonGroup size="xs" variant="outline">
                      <Button as={RouterLink} to={`/moment/${report.moment._id}`} target="_blank">View</Button>
                      <Button colorScheme="orange" onClick={() => onTakeAction(report.moment.creator)}>Take Action</Button>
                      <Button onClick={() => handleDismiss(report._id)}>Dismiss</Button>
                    </ButtonGroup>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        )}
      </CardBody>
    </Card>
  );
};

export default ReportsPanel;