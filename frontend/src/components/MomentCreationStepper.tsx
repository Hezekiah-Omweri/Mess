import React from 'react';
import PollEditor, { Poll } from './PollEditor';
import ProductTagger from './ProductTagger';
import { mockProducts } from './mockData';
import MomentEditorDetails from './MomentEditorDetails';
import { Clip, EditorState } from './types';
import { MomentCreatorState, MomentCreatorActions } from '../hooks/useMomentCreator';

interface GiftGate {
  giftType: 'Rose' | 'Chicken' | 'Goat';
  unlockTime: number;
}

interface MomentCreationStepperProps {
  state: MomentCreatorState;
  actions: MomentCreatorActions;
}

const MomentCreationStepper: React.FC<MomentCreationStepperProps> = ({ state, actions }) => {
  switch (state.step) {
    case 'tagging':
      return (
        <ProductTagger
          products={mockProducts}
          taggedProductIds={state.taggedProductIds}
          onProductTag={actions.handleProductTagging}
          onDone={() => actions.setStep('details')}
        />
      );
    case 'poll':
      return (
        <PollEditor
          initialPoll={state.poll}
          onSave={actions.handleSavePoll}
          onCancel={() => actions.setStep('details')}
        />
      );
    case 'details':
    default:
      return <MomentEditorDetails state={state} actions={actions} />;
  }
};

export default MomentCreationStepper;