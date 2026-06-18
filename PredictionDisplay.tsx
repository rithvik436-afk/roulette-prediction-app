"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getNumberColor } from "@/lib/roulette-engine";
import { cn } from "@/lib/utils";
import { Zap, Shield, Target } from "lucide-react";

interface PredictionDisplayProps {
  prediction: {
    top3: number[];
    backup6: number[];
    recommendedDozen: number;
    recommendedColumn: number;
  } | null;
}

export function PredictionDisplay({ prediction }: PredictionDisplayProps) {
  if (!prediction) return null;

  return (
    <div className="space-y-4 px-4">
      <Card className="border-primary/20 bg-card gold-gradient/5">
        <CardHeader className="pb-2">
          <CardTitle className="text-primary flex items-center gap-2 text-lg font-headline">
            <Zap className="size-5" /> Strong Predictions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between gap-2">
            {prediction.top3.map((num) => (
              <div
                key={num}
                className={cn(
                  "flex-1 aspect-square rounded-2xl flex items-center justify-center text-2xl font-bold shadow-lg border-2",
                  getNumberColor(num) === "red" ? "bg-accent border-accent/30" : 
                  getNumberColor(num) === "green" ? "bg-emerald-600 border-emerald-600/30" :
                  "bg-black border-white/10"
                )}
              >
                {num}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-card border-white/5">
          <CardHeader className="pb-2 p-4">
            <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
              <Target className="size-4" /> Recommended
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs">Dozen</span>
              <Badge variant="outline" className="text-primary border-primary/30">
                {prediction.recommendedDozen === 0 ? "Zero" : `${prediction.recommendedDozen}${prediction.recommendedDozen === 1 ? 'st' : prediction.recommendedDozen === 2 ? 'nd' : 'rd'}`}
              </Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs">Column</span>
              <Badge variant="outline" className="text-primary border-primary/30">
                {prediction.recommendedColumn === 0 ? "Zero" : `${prediction.recommendedColumn}${prediction.recommendedColumn === 1 ? 'st' : prediction.recommendedColumn === 2 ? 'nd' : 'rd'}`}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-white/5">
          <CardHeader className="pb-2 p-4">
            <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
              <Shield className="size-4" /> Backup 6
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="grid grid-cols-3 gap-1">
              {prediction.backup6.map(num => (
                <div 
                  key={num}
                  className={cn(
                    "h-8 rounded-md flex items-center justify-center text-xs font-bold border",
                    getNumberColor(num) === 'red' ? 'bg-accent/20 border-accent/30 text-accent' :
                    getNumberColor(num) === 'green' ? 'bg-emerald-600/20 border-emerald-600/30 text-emerald-500' :
                    'bg-white/5 border-white/10 text-white'
                  )}
                >
                  {num}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}