import { useReducer, useCallback } from 'react';
import { useToast } from '@chakra-ui/react';
import { Clip, EditorState } from '../components/types';
import { Poll } from '../components/PollEditor';
import { useMomentDraft } from './useMomentDraft';
import { useMoments } from './useMoments'; // Import the moments hook

interface GiftGate {
  giftType: 'Rose' | 'Chicken' | 'Goat';
  unlockTime: number;
}

export interface MomentCreatorState {
  caption: string;
  clips: Clip[];
  activeClipIndex: number;
  isLoading: boolean;
  step: 'details' | 'tagging' | 'poll';
  taggedProductIds: string[];
  isGeneratingCaption: boolean;
  poll: Poll | null;
  giftGate: GiftGate | null;
  editorState: EditorState | null;
  backgroundMusic: { file: File, url: string } | null;
  musicVolume: number;
}

export type MomentCreatorActions = ReturnType<typeof useMomentCreator>['actions'];

type SetFieldAction<K extends keyof MomentCreatorState> = { type: 'SET_FIELD'; field: K; payload: MomentCreatorState[K] };

type MomentCreatorAction =
  | { [K in keyof MomentCreatorState]: SetFieldAction<K> }[keyof MomentCreatorState]
  | { type: 'ADD_CLIPS'; payload: Clip[] }
  | { type: 'UPDATE_CLIPS'; payload: { clips: Clip[]; newActiveIndex: number } }
  | { type: 'TAG_PRODUCT'; payload: string }
  | { type: 'SET_FROM_DRAFT'; payload: { clips: Clip[]; editorState: EditorState | null; caption: string } }
  | { type: 'RESET' };

interface UseMomentCreatorProps {
  onMomentCreated: () => void;
  onClose: () => void;
}

