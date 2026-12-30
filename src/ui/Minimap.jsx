import React, { useEffect, useRef } from 'react';
import { telemetry } from '../store/telemetry';

export function Minimap() {
  const canvasRef = useRef();

  useEffect(() => {
    let animId;
    const render = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        // Background
        ctx.fillStyle = 'rgba(9, 9, 11, 0.82)';
        ctx.fillRect(0, 0, w, h);

        // Road strip
        const roadW = 64;
        const roadX = (w - roadW) / 2;
        ctx.fillStyle = '#27272a';
        ctx.fillRect(roadX, 0, roadW, h);

        // Lane dividers
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 1;
        [roadX + roadW * 0.25, roadX + roadW * 0.5, roadX + roadW * 0.75].forEach((lx) => {
          ctx.beginPath();
          ctx.moveTo(lx, 0);
          ctx.lineTo(lx, h);
          ctx.stroke();
        });
        ctx.setLineDash([]);

        const playerX = telemetry.position.x;
        const playerZ = telemetry.position.z;
        const scaleZ = 0.65;
        const scaleX = roadW / 18;
        const playerScreenY = h * 0.76;

        // Traffic dots
        for (const car of telemetry.trafficPositions) {
          const dz = car.z - playerZ; // negative = ahead
          const sy = playerScreenY + dz * scaleZ;
          if (sy < -10 || sy > h + 10) continue;
          const sx = w / 2 + car.x * scaleX;
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(sx - 3, sy - 5, 6, 10);
        }

        // Player arrow
        const px = w / 2 + playerX * scaleX;
        ctx.save();
        ctx.translate(px, playerScreenY);
        ctx.rotate(-telemetry.rotationY);
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.lineTo(6, 7);
        ctx.lineTo(0, 4);
        ctx.lineTo(-6, 7);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div className="rounded-xl overflow-hidden border border-white/15 shadow-2xl backdrop-blur-md">
      <canvas ref={canvasRef} width={132} height={156} className="block" />
    </div>
  );
}
