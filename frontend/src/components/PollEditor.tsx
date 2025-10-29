import React, { useState, useEffect } from 'react';
import {
  VStack,
  Heading,
  FormControl,
  FormLabel,
  Input,
  Button,
  HStack,
  IconButton,
} from '@chakra-ui/react';
import { CloseIcon } from '@chakra-ui/icons';

export interface Poll {
  question: string;
  options: string[];
}

interface PollEditorProps {
  initialPoll: Poll | null;
  onSave: (poll: Poll) => void;
  onCancel: () => void;
}

const PollEditor: React.FC<PollEditorProps> = ({ initialPoll, onSave, onCancel }) => {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);

  useEffect(() => {
    if (initialPoll) {
      setQuestion(initialPoll.question);
      setOptions(initialPoll.options);
    }
  }, [initialPoll]);

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleSavePoll = () => {
    const validOptions = options.filter(opt => opt.trim() !== '');
    if (question.trim() && validOptions.length >= 2) {
      onSave({ question, options: validOptions });
    }
  };

  return (
    <VStack spacing={4}>
      <Heading size="sm">Create a Poll</Heading>
      <FormControl isRequired><FormLabel>Question</FormLabel><Input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask a question..." /></FormControl>
      {options.map((option, index) => (<FormControl key={index}><Input value={option} onChange={(e) => handleOptionChange(index, e.target.value)} placeholder={`Option ${index + 1}`} /></FormControl>))}
      <HStack w="full"><Button flex={1} onClick={handleSavePoll}>Save Poll</Button><Button flex={1} variant="ghost" onClick={onCancel}>Cancel</Button></HStack>
    </VStack>
  );
};

export default PollEditor;