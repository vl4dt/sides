// The cross-camp challenge duel (v2.1): a compact sticker board for bonus
// duels between survivors of opposing camps. Same cards, same HUD language
// as the daily duel — purple challenge accent, chunky outlines.

import type { ChallengeView } from '../../shared/game';
import { CAMP_HEX, PALETTE, TYPE_COLORS } from '../lib/view';
import { CardView } from './CardView';
import { HudPanel } from './BattleBoard';
import { KenneyIcon } from './KenneyIcon';
import { useDuelSfx } from '../lib/sound';
import swordUrl from '../assets/kenney/icons/sword.png';
import skullUrl from '../assets/kenney/icons/skull.png';
import characterUrl from '../assets/kenney/icons/character.png';
import handUrl from '../assets/kenney/icons/hand.png';
import awardUrl from '../assets/kenney/icons/award.png';
import starUrl from '../assets/kenney/ui/star.png';

const CHALLENGE_PURPLE = TYPE_COLORS.TRICK.base;

type ChallengeBoardProps = {
  view: ChallengeView;
  onPlay: (cardIndex: number) => void;
};

export const ChallengeBoard = ({ view, onPlay }: ChallengeBoardProps) => {
  useDuelSfx(view);
  const myTint = view.myCamp === null ? PALETTE.gold : CAMP_HEX[view.myCamp];
  const enemyTint =
    view.myCamp === null
      ? PALETTE.muted
      : CAMP_HEX[view.myCamp === 'A' ? 'B' : 'A'];
  const yourTurn = view.turn === 'YOU';
  const resolved = view.phase === 'RESOLVED';

  return (
    <div
      className="rounded-2xl p-2.5 flex flex-col gap-2"
      style={{
        background: PALETTE.panelDeep,
        border: `3px solid ${view.winner === 'YOU' ? PALETTE.gold : CHALLENGE_PURPLE}`,
        boxShadow: `4px 4px 0 ${PALETTE.outline}`,
      }}
    >
      <div className="flex items-center justify-between">
        <span
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-0.5 text-[11px] font-black tracking-widest"
          style={{
            background: CHALLENGE_PURPLE,
            color: '#FFFFFF',
            border: `2px solid ${PALETTE.outline}`,
          }}
        >
          <KenneyIcon src={swordUrl} size={12} color="#FFFFFF" />
          CROSS-CAMP CHALLENGE
        </span>
        <span className="text-[11px] font-bold" style={{ color: PALETTE.muted }}>
          you fought as {view.role === 'CHALLENGER' ? 'the challenger' : 'the target'}
        </span>
      </div>

      <div className="flex items-stretch gap-2">
        <HudPanel
          chip={
            <>
              <KenneyIcon src={starUrl} size={11} color={PALETTE.onBright} />
              YOU
            </>
          }
          chipBg={myTint}
          chipColor={PALETTE.onBright}
          name="You"
          tint={myTint}
          hp={view.myHp}
          block={view.myBlock}
          highlight
        />
        <span
          className="self-center text-lg font-black"
          style={{ color: CHALLENGE_PURPLE, textShadow: `2px 2px 0 ${PALETTE.outline}` }}
        >
          VS
        </span>
        <HudPanel
          chip={
            <>
              <KenneyIcon src={characterUrl} size={11} color={enemyTint} />
              HUMAN
            </>
          }
          chipBg={PALETTE.panel}
          chipColor={enemyTint}
          name={view.opponentName}
          tint={enemyTint}
          hp={view.enemyHp}
          block={view.enemyBlock}
          highlight={false}
        />
      </div>

      {!resolved && (
        <div
          className="flex items-center justify-center gap-2 rounded-xl py-2.5"
          style={
            yourTurn
              ? {
                  background: PALETTE.gold,
                  border: `3px solid ${PALETTE.outline}`,
                  boxShadow: `3px 3px 0 ${PALETTE.outline}`,
                }
              : {
                  background: PALETTE.panel,
                  border: `3px solid ${PALETTE.outline}`,
                }
          }
        >
          {yourTurn ? (
            <span
              className="juice-bounce inline-flex items-center gap-2 text-base font-black tracking-widest"
              style={{ color: PALETTE.onBright }}
            >
              <KenneyIcon src={swordUrl} size={15} color={PALETTE.onBright} />
              YOUR CHALLENGE TURN
              <KenneyIcon src={swordUrl} size={15} color={PALETTE.onBright} />
            </span>
          ) : (
            <span className="text-sm font-bold" style={{ color: PALETTE.muted }}>
              <span className="animate-pulse">{view.opponentName}</span> is thinking…
            </span>
          )}
        </div>
      )}

      {resolved && (
        <div
          className="pop-in rounded-2xl px-3 py-3 text-center"
          style={{
            background: view.winner === 'YOU' ? PALETTE.gold : PALETTE.panel,
            border: `3px solid ${view.winner === 'YOU' ? PALETTE.outline : CHALLENGE_PURPLE}`,
            boxShadow: `3px 3px 0 ${PALETTE.outline}`,
          }}
        >
          <p
            className="flex items-center justify-center gap-2 font-black tracking-widest text-base"
            style={{
              color: view.winner === 'YOU' ? PALETTE.onBright : PALETTE.paper,
            }}
          >
            {view.winner === 'YOU' ? (
              <>
                <KenneyIcon src={awardUrl} size={15} color={PALETTE.onBright} />
                CHALLENGE WON — your camp marches!
              </>
            ) : view.winner === 'ENEMY' ? (
              <>
                <KenneyIcon src={skullUrl} size={15} color={PALETTE.paper} />
                CHALLENGE LOST
              </>
            ) : (
              <>
                <KenneyIcon src={handUrl} size={15} color={PALETTE.paper} />
                THE CHALLENGE ENDS IN A DRAW
              </>
            )}
          </p>
        </div>
      )}

      {view.hand.length > 0 && (
        <div className="flex justify-center gap-2 flex-wrap">
          {view.hand.map((card, i) => (
            <CardView
              key={`${card.poolId}-${String(i)}`}
              card={card}
              camp={view.myCamp}
              index={i}
              disabled={!yourTurn}
              onPlay={onPlay}
            />
          ))}
        </div>
      )}
    </div>
  );
};