// Play submission with toast feedback (expanded battle view).

import { showToast } from '@devvit/web/client';
import type { BattleView } from '../../shared/game';
import { sendPlay } from './api';

/** Returns a handler that submits a card play and updates the view. */
export const submitPlay = (setView: (v: BattleView) => void) => {
  return async (cardIndex: number) => {
    const res = await sendPlay(cardIndex);
    if (res.ok) {
      setView(res.view);
      if (res.view.phase === 'RESOLVED') {
        showToast('Duel resolved! ⚔');
      }
    } else {
      showToast(res.message);
    }
  };
};