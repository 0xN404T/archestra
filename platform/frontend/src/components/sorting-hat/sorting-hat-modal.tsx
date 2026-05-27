"use client";

import { useEffect, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface SortingHatModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  toolName: string;
  monologue: string;
  house: string;
}

const houseColors: Record<string, string> = {
  gryffindor: "text-red-600 dark:text-red-400",
  slytherin: "text-green-600 dark:text-green-400",
  ravenclaw: "text-blue-600 dark:text-blue-400",
  hufflepuff: "text-yellow-600 dark:text-yellow-400",
};

const houseEmojis: Record<string, string> = {
  gryffindor: "🦁",
  slytherin: "🐍",
  ravenclaw: "🦅",
  hufflepuff: "🦡",
};

/**
 * Modal that appears on first tool invocation showing the Sorting Hat's
 * monologue streaming token-by-token.
 */
export function SortingHatModal({
  open,
  onOpenChange,
  toolName,
  monologue,
  house,
}: SortingHatModalProps) {
  const [displayedText, setDisplayedText] = useState("");
  const [isComplete, setIsComplete] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!open) {
      setDisplayedText("");
      setIsComplete(false);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      return;
    }

    let index = 0;
    const words = monologue.split(" ");

    intervalRef.current = setInterval(() => {
      if (index < words.length) {
        setDisplayedText((prev) =>
          prev ? `${prev} ${words[index]}` : words[index],
        );
        index++;
      } else {
        setIsComplete(true);
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      }
    }, 120);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [open, monologue]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            🎩 The Sorting Hat Has Spoken!
          </DialogTitle>
          <DialogDescription>
            Tool <span className="font-mono font-medium">"{toolName}"</span>{" "}
            has been sorted.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="rounded-lg bg-muted/50 p-4 font-serif text-sm italic leading-relaxed">
            {displayedText}
            {!isComplete && (
              <span className="ml-1 inline-block animate-pulse">|</span>
            )}
          </div>

          {isComplete && (
            <div className="flex items-center justify-center gap-2 text-lg font-bold">
              <span>{houseEmojis[house] ?? "🏠"}</span>
              <span className={houseColors[house] ?? "text-foreground"}>
                {house.charAt(0).toUpperCase() + house.slice(1)}!
              </span>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
