import React from 'react';
import { Physics } from '@react-three/rapier';

export function PhysicsWorld({ children, paused = false }) {
  return (
    <Physics gravity={[0, -24, 0]} paused={paused} timeStep="vary">
      {children}
    </Physics>
  );
}
