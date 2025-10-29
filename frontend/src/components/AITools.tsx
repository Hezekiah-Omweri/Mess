import React, { useState, useCallback } from 'react';
import { Button, HStack, useToast } from '@chakra-ui/react';
import { TextOverlay } from './types';

interface AIToolsProps {
  isClipZoomed: boolean;
  onSubtitlesGenerated: (subtitles: TextOverlay[]) => void;
}

type AITool = 'lighting' | 'jumpcut' | 'greenscreen' | 'subtitles';

const AITools: React.FC<AIToolsProps> = ({ isClipZoomed, onSubtitlesGenerated }) => {
  const toast = useToast();
  const [processingTool, setProcessingTool] = useState<AITool | null>(null);

  const handleAITool = useCallback(async (tool: AITool, duration: number, successMessage: string, action?: () => void) => {
    setProcessingTool(tool);
    try {
      await new Promise(resolve => setTimeout(resolve, duration));
      if (action) {
        action();
      }
      toast({ title: successMessage, status: 'success', duration: 2000 });
    } catch (error) {
      toast({
        title: `Error processing ${tool}`,
        description: (error as Error).message,
        status: 'error',
        duration: 3000,
      });
    } finally {
      setProcessingTool(null);
    }
  }, [toast]);

  const handleLightingEnhance = () => handleAITool('lighting', 1500, 'Lighting and color enhanced!');
  const handleJumpCut = () => handleAITool('jumpcut', 2500, 'Silences removed successfully!');
  const handleGreenScreen = () => handleAITool('greenscreen', 3000, 'Background removed! You can now add a new background.');

  const handleGenerateSubtitles = async () => {
    handleAITool('subtitles', 3500, 'Subtitles generated successfully!', () => {
      // Mock generated subtitles. In a real app, this would come from a speech-to-text API.
      const mockSubtitles: Omit<TextOverlay, 'id'>[] = [
        { text: "Hey everyone, welcome back!", position: { x: 50, y: 85 }, color: 'white', fontSize: 20, fontFamily: 'sans-serif' },
        { text: "Today we're looking at this amazing new product.", position: { x: 50, y: 85 }, color: 'white', fontSize: 20, fontFamily: 'sans-serif' },
        { text: "It's incredibly easy to use.", position: { x: 50, y: 85 }, color: 'white', fontSize: 20, fontFamily: 'sans-serif' },
      ];
      const subtitlesWithIds = mockSubtitles.map(sub => ({
        ...sub,
        id: `sub-${Date.now()}-${Math.random()}`,
      }));
      onSubtitlesGenerated(subtitlesWithIds);
    });
  };

  return (
    <>
      <HStack w="full">
        <Button flex={1} onClick={handleLightingEnhance} isLoading={processingTool === 'lighting'} isDisabled={!!processingTool}>
          AI Lighting
        </Button>
        <Button flex={1} colorScheme={isClipZoomed ? 'purple' : 'gray'} isDisabled>
          Dynamic Zoom
        </Button>
      </HStack>
      <Button w="full" onClick={handleJumpCut} isLoading={processingTool === 'jumpcut'} isDisabled={!!processingTool}>
        AI Jump Cut (Remove Silences)
      </Button>
      <Button w="full" onClick={handleGreenScreen} isLoading={processingTool === 'greenscreen'} isDisabled={!!processingTool}>
        AI Green Screen (Remove Background)
      </Button>
      <Button w="full" onClick={handleGenerateSubtitles} isLoading={processingTool === 'subtitles'} isDisabled={!!processingTool}>
        AI Subtitles (Generate Captions)
      </Button>
    </>
  );
};

export default AITools;