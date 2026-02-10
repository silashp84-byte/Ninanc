
import React, { useState, useCallback, useEffect } from 'react';
import { AnalysisResult, TickerStore, SignalStatus } from './types';
import { GeminiService } from './services/geminiService';
import { AnalysisCard } from './components/AnalysisCard';

const geminiService = new GeminiService();

const DEFAULT_TICKERS = ["BTC-USD", "AAPL", "PETR4.SA"];

const App: React.FC = () => {
  const [tickers, setTickers] = useState<TickerStore[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isGlobalLoading, setIsGlobalLoading] = useState(false);

  const performAnalysis = useCallback(async (ticker: string) => {
    // Add to list as loading
    const newTickerStore: TickerStore = {
      ticker: ticker.toUpperCase(),
      data: null,
      loading: true,
      error: null
    };

    setTickers(prev => [newTickerStore, ...prev]);

    try {
      const result = await geminiService.analyzeTicker(ticker);
      setTickers(prev => prev.map(t => 
        t.ticker === ticker.toUpperCase() 
          ? { ...t, data: result, loading: false } 
          : t
      ));
    } catch (err: any) {
      setTickers(prev => prev.map(t => 
        t.ticker === ticker.toUpperCase() 
          ? { ...t, error: err.message || "Failed to analyze", loading: false } 
          : t
      ));
    }
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    const ticker = searchQuery.trim().toUpperCase();
    if (tickers.some(t => t.ticker === ticker)) {
      alert("This ticker is already in your dashboard.");
      return;
    }

    performAnalysis(ticker);
    setSearchQuery('');
  };

  const removeTicker = (tickerName: string) => {
    setTickers(prev => prev.filter(t => t.ticker !== tickerName));
  };

  // Initial load
  useEffect(() => {
    const init = async () => {
      setIsGlobalLoading(true);
      for (const t of DEFAULT_TICKERS) {
        await performAnalysis(t);
      }
      setIsGlobalLoading(false);
    };
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen pb-20">
      {/* Header / Search Bar */}
      <nav className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 py-4 px-6 mb-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">Breakout Insight <span className="text-indigo-500">Pro</span></h1>
              <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">Technical Analysis AI</p>
            </div>
          </div>

          <form onSubmit={handleSearch} className="relative w-full md:w-96 group">
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Enter Ticker (e.g. NVDA, ETH-USD)..."
              className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder:text-slate-500"
            />
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <button 
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors shadow-lg shadow-indigo-500/20"
            >
              Analyze
            </button>
          </form>
        </div>
      </nav>

      {/* Dashboard Area */}
      <main className="max-w-7xl mx-auto px-6">
        <div className="mb-8 flex justify-between items-end">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-500 mb-1">Active Monitoring</h2>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-slate-300 text-sm">{tickers.length} tickers tracking</span>
            </div>
          </div>
          <div className="text-xs text-slate-500 italic max-w-xs text-right">
            Breakout Logic: Price &gt; 20-period High & Volume &gt; 1.5x Avg. Analysis powered by Gemini 3 Pro.
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {tickers.map((tickerStore) => (
            <div key={tickerStore.ticker} className="relative">
              {tickerStore.loading && (
                <div className="bg-slate-800/50 border border-slate-700 border-dashed rounded-xl p-12 flex flex-col items-center justify-center space-y-4">
                  <div className="relative">
                    <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-semibold text-white">Analyzing {tickerStore.ticker}...</p>
                    <p className="text-sm text-slate-500">Fetching technical data via Google Search</p>
                  </div>
                </div>
              )}

              {tickerStore.error && (
                <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-8 flex flex-col items-center text-center">
                  <div className="bg-rose-500/20 p-3 rounded-full mb-4">
                    <svg className="w-8 h-8 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-rose-400">Analysis Failed</h3>
                  <p className="text-sm text-rose-300/70 mb-4">{tickerStore.error}</p>
                  <button 
                    onClick={() => removeTicker(tickerStore.ticker)}
                    className="text-xs font-semibold uppercase tracking-wider text-rose-500 hover:text-rose-400 underline underline-offset-4"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {tickerStore.data && (
                <AnalysisCard 
                  result={tickerStore.data} 
                  onRemove={() => removeTicker(tickerStore.ticker)} 
                />
              )}
            </div>
          ))}

          {!isGlobalLoading && tickers.length === 0 && (
            <div className="py-20 flex flex-col items-center justify-center text-center">
              <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mb-6 border border-slate-700">
                <svg className="w-12 h-12 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">No Tickers Analyzed</h2>
              <p className="text-slate-500 max-w-sm">Start by entering a ticker symbol in the search bar above to see deep technical analysis.</p>
            </div>
          )}
        </div>
      </main>

      <footer className="fixed bottom-0 w-full bg-slate-900/90 border-t border-slate-800 py-3 text-center text-[10px] text-slate-600 uppercase tracking-[0.2em] font-bold">
        Professional Grade Breakout Detection &bull; Powered by Google Gemini AI &bull; Updated {new Date().toLocaleDateString()}
      </footer>
    </div>
  );
};

export default App;
