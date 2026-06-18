"use client";

import { cn } from "@/lib/utils";
import { getNumberColor } from "@/lib/roulette-engine";

interface SpinKeypadProps {
  onAdd: (num: number) => void;
}

export function SpinKeypad({ onAdd }: SpinKeypadProps) {
  const numbers = [
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36
  ];

  return (
    <div className="grid grid-cols-3 gap-2 p-4 bg-card rounded-2xl shadow-xl border border-white/5">
      <button
        onClick={() => onAdd(0)}
        className="col-span-3 h-14 rounded-xl font-bold text-xl bg-emerald-600 text-white transition-all active:scale-95 border border-white/10"
      >
        0
      </button>
      {numbers.map((num) => {
        const color = getNumberColor(num);
        return (
          <button
            key={num}
            onClick={() => onAdd(num)}
            className={cn(
              "h-14 rounded-xl font-bold text-xl transition-all active:scale-95 border border-white/10",
              color === "red" ? "bg-accent text-white" : "bg-[#1a1a17] text-white"
            )}
          >
            {num}
          </button>
        );
      })}
    </div>
  );
}