import React from 'react';
import { FormControl, FormLabel } from '@chakra-ui/react';

interface EditorToolSectionProps {
  title: string;
  children: React.ReactNode;
}

const EditorToolSection: React.FC<EditorToolSectionProps> = ({ title, children }) => {
  return (
    <FormControl>
      <FormLabel>{title}</FormLabel>
      {children}
    </FormControl>
  );
};

export default EditorToolSection;