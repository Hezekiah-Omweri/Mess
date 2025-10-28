import React, { useState, useRef, useEffect } from 'react';
import { Box, Image, Text, Icon, Link, Flex, VStack, IconButton, Progress, Menu, MenuButton, MenuList, MenuItem } from '@chakra-ui/react';
import { FaFilePdf, FaFileAlt, FaFileWord, FaFileExcel, FaPlay, FaPause, FaVolumeUp, FaEllipsisV, FaFilePowerpoint, FaFileArchive, FaFileCsv } from 'react-icons/fa';

interface FileTypeConfigEntry {
  check: (mime: string) => boolean;
  icon: React.ElementType;
  color: string;
}

interface FilePreviewProps {
  fileUrl: string;
  fileType: string; // 'image', 'video', 'raw' (from Cloudinary's resource_type)
  mimeType: string; // e.g., 'image/jpeg', 'application/pdf', 'video/mp4'
  fileName?: string; // Optional: to display a more user-friendly name
  fileSize?: number; // in bytes
  duration?: number; // in seconds
}

const fileTypeConfig: FileTypeConfigEntry[] = [
  {
    check: (mime: string) => typeof mime === 'string' && mime.includes('pdf'),
    icon: FaFilePdf,
    color: 'red.500',
  },
  {
    check: (mime: string) => typeof mime === 'string' && mime.includes('word'),
    icon: FaFileWord,
    color: 'blue.500',
  },
  {
    check: (mime: string) => typeof mime === 'string' && (mime.includes('excel') || mime.includes('spreadsheet')),
    icon: FaFileExcel,
    color: 'green.500',
  },
  {
    check: (mime: string) => typeof mime === 'string' && mime.includes('powerpoint'),
    icon: FaFilePowerpoint,
    color: 'orange.500',
  },
  {
    check: (mime: string) => typeof mime === 'string' && mime.includes('csv'),
    icon: FaFileCsv,
    color: 'teal.500',
  },
  {
    check: (mime: string) => typeof mime === 'string' && (mime.includes('zip') || mime.includes('x-rar-compressed') || mime.includes('x-7z-compressed') || mime.includes('x-tar')),
    icon: FaFileArchive,
    color: 'yellow.500',
  },
  {
    check: (mime: string) => true, // This will always match if reached
    icon: FaFileAlt,
    color: 'gray.500',
  },
];

