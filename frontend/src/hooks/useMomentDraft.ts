import { useCallback } from 'react';
import { useToast } from '@chakra-ui/react';
import { Clip, EditorState } from '../components/types';

type DraftClip = Omit<Clip, 'file'> & { file?: undefined };

interface Draft {
  clips: DraftClip[];
  editorState: EditorState | null;
  caption: string;
}

interface UseMomentDraftProps {
  onLoad: (draftData: { clips: Clip[], editorState: EditorState | null, caption: string }) => void;
}

export const useMomentDraft = ({ onLoad }: UseMomentDraftProps) => {
  const toast = useToast();

  const prepareClipForDraft = (clip: Clip): DraftClip => {
    const { file, ...rest } = clip;
    return rest;
  };

  const saveDraft = useCallback((clips: Clip[], editorState: EditorState | null, caption: string) => {
    if (clips.length === 0) {
      toast({ title: 'Nothing to save.', status: 'info', duration: 2000 });
      return;
    }
    const draft: Draft = {
      clips: clips.map(prepareClipForDraft), // Remove File object for storage
      editorState,
      caption,
    };
    localStorage.setItem('momentDraft', JSON.stringify(draft));
    toast({ title: 'Draft saved!', status: 'success', duration: 2000 });
  }, [toast]);

  const loadDraft = useCallback(() => {
    const savedDraft = localStorage.getItem('momentDraft');
    if (savedDraft) {
      toast({ title: 'Draft Loaded (Preview Only)', description: 'File uploads would need to be re-selected to post.', status: 'info', duration: 4000 });
      const draft: Draft = JSON.parse(savedDraft);
      onLoad({ clips: draft.clips as Clip[], editorState: draft.editorState, caption: draft.caption });
    } else {
      toast({ title: 'No draft found.', status: 'info', duration: 2000 });
    }
  }, [toast, onLoad]);

  return { saveDraft, loadDraft };
};