"use client";

import { useEffect, useRef } from "react";

interface SnitchLoaderProps {
  /** Whether the loader is visible */
  loading: boolean;
  /** Optional size override in pixels */
  size?: number;
}

/**
 * Golden Snitch animation replacing the default spinner for
 * Gryffindor-sorted tools.
 */
export function SnitchLoader({ loading, size = 48 }: SnitchLoaderProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    if (!loading || !canvasRef.current) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) * 0.35;
    let frame = 0;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const time = frame * 0.06;

      // Snitch body (golden sphere)
      const snitchX = centerX + Math.sin(time) * radius;
      const snitchY = centerY + Math.cos(time * 1.5) * (radius * 0.6);

      // Glow
      const glowGradient = ctx.createRadialGradient(
        snitchX,
        snitchY,
        0,
        snitchX,
        snitchY,
        18,
      );
      glowGradient.addColorStop(0, "rgba(255, 215, 0, 0.6)");
      glowGradient.addColorStop(1, "rgba(255, 215, 0, 0)");
      ctx.fillStyle = glowGradient;
      ctx.beginPath();
      ctx.arc(snitchX, snitchY, 18, 0, Math.PI * 2);
      ctx.fill();

      // Body
      const bodyGradient = ctx.createRadialGradient(
        snitchX - 2,
        snitchY - 2,
        0,
        snitchX,
        snitchY,
        8,
      );
      bodyGradient.addColorStop(0, "#FFD700");
      bodyGradient.addColorStop(0.7, "#DAA520");
      bodyGradient.addColorStop(1, "#B8860B");
      ctx.fillStyle = bodyGradient;
      ctx.beginPath();
      ctx.arc(snitchX, snitchY, 8, 0, Math.PI * 2);
      ctx.fill();

      // Wings
      const wingFlap = Math.sin(time * 8) * 0.4;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
      ctx.lineWidth = 1.5;

      // Left wing
      ctx.beginPath();
      ctx.moveTo(snitchX - 6, snitchY);
      ctx.quadraticCurveTo(
        snitchX - 16,
        snitchY - 10 + wingFlap * 15,
        snitchX - 20,
        snitchY - 5 + wingFlap * 10,
      );
      ctx.stroke();

      // Right wing
      ctx.beginPath();
      ctx.moveTo(snitchX + 6, snitchY);
      ctx.quadraticCurveTo(
        snitchX + 16,
        snitchY - 10 + wingFlap * 15,
        snitchX + 20,
        snitchY - 5 + wingFlap * 10,
      );
      ctx.stroke();

      // Trail particles
      for (let i = 0; i < 3; i++) {
        const trailAge = i * 0.15;
        const trailX = snitchX - Math.sin(time - trailAge) * radius * 0.3;
        const trailY =
          snitchY - Math.cos((time - trailAge) * 1.5) * radius * 0.2;
        const alpha = 0.3 - i * 0.1;
        ctx.fillStyle = `rgba(255, 215, 0, ${alpha})`;
        ctx.beginPath();
        ctx.arc(trailX, trailY, 3 - i, 0, Math.PI * 2);
        ctx.fill();
      }

      frame++;
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [loading]);

  if (!loading) return null;

  return (
    <div className="flex flex-col items-center gap-2">
      <canvas
        ref={canvasRef}
        width={size * 2}
        height={size}
        style={{ width: size * 2, height: size }}
        className="pointer-events-none"
      />
      <span className="text-xs text-muted-foreground animate-pulse">
        ✨ The Snitch is flying...
      </span>
    </div>
  );
}
