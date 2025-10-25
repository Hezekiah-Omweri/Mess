import React from 'react';
import {
  HStack,
  Button,
  VStack,
  Image,
  Text,
} from '@chakra-ui/react';
import EditorToolSection from './EditorToolSection';

interface Lut {
  id: string;
  name: string;
}

interface Style {
  id: string;
  name: string;
  image: string;
}

interface VisualEffectsToolsProps {
  luts: Lut[];
  selectedLut: string;
  onLutSelect: (lutId: string) => void;
  styles: Style[];
  selectedStyle: string;
  onStyleSelect: (styleId: string) => void;
}

const VisualEffectsTools: React.FC<VisualEffectsToolsProps> = ({
  luts,
  selectedLut,
  onLutSelect,
  styles,
  selectedStyle,
  onStyleSelect,
}) => {
  return (
    <>
      <EditorToolSection title="Color Grade">
        <HStack spacing={2} overflowX="auto" pb={2}>
          {luts.map(lut => <Button key={lut.id} size="sm" isActive={selectedLut === lut.id} onClick={() => onLutSelect(lut.id)}>{lut.name}</Button>)}
        </HStack>
      </EditorToolSection>
      <EditorToolSection title="AI Style Transfer">
        <HStack spacing={3} overflowX="auto" pb={2}>
          {styles.map(style => (<VStack key={style.id} onClick={() => onStyleSelect(style.id)} cursor="pointer"><Image src={style.image} boxSize="50px" objectFit="cover" borderRadius="md" border="2px solid" borderColor={selectedStyle === style.id ? 'purple.500' : 'transparent'} /><Text fontSize="xs">{style.name}</Text></VStack>))}
        </HStack>
      </EditorToolSection>
    </>
  );
};

export default VisualEffectsTools;