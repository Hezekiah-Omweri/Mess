import React, { forwardRef } from 'react';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverArrow,
  PopoverCloseButton,
  PopoverHeader,
  PopoverBody,
  HStack,
  IconButton,
  useToast,
  Box,
  VStack,
  Text,
} from '@chakra-ui/react';
import { FaWhatsapp, FaFacebook, FaLink, FaTelegram, FaReddit, FaInstagram, FaTiktok } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';
import { Moment } from '../types';

interface SharePopoverProps {
  moment: Moment;
  children: React.ReactNode;
}

export const SharePopover = forwardRef<HTMLDivElement, SharePopoverProps>(({ moment, children }, ref) => {
  const toast = useToast();
  const shareUrl = `${window.location.origin}/moments/${moment._id}`;
  const shareText = `Check out this moment from ${moment.creator.name}: ${moment.caption}`;

  const handleCopyLink = (platform?: string) => {
    navigator.clipboard.writeText(shareUrl);
    toast({
      title: 'Link Copied!',
      description: platform
        ? `The link is copied. Paste it in ${platform} to share.`
        : 'The moment link has been copied to your clipboard.',
      status: 'success',
      duration: 3000,
      isClosable: true,
    });
  };

  const shareOptions = [
    {
      label: 'WhatsApp',
      icon: FaWhatsapp,
      color: '#25D366',
      onClick: () => window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`, '_blank', 'noopener,noreferrer'),
    },
    {
      label: 'Facebook',
      icon: FaFacebook,
      color: '#1877F2',
      onClick: () => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank', 'noopener,noreferrer'),
    },
    {
      label: 'X',
      icon: FaXTwitter,
      color: 'black',
      onClick: () => window.open(`https://x.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`, '_blank', 'noopener,noreferrer'),
    },
    {
      label: 'Telegram',
      icon: FaTelegram,
      colorScheme: 'telegram',
      onClick: () => window.open(`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`, '_blank', 'noopener,noreferrer'),
    },
    {
      label: 'Reddit',
      icon: FaReddit,
      colorScheme: 'red',
      onClick: () => window.open(`https://www.reddit.com/submit?url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(`Check out this moment from ${moment.creator.name}`)}`, '_blank', 'noopener,noreferrer'),
    },
    {
      label: 'Instagram',
      icon: FaInstagram,
      color: '#E1306C',
      onClick: () => handleCopyLink('Instagram'),
    },
    {
      label: 'TikTok',
      icon: FaTiktok,
      color: 'black',
      onClick: () => handleCopyLink('TikTok'),
    },
    {
      label: 'Copy Link',
      icon: FaLink,
      color: 'gray.600',
      onClick: () => handleCopyLink(),
    },
  ];

  return (
    <Popover placement="top" trigger="click">
      <PopoverTrigger>
        <Box ref={ref} as="div">{children}</Box>
      </PopoverTrigger>
      <PopoverContent>
        <PopoverArrow />
        <PopoverCloseButton />
        <PopoverHeader>Share Moment</PopoverHeader>
        <PopoverBody>
          <HStack spacing={4} justify="center" wrap="wrap" align="start">
            {shareOptions.map((option) => (
              <VStack key={option.label} spacing={1} borderRadius="md" p={1} _hover={{ bg: 'gray.100' }} cursor="pointer">
                <IconButton
                  aria-label={`Share on ${option.label}`}
                  icon={<option.icon />}
                  isRound
                  size="md"
                  colorScheme={option.colorScheme}
                  color={option.color || (option.colorScheme ? `${option.colorScheme}.500` : 'inherit')}
                  variant="ghost"
                  onClick={option.onClick}
                />
                <Text fontSize="10px" color="gray.600" fontWeight="medium">{option.label}</Text>
              </VStack>
            ))}
          </HStack>
        </PopoverBody>
      </PopoverContent>
    </Popover>
  );
});