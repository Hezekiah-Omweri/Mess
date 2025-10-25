import React from 'react';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverArrow,
  PopoverCloseButton,
  PopoverHeader,
  PopoverBody,
  IconButton,
  VStack,
  Button,
  Select,
  Text,
  useToast,
} from '@chakra-ui/react';
import { FaFlag } from 'react-icons/fa';
import { useApiRequest } from '../hooks/useApiRequest';
import { reportMoment } from '../services/api';

interface ReportActionProps {
  momentId: string;
}

const reportReasons = [
  "Spam or Misleading",
  "Nudity or Sexual Content",
  "Hate Speech or Symbols",
  "Violence or Dangerous Content",
  "Harassment or Bullying",
  "Intellectual Property Violation",
  "Other",
];

const ReportAction: React.FC<ReportActionProps> = ({ momentId }) => {
  const [reason, setReason] = React.useState('');
  const toast = useToast();

  const { execute: executeReport, loading: isReporting } = useApiRequest(reportMoment, {
    onSuccess: () => {
      toast({ title: "Report submitted", description: "Thank you for helping keep our community safe.", status: 'success' });
      // Popover will close automatically on success if we manage state correctly
    },
    errorMessage: "Failed to submit report."
  });

  const handleReportConfirm = (onClose: () => void) => {
    if (!reason) return;
    executeReport({ momentId, reason });
    onClose(); // Close the popover
  };

  return (
    <Popover placement="left-start" onOpen={() => setReason('')} isLazy>
      {({ onClose }) => (
        <>
          <PopoverTrigger>
            <IconButton
              aria-label="Report moment"
              icon={<FaFlag />}
              color="white"
              bg="blackAlpha.400"
              _hover={{ bg: 'blackAlpha.600' }}
              isRound
              size="lg"
            />
          </PopoverTrigger>
          <PopoverContent>
            <PopoverArrow />
            <PopoverCloseButton />
            <PopoverHeader>Report Moment</PopoverHeader>
            <PopoverBody>
              <VStack spacing={4} align="stretch">
                <Text fontSize="sm">Why are you reporting this moment? Your report is anonymous.</Text>
                <Select placeholder="Select a reason" size="sm" value={reason} onChange={(e) => setReason(e.target.value)}>
                  {reportReasons.map(r => <option key={r} value={r}>{r}</option>)}
                </Select>
                <Button colorScheme="red" size="sm" onClick={() => handleReportConfirm(onClose)} isDisabled={!reason} isLoading={isReporting}>Submit Report</Button>
              </VStack>
            </PopoverBody>
          </PopoverContent>
        </>
      )}
    </Popover>
  );
};

export default ReportAction;