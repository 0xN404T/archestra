"use client";

import { Moon, Sun } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * Dark mode variant toggleable from settings.
 * Applies a "Forbidden Forest" theme — an extra-dark mode with green/teal accents
 * evoking the eerie atmosphere of the Forbidden Forest.
 */

const FORBIDDEN_FOREST_CSS = `
  .forbidden-forest-theme {
    --background: 140 20% 4%;
    --foreground: 140 10% 90%;
    --card: 140 15% 6%;
    --card-foreground: 140 10% 90%;
    --popover: 140 15% 6%;
    --popover-foreground: 140 10% 90%;
    --primary: 160 60% 35%;
    --primary-foreground: 140 10% 95%;
    --secondary: 160 30% 12%;
    --secondary-foreground: 140 10% 85%;
    --muted: 140 15% 10%;
    --muted-foreground: 140 10% 55%;
    --accent: 160 40% 15%;
    --accent-foreground: 140 10% 90%;
    --destructive: 0 50% 30%;
    --destructive-foreground: 0 10% 90%;
    --border: 140 20% 12%;
    --input: 140 20% 12%;
    --ring: 160 60% 35%;
  }
`;

interface ForbiddenForestThemeProps {
  onToggle?: (enabled: boolean) => void;
}

export function ForbiddenForestTheme({ onToggle }: ForbiddenForestThemeProps) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const styleId = "forbidden-forest-style";
    let styleElement = document.getElementById(styleId);

    if (enabled) {
      if (!styleElement) {
        styleElement = document.createElement("style");
        styleElement.id = styleId;
        styleElement.textContent = FORBIDDEN_FOREST_CSS;
        document.head.appendChild(styleElement);
      }
      document.documentElement.classList.add("forbidden-forest-theme");
    } else {
      document.documentElement.classList.remove("forbidden-forest-theme");
      if (styleElement) {
        styleElement.remove();
      }
    }

    return () => {
      document.documentElement.classList.remove("forbidden-forest-theme");
      const existing = document.getElementById(styleId);
      if (existing) existing.remove();
    };
  }, [enabled]);

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      onToggle?.(next);
      return next;
    });
  }, [onToggle]);

  return (
    <div className="flex items-center justify-between rounded-lg border border-border p-4">
      <div className="flex items-center gap-3">
        {enabled ? (
          <Moon className="h-5 w-5 text-green-400" />
        ) : (
          <Sun className="h-5 w-5 text-muted-foreground" />
        )}
        <div>
          <p className="text-sm font-medium">Forbidden Forest Theme</p>
          <p className="text-xs text-muted-foreground">
            Extra-dark mode with eerie green accents
          </p>
        </div>
      </div>

      <Button
        variant={enabled ? "default" : "outline"}
        size="sm"
        onClick={toggle}
        className={enabled ? "bg-green-800 hover:bg-green-700" : ""}
      >
        {enabled ? "🌳 Active" : "🌲 Enable"}
      </Button>
    </div>
  );
}
