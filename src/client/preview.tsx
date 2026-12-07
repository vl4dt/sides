// Throwaway visual harness for the scene components — deleted after use.
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { AftermathScene } from './components/scene/AftermathScene';
import { ArenaScene } from './components/scene/ArenaScene';
import './index.css';

const Card = ({ label, width, children }: { label: string; width: number; children: ReactNode }) => (
  <div style={{ width, margin: '12px auto', background: '#0E0A20', padding: 8, borderRadius: 12 }}>
    <div style={{ color: '#EDE8DA', font: 'bold 12px monospace', marginBottom: 6 }}>{label}</div>
    {children}
  </div>
);

const App = () => (
  <div style={{ background: '#0E0A20', minHeight: '100vh', padding: 12 }}>
    <Card label="A won / ENEMY vs bot / I'm A / 640" width={640}>
      <AftermathScene winnerCamp="A" personal="ENEMY" myCamp="A" enemyIsBot height={150} />
    </Card>
    <Card label="A won / ENEMY vs bot / I'm A / 380" width={380}>
      <AftermathScene winnerCamp="A" personal="ENEMY" myCamp="A" enemyIsBot height={150} />
    </Card>
    <Card label="B won / YOU / I'm B / 640" width={640}>
      <AftermathScene winnerCamp="B" personal="YOU" myCamp="B" height={150} />
    </Card>
    <Card label="Tie / DRAW / I'm A / 380" width={380}>
      <AftermathScene winnerCamp={null} personal="DRAW" myCamp="A" height={150} />
    </Card>
    <Card label="B won / no personal / 640 tall" width={640}>
      <AftermathScene winnerCamp="B" personal={null} height={260} />
    </Card>
    <Card label="Arena / myCamp A / your turn / 640" width={640}>
      <ArenaScene myCamp="A" enemyIsBot={false} yourTurn height={170} />
    </Card>
    <Card label="Arena / expanded / 380" width={380}>
      <ArenaScene myCamp="B" enemyIsBot yourTurn={false} height={300} rightPose="strike" />
    </Card>
  </div>
);

createRoot(document.getElementById('root')!).render(<App />);