export const useMomentCreator = ({ onMomentCreated, onClose }: UseMomentCreatorProps) => {
  const toast = useToast();
  const { createMoment } = useMoments({}); // Get the createMoment function

  const initialState: MomentCreatorState = {
    caption: '',
    clips: [],
    activeClipIndex: 0,
    isLoading: false,
    step: 'details',
    taggedProductIds: [],
    isGeneratingCaption: false,
    poll: null,
    giftGate: null,
    editorState: null,
    backgroundMusic: null,
    musicVolume: 50,
  };

  const reducer = (state: MomentCreatorState, action: MomentCreatorAction): MomentCreatorState => {
    switch (action.type) {
      case 'SET_FIELD':
        return { ...state, [action.field]: action.payload };
      case 'ADD_CLIPS':
        return { ...state, clips: [...state.clips, ...action.payload] };
      case 'UPDATE_CLIPS':
        return { ...state, clips: action.payload.clips, activeClipIndex: action.payload.newActiveIndex };
      case 'TAG_PRODUCT':
        const newTaggedIds = state.taggedProductIds.includes(action.payload)
          ? state.taggedProductIds.filter(id => id !== action.payload)
          : [...state.taggedProductIds, action.payload];
        return { ...state, taggedProductIds: newTaggedIds };
      case 'SET_FROM_DRAFT':
        return { ...state, ...action.payload };
      case 'RESET':
        state.clips.forEach(clip => URL.revokeObjectURL(clip.url));
        if (state.backgroundMusic) URL.revokeObjectURL(state.backgroundMusic.url);
        return initialState;
      default:
        return state;
    }
  };

  const [state, dispatch] = useReducer(reducer, initialState);
  const { caption, clips, activeClipIndex, isLoading, step, taggedProductIds, isGeneratingCaption, poll, giftGate, editorState, backgroundMusic, musicVolume } = state;

  const { saveDraft, loadDraft } = useMomentDraft({
    onLoad: (draftData) => dispatch({ type: 'SET_FROM_DRAFT', payload: draftData }),
  });

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const newClips = Array.from(event.target.files).map(file => ({
        file,
        url: URL.createObjectURL(file),
        volume: 1,
      }));
      dispatch({ type: 'ADD_CLIPS', payload: newClips });
    }
  }, []);

  const handleMusicChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      dispatch({ type: 'SET_FIELD', field: 'backgroundMusic', payload: {
        file, url: URL.createObjectURL(file),
      }});
    }
  }, []);

  const handleProductTagging = (productId: string) => dispatch({ type: 'TAG_PRODUCT', payload: productId });

  const handleGenerateCaption = useCallback(async () => {
    if (clips.length === 0) {
      toast({ title: 'Please upload a video first.', status: 'warning', duration: 2000 });
      return;
    }
    dispatch({ type: 'SET_FIELD', field: 'isGeneratingCaption', payload: true });
    await new Promise(resolve => setTimeout(resolve, 2000));
    dispatch({ type: 'SET_FIELD', field: 'caption', payload: 'Loving this new look! What do you think? #OOTD #Fashion #Style' });
    dispatch({ type: 'TAG_PRODUCT', payload: 'p1' });
    dispatch({ type: 'TAG_PRODUCT', payload: 'p2' });
    dispatch({ type: 'SET_FIELD', field: 'isGeneratingCaption', payload: false });
    toast({ title: 'AI caption and tags generated!', status: 'success', duration: 2000 });
  }, [clips.length, toast]);

  const handleClose = useCallback(() => {
    dispatch({ type: 'RESET' });
    onClose();
  }, [onClose]);

  const handleSubmit = useCallback(async () => {
    if (clips.length === 0 || !caption) {
      toast({ title: 'Please provide a video and a caption.', status: 'warning' });
      return;
    }
    dispatch({ type: 'SET_FIELD', field: 'isLoading', payload: true });

    const formData = new FormData();
    clips.forEach(clip => {
      // Ensure we only append the File object, not the blob URL
      if (clip.file) {
        formData.append('videos', clip.file);
      }
    });
    formData.append('caption', caption);
    if (backgroundMusic?.file) {
      formData.append('backgroundMusic', backgroundMusic.file);
    }
    if (poll) formData.append('poll', JSON.stringify(poll));
    if (giftGate) formData.append('giftGate', JSON.stringify(giftGate));
    if (editorState) formData.append('editorState', JSON.stringify(editorState));
    formData.append('taggedProductIds', JSON.stringify(taggedProductIds));

    await createMoment(formData); // Use the actual API call
    toast({ title: 'Moment created successfully!', status: 'success' });
    onMomentCreated(); // Refresh the moments feed
    handleClose(); // Reset state and close modal
    dispatch({ type: 'SET_FIELD', field: 'isLoading', payload: false });
  }, [clips, caption, backgroundMusic, poll, giftGate, editorState, taggedProductIds, toast, onMomentCreated, handleClose]);

  const handleSavePoll = useCallback((newPoll: Poll) => {
    dispatch({ type: 'SET_FIELD', field: 'poll', payload: newPoll });
    dispatch({ type: 'SET_FIELD', field: 'step', payload: 'details' });
  }, []);

  const handleClipsUpdate = useCallback((updatedClips: Clip[], newActiveIndex: number) => {
    dispatch({ type: 'UPDATE_CLIPS', payload: { clips: updatedClips, newActiveIndex } });
  }, []);

  const handleSaveDraft = () => saveDraft(clips, editorState, caption);
  const handleLoadDraft = () => loadDraft();

  // Prop setters for controlled components
  const setCaption = (payload: string) => dispatch({ type: 'SET_FIELD', field: 'caption', payload });
  const setStep = (payload: 'details' | 'tagging' | 'poll') => dispatch({ type: 'SET_FIELD', field: 'step', payload });
  const setGiftGate = (payload: GiftGate | null) => dispatch({ type: 'SET_FIELD', field: 'giftGate', payload });
  const setEditorState = (payload: EditorState | null) => dispatch({ type: 'SET_FIELD', field: 'editorState', payload });
  const setBackgroundMusic = (payload: { file: File, url: string } | null) => dispatch({ type: 'SET_FIELD', field: 'backgroundMusic', payload });
  const setMusicVolume = (payload: number) => dispatch({ type: 'SET_FIELD', field: 'musicVolume', payload });

  const actions = {
    setCaption,
    setStep,
    setGiftGate,
    setEditorState,
    setBackgroundMusic,
    setMusicVolume,
    handleFileChange,
    handleMusicChange,
    handleProductTagging,
    handleGenerateCaption,
    handleSubmit,
    handleClose,
    handleSavePoll,
    handleClipsUpdate,
    handleSaveDraft,
    handleLoadDraft,
  };

  return {
    state,
    actions,
  };
};