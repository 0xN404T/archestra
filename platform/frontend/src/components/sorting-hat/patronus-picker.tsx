"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

interface PatronusPickerProps {
  userId: string;
  onPatronusCast?: (form: string, corporeal: boolean) => void;
}

const PATRONUS_FORMS = [
  "otter",
  "stag",
  "doe",
  "phoenix",
  "wolf",
  "hare",
  "cat",
  "dolphin",
  "eagle",
  "serpent",
  "fox",
  "badger",
  "swan",
  "lynx",
  "hawk",
  "rabbit",
  "weasel",
  "horse",
  "dog",
  "boar",
];

function hashUserId(userId: string): number {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    const char = userId.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return Math.abs(hash);
}

function getPatronusForm(userId: string): {
  form: string;
  corporeal: boolean;
} {
  const hash = hashUserId(userId);
  const formIndex = hash % PATRONUS_FORMS.length;
  const form = PATRONUS_FORMS[formIndex];
  const corporeal = hash % 7 !== 0;
  return { form, corporeal };
}

/**
 * User settings component with canvas animation of Patronus form.
 */
export function PatronusPicker({ userId, onPatronusCast }: PatronusPickerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const [patronus, setPatronus] = useState<{
    form: string;
    corporeal: boolean;
  } | null>(null);

  const castPatronus = useCallback(() => {
    const result = getPatronusForm(userId);
    setPatronus(result);
    onPatronusCast?.(result.form, result.corporeal);
  }, [userId, onPatronusCast]);

  // Canvas animation for Patronus glow effect
  useEffect(() => {
    if (!patronus || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    let frame = 0;

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;
      const time = frame * 0.05;

      if (patronus.corporeal) {
        // Bright, corporeal Patronus glow
        const gradient = ctx.createRadialGradient(
          centerX + Math.sin(time) * 10,
          centerY + Math.cos(time * 0.7) * 10,
          5,
          centerX,
          centerY,
          80,
        );
        gradient.addColorStop(0, "rgba(200, 220, 255, 0.9)");
        gradient.addColorStop(0.5, "rgba(150, 180, 255, 0.4)");
        gradient.addColorStop(1, "rgba(100, 140, 255, 0)");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, 80, 0, Math.PI * 2);
        ctx.fill();

        // Inner glow
        const innerGradient = ctx.createRadialGradient(
          centerX,
          centerY,
          0,
          centerX,
          centerY,
          40,
        );
        innerGradient.addColorStop(0, "rgba(255, 255, 255, 0.8)");
        innerGradient.addColorStop(1, "rgba(200, 220, 255, 0)");
        ctx.fillStyle = innerGradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, 40, 0, Math.PI * 2);
        ctx.fill();

        // Form label
        ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
        ctx.font = "bold 16px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(patronus.form.toUpperCase(), centerX, centerY + 5);
      } else {
        // Weak, non-corporeal flicker
        const alpha = 0.2 + Math.sin(time * 3) * 0.15;
        const gradient = ctx.createRadialGradient(
          centerX,
          centerY,
          0,
          centerX,
          centerY,
          30,
        );
        gradient.addColorStop(0, `rgba(180, 180, 200, ${alpha})`);
        gradient.addColorStop(1, "rgba(100, 100, 120, 0)");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(
          centerX + Math.sin(time * 2) * 5,
          centerY + Math.cos(time * 2) * 5,
          30,
          0,
          Math.PI * 2,
        );
        ctx.fill();

        ctx.fillStyle = `rgba(200, 200, 220, ${alpha + 0.2})`;
        ctx.font = "12px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("weak...", centerX, centerY + 4);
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
  }, [patronus]);

  return (
    <div className="flex flex-col items-center gap-4">
      <h3 className="text-lg font-medium">Your Patronus</h3>

      <canvas
        ref={canvasRef}
        width={200}
        height={200}
        className="rounded-lg border border-border/50 bg-slate-900"
      />

      {patronus && (
        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            Your Patronus takes the form of a{" "}
            <span className="font-semibold text-foreground">
              {patronus.form}
            </span>
          </p>
          <p className="text-xs text-muted-foreground">
            {patronus.corporeal
              ? "✨ Fully corporeal — strong and bright!"
              : "💫 Non-corporeal — flickering weakly..."}
          </p>
        </div>
      )}

      <Button onClick={castPatronus} variant="outline" size="sm">
        🪄 Cast Expecto Patronum
      </Button>
    </div>
  );
}