const formatDuration = (seconds: number) => {
  if (isNaN(seconds) || seconds < 0) return '0:00';
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

const formatBytes = (bytes: number, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

const FilePreview: React.FC<FilePreviewProps> = ({ fileUrl, fileType, mimeType, fileName, fileSize, duration }) => {
  // --- Hooks for Audio Player (must be at top level) ---
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(duration || 0);

  useEffect(() => {
    // This effect is for the audio player.
    // Only attach listeners if it's an audio file.
    if (fileType !== 'audio' && !mimeType.startsWith('audio/')) return;

    const audio = audioRef.current;
    if (!audio) return;

    const setAudioData = () => setAudioDuration(audio.duration);
    const updateTime = () => setCurrentTime(audio.currentTime);
    audio.addEventListener('loadedmetadata', setAudioData);
    audio.addEventListener('timeupdate', updateTime);

    return () => {
      audio.removeEventListener('loadedmetadata', setAudioData);
      audio.removeEventListener('timeupdate', updateTime);
    };
  }, [fileType, mimeType]); // Rerun if the file type changes

  const getFileNameFromUrl = (url: string) => {
    try {
      const urlObj = new URL(url);
      const pathSegments = urlObj.pathname.split('/');
      return decodeURIComponent(pathSegments[pathSegments.length - 1]);
    } catch (e) {
      return 'File'; // Fallback if URL is malformed
    }
  };

  const displayFileName = fileName || getFileNameFromUrl(fileUrl);

  if (fileType === 'image' || (typeof mimeType === 'string' && mimeType.startsWith('image/'))) { // Also check mimeType for robustness
    return (
      <Link href={fileUrl} isExternal>
        <Image src={fileUrl} alt="Attached image" borderRadius="md" maxH="300px" objectFit="contain" />
      </Link>
    );
  }
  
  if (fileType === 'video' || (typeof mimeType === 'string' && mimeType.startsWith('video/'))) { // Also check mimeType for robustness
    return (
      <Box position="relative" maxW="300px" borderRadius="md" overflow="hidden" cursor="pointer" onClick={() => window.open(fileUrl, '_blank')}>
        <video src={fileUrl} style={{ maxWidth: '100%', maxHeight: '300px', borderRadius: 'inherit' }} />
        <Flex
          position="absolute"
          top="0"
          left="0"
          right="0"
          bottom="0"
          align="center"
          justify="center"
          bg="blackAlpha.300"
        >
          <Icon as={FaPlay} color="white" boxSize={8} />
        </Flex>
        <Flex position="absolute" bottom="2" left="2" bg="blackAlpha.600" color="white" px="2" py="0.5" borderRadius="md" fontSize="xs" align="center">
          {duration != null && <Text>{formatDuration(duration)}</Text>}
          {duration != null && fileSize != null && <Text mx="1.5" children="•" />}
          {fileSize != null && <Text>{formatBytes(fileSize)}</Text>}
        </Flex>
      </Box>
    );
  }

  if (fileType === 'audio' || (typeof mimeType === 'string' && mimeType.startsWith('audio/'))) {
    const handlePlayPause = () => {
      if (audioRef.current) {
        if (isPlaying) {
          audioRef.current.pause();
        } else {
          audioRef.current.play();
        }
        setIsPlaying(!isPlaying);
      }
    };

    const progressPercent = audioDuration > 0 ? (currentTime / audioDuration) * 100 : 0;

    return (
      <Flex w="300px" bg="white" _dark={{ bg: 'gray.600' }} p={2} borderRadius="lg" boxShadow="sm" align="center">
        <audio ref={audioRef} src={fileUrl} preload="metadata" />
        <IconButton
          aria-label={isPlaying ? 'Pause' : 'Play'}
          icon={isPlaying ? <FaPause /> : <FaPlay />}
          onClick={handlePlayPause}
          isRound
          size="sm"
          mr={3}
        />
        <VStack align="start" spacing={1} flex="1" mr={3}>
          <Text fontSize="xs" color="gray.500" _dark={{ color: 'gray.300' }}>{formatDuration(currentTime)} / {formatDuration(audioDuration)}</Text>
          <Progress value={progressPercent} size="xs" w="100%" borderRadius="full" />
        </VStack>
        <Icon as={FaVolumeUp} color="gray.500" _dark={{ color: 'gray.300' }} mr={3} />
        <Menu placement="top-end">
          <MenuButton as={IconButton} aria-label="Options" icon={<FaEllipsisV />} variant="ghost" size="sm" isRound />
          <MenuList>
            <MenuItem key="open" onClick={() => window.open(fileUrl, '_blank')}>Open in new tab</MenuItem>
            <MenuItem key="download" as="a" href={fileUrl} download={displayFileName}>Download</MenuItem>
          </MenuList>
        </Menu>
      </Flex>
    );
  }

  // Find the matching file type configuration, or use a default
  const configToUse = fileTypeConfig.find(config => config.check(mimeType)) || {
    icon: FaFileAlt,
    color: 'gray.500',
  };
  const { icon, color: iconColor } = configToUse;

  return (
    <Link href={fileUrl} isExternal target="_blank" _hover={{ textDecoration: 'none' }}>
      <Flex align="center" p={3} bg="gray.100" borderRadius="md" maxW="300px" border="1px solid" borderColor="gray.200" _dark={{ bg: 'gray.600', borderColor: 'gray.500' }}>
        <Icon as={icon} w={8} h={8} mr={3} color={iconColor} />
        <VStack align="start" spacing={0}>
          <Text fontWeight="medium" isTruncated>{displayFileName}</Text>
          <Text fontSize="xs" color="gray.500" _dark={{ color: 'gray.300' }}>Click to view/download</Text>
        </VStack>
      </Flex>
    </Link>
  );
};

export default FilePreview;