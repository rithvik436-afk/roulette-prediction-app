"use client";

import { useState, useEffect, useMemo } from "react";
import { SpinKeypad } from "@/components/roulette/SpinKeypad";
import { PredictionDisplay } from "@/components/roulette/PredictionDisplay";
import { getPrediction, getStats, getNumberColor } from "@/lib/roulette-engine";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { History, BarChart3, Calculator, Trash2, Download, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { aiTrendAnalysis } from "@/ai/flows/ai-trend-analysis-flow";

export default function RouletteKingPro() {
  const [history, setHistory] = useState<number[]>([]);
  const [activeTab, setActiveTab] = useState("predict");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);

  // Persistence
  useEffect(() => {
    const saved = localStorage.getItem("roulette_history");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history");
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("roulette_history", JSON.stringify(history));
  }, [history]);

  const handleAddSpin = (num: number) => {
    setHistory((prev) => [...prev, num]);
  };

  const handleClearHistory = () => {
    if (confirm("Clear all session data?")) {
      setHistory([]);
      setAiInsight(null);
    }
  };

  const prediction = useMemo(() => getPrediction(history), [history]);
  const stats = useMemo(() => getStats(history), [history]);

  const handleExportCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8," + 
      "Index,Spin\n" + 
      history.map((num, i) => `${i + 1},${num}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `roulette_history_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
  };

  const runAiAnalysis = async () => {
    if (history.length < 5) return;
    setIsAnalyzing(true);
    try {
      const result = await aiTrendAnalysis({ spinHistory: history.slice(-20) });
      setAiInsight(result.summary);
    } catch (error) {
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-background text-foreground flex flex-col relative overflow-hidden">
      {/* Header */}
      <header className="px-6 pt-8 pb-4 flex justify-between items-center border-b border-white/5">
        <div>
          <h1 className="text-2xl font-headline font-bold text-primary tracking-tight">
            Roulette King <span className="text-white">Pro</span>
          </h1>
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium">Deterministic Engine v2.4</p>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" onClick={handleExportCSV} disabled={history.length === 0}>
            <Download className="size-5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={handleClearHistory} className="text-accent">
            <Trash2 className="size-5" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden flex flex-col">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
          <div className="px-6 py-4">
            <TabsList className="w-full bg-secondary/30 grid grid-cols-3">
              <TabsTrigger value="predict" className="data-[state=active]:bg-primary data-[state=active]:text-black">
                <Calculator className="size-4 mr-2" /> Predictions
              </TabsTrigger>
              <TabsTrigger value="stats" className="data-[state=active]:bg-primary data-[state=active]:text-black">
                <BarChart3 className="size-4 mr-2" /> Analytics
              </TabsTrigger>
              <TabsTrigger value="history" className="data-[state=active]:bg-primary data-[state=active]:text-black">
                <History className="size-4 mr-2" /> Logs
              </TabsTrigger>
            </TabsList>
          </div>

          <ScrollArea className="flex-1">
            <TabsContent value="predict" className="m-0 space-y-6 pb-20">
              {/* Prediction Section */}
              <PredictionDisplay prediction={prediction} />

              {/* AI Insights Card */}
              <div className="px-4">
                <div className={cn(
                  "p-4 rounded-xl border border-primary/20 bg-primary/5 transition-all duration-500",
                  !aiInsight && "opacity-50"
                )}>
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-sm font-bold flex items-center gap-2">
                      <Info className="size-4 text-primary" /> AI Session Strategy
                    </h3>
                    {history.length >= 5 && (
                      <Button 
                        size="sm" 
                        variant="link" 
                        className="p-0 h-auto text-xs text-primary underline"
                        onClick={runAiAnalysis}
                        disabled={isAnalyzing}
                      >
                        {isAnalyzing ? "Analyzing..." : "Refresh Insights"}
                      </Button>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {aiInsight || (history.length < 5 ? "Enter at least 5 spins to generate AI trends." : "Tap refresh for non-linear pattern synthesis.")}
                  </p>
                </div>
              </div>

              {/* Keypad Section */}
              <div className="px-4 pb-8">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Manual Spin Entry</h3>
                  <div className="flex gap-1">
                    {history.slice(-5).map((num, i) => (
                      <div 
                        key={i} 
                        className={cn(
                          "size-6 rounded-full flex items-center justify-center text-[10px] font-bold border border-white/10",
                          getNumberColor(num) === 'red' ? 'bg-accent' : getNumberColor(num) === 'green' ? 'bg-emerald-600' : 'bg-black'
                        )}
                      >
                        {num}
                      </div>
                    ))}
                  </div>
                </div>
                <SpinKeypad onAdd={handleAddSpin} />
              </div>
            </TabsContent>

            <TabsContent value="stats" className="m-0 px-4 pb-20 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-card rounded-xl border border-white/5">
                  <span className="text-[10px] text-muted-foreground uppercase">Total Spins</span>
                  <div className="text-2xl font-bold font-headline">{stats.totalSpins}</div>
                </div>
                <div className="p-4 bg-card rounded-xl border border-white/5">
                  <span className="text-[10px] text-muted-foreground uppercase">Hot Streak</span>
                  <div className="flex gap-1 mt-1">
                    {stats.hot.map(n => (
                      <div key={n} className={cn("size-6 rounded-md flex items-center justify-center text-[10px] font-bold", getNumberColor(n) === 'red' ? 'bg-accent' : getNumberColor(n) === 'green' ? 'bg-emerald-600' : 'bg-black')}>
                        {n}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-4 bg-card rounded-xl border border-white/5">
                <h3 className="text-xs font-bold mb-4 uppercase tracking-wider">Dozen Saturation</h3>
                <div className="space-y-3">
                  {stats.dozenFreq.map((count, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex justify-between text-[10px] uppercase">
                        <span>{i + 1}{i === 0 ? 'st' : i === 1 ? 'nd' : 'rd'} Dozen</span>
                        <span className="text-primary font-bold">{Math.round((count / (stats.totalSpins || 1)) * 100)}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary transition-all duration-500" 
                          style={{ width: `${(count / (stats.totalSpins || 1)) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-card rounded-xl border border-white/5">
                <h3 className="text-xs font-bold mb-4 uppercase tracking-wider">Column Saturation</h3>
                <div className="space-y-3">
                  {stats.columnFreq.map((count, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex justify-between text-[10px] uppercase">
                        <span>Column {i + 1}</span>
                        <span className="text-primary font-bold">{Math.round((count / (stats.totalSpins || 1)) * 100)}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary transition-all duration-500" 
                          style={{ width: `${(count / (stats.totalSpins || 1)) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="history" className="m-0 px-4 pb-20">
              <div className="space-y-2">
                {[...history].reverse().map((num, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-card rounded-lg border border-white/5">
                    <span className="text-xs text-muted-foreground"># {history.length - i}</span>
                    <div className={cn(
                      "size-8 rounded-full flex items-center justify-center font-bold",
                      getNumberColor(num) === 'red' ? 'bg-accent' : getNumberColor(num) === 'green' ? 'bg-emerald-600' : 'bg-black'
                    )}>
                      {num}
                    </div>
                    <span className="text-[10px] text-muted-foreground uppercase">{getNumberColor(num)}</span>
                  </div>
                ))}
                {history.length === 0 && (
                  <div className="text-center py-20 text-muted-foreground">
                    <History className="size-12 mx-auto mb-4 opacity-10" />
                    <p>No spins recorded yet.</p>
                  </div>
                )}
              </div>
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </main>

      {/* Bottom Navigation for Mobile Shell Look */}
      <nav className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-lg border-t border-white/5 h-16 flex items-center justify-around px-6 max-w-md mx-auto z-50">
        <button 
          onClick={() => setActiveTab("predict")}
          className={cn("flex flex-col items-center gap-1", activeTab === "predict" ? "text-primary" : "text-muted-foreground")}
        >
          <Calculator className="size-6" />
          <span className="text-[10px] uppercase font-bold">Entry</span>
        </button>
        <button 
          onClick={() => setActiveTab("stats")}
          className={cn("flex flex-col items-center gap-1", activeTab === "stats" ? "text-primary" : "text-muted-foreground")}
        >
          <BarChart3 className="size-6" />
          <span className="text-[10px] uppercase font-bold">Analytics</span>
        </button>
        <button 
          onClick={() => setActiveTab("history")}
          className={cn("flex flex-col items-center gap-1", activeTab === "history" ? "text-primary" : "text-muted-foreground")}
        >
          <History className="size-6" />
          <span className="text-[10px] uppercase font-bold">History</span>
        </button>
      </nav>
    </div>
  );
}