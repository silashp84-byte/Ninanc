
import React, { useEffect, useRef } from 'react';
import { AnalysisResult, SignalStatus } from '../types';
import Plotly from 'plotly.js-dist-min';

interface AnalysisCardProps {
  result: AnalysisResult;
  onRemove: () => void;
}

const StatusBadge: React.FC<{ status: SignalStatus }> = ({ status }) => {
  const styles = {
    [SignalStatus.BREAKOUT]: "bg-emerald-500/20 text-emerald-400 border-emerald-500/50",
    [SignalStatus.WEAK_BREAKOUT]: "bg-amber-500/20 text-amber-400 border-amber-500/50",
    [SignalStatus.NO_SIGNAL]: "bg-slate-500/20 text-slate-400 border-slate-500/50",
    [SignalStatus.ERROR]: "bg-rose-500/20 text-rose-400 border-rose-500/50",
  };

  const labels = {
    [SignalStatus.BREAKOUT]: "🚀 Breakout Confirmed",
    [SignalStatus.WEAK_BREAKOUT]: "⚠️ Weak Breakout",
    [SignalStatus.NO_SIGNAL]: "😴 No Signal",
    [SignalStatus.ERROR]: "❌ Analysis Error",
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${styles[status]}`}>
      {labels[status]}
    </span>
  );
};

export const AnalysisCard: React.FC<AnalysisCardProps> = ({ result, onRemove }) => {
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chartRef.current || !result.historicalData.length) return;

    const data = result.historicalData;
    const times = data.map(d => d.time);

    // Trace 1: Candlesticks
    const candleTrace: any = {
      x: times,
      open: data.map(d => d.open),
      high: data.map(d => d.high),
      low: data.map(d => d.low),
      close: data.map(d => d.close),
      type: 'candlestick',
      name: 'Price Action',
      increasing: { line: { color: '#10b981' } }, // emerald-500
      decreasing: { line: { color: '#ef4444' } }, // red-500
    };

    // Trace 2: Volume Bars (Secondary Axis)
    const volumeTrace: any = {
      x: times,
      y: data.map(d => d.volume),
      type: 'bar',
      name: 'Volume',
      yaxis: 'y2',
      marker: {
        color: data.map((d, i) => {
          if (i === 0) return 'rgba(148, 163, 184, 0.2)';
          return d.close >= data[i - 1].close ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)';
        })
      },
      hoverinfo: 'y',
    };

    const layout: any = {
      autosize: true,
      height: 400,
      margin: { l: 50, r: 50, t: 30, b: 30 },
      paper_bgcolor: 'rgba(0,0,0,0)',
      plot_bgcolor: 'rgba(0,0,0,0)',
      showlegend: false,
      xaxis: {
        rangeslider: { visible: false },
        gridcolor: '#1e293b',
        tickfont: { color: '#64748b', size: 10 },
      },
      yaxis: {
        gridcolor: '#1e293b',
        tickfont: { color: '#64748b', size: 10 },
        tickprefix: '$',
        autorange: true,
        side: 'left',
      },
      yaxis2: {
        overlaying: 'y',
        side: 'right',
        showgrid: false,
        showticklabels: false,
        autorange: true,
      },
      hovermode: 'x unified',
      hoverlabel: {
        bgcolor: '#1e293b',
        bordercolor: '#334155',
        font: { color: '#f8fafc', size: 12 },
      },
      shapes: [
        {
          type: 'line',
          xref: 'paper',
          x0: 0,
          y0: result.resistance,
          x1: 1,
          y1: result.resistance,
          line: {
            color: '#f97316', // orange-500
            width: 2,
            dash: 'dashdot'
          },
        }
      ],
      annotations: [
        {
          xref: 'paper',
          yref: 'y',
          x: 1,
          y: result.resistance,
          text: 'Resistance Zone',
          showarrow: false,
          font: { color: '#f97316', size: 10 },
          bgcolor: 'rgba(15, 23, 42, 0.8)',
          bordercolor: '#f97316',
          borderwidth: 1,
          borderpad: 2,
          xanchor: 'right',
          yanchor: 'bottom'
        }
      ]
    };

    const config = {
      responsive: true,
      displayModeBar: false,
    };

    Plotly.newPlot(chartRef.current, [volumeTrace, candleTrace], layout, config);

    return () => {
      if (chartRef.current) {
        Plotly.purge(chartRef.current);
      }
    };
  }, [result]);

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden shadow-xl transition-all hover:border-slate-600">
      <div className="p-6 border-b border-slate-700 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            {result.ticker}
            <span className="text-xs font-normal text-slate-400 bg-slate-900 px-2 py-1 rounded">1H TIMEFRAME</span>
          </h3>
          <p className="text-xs text-slate-500">Synced: {result.lastUpdated || new Date().toLocaleTimeString()}</p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
          <StatusBadge status={result.status} />
          <button 
            onClick={onRemove}
            className="text-slate-500 hover:text-rose-400 transition-colors p-1"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Left Column: Data Grid */}
        <div className="xl:col-span-4 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700/50">
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest block mb-1">Last Close</span>
              <p className="text-2xl font-bold text-white mono">${result.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700/50">
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest block mb-1">Resistance</span>
              <p className="text-2xl font-bold text-orange-400 mono">${result.resistance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700/50">
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest block mb-1">Volume (1H)</span>
              <p className="text-lg font-bold text-slate-200 mono">{Math.round(result.volume).toLocaleString()}</p>
            </div>
            <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700/50">
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest block mb-1">Avg Vol (20H)</span>
              <p className="text-lg font-bold text-slate-400 mono">{Math.round(result.avgVolume).toLocaleString()}</p>
            </div>
          </div>

          <div className="bg-indigo-500/5 p-4 rounded-lg border border-indigo-500/20">
            <h4 className="text-[10px] font-bold text-indigo-400 mb-2 uppercase tracking-widest flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              AI Trade Analysis
            </h4>
            <p className="text-sm text-slate-300 leading-relaxed italic">
              "{result.explanation}"
            </p>
          </div>

          {result.sources.length > 0 && (
            <div className="space-y-2">
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Grounding Data</span>
              <div className="flex flex-wrap gap-2">
                {result.sources.map((source, i) => (
                  <a 
                    key={i} 
                    href={source.uri} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-[10px] bg-slate-900 text-slate-400 hover:text-indigo-400 hover:border-indigo-500/50 px-3 py-1.5 rounded border border-slate-700 transition-all truncate max-w-full"
                  >
                    {source.title.length > 30 ? source.title.substring(0, 30) + '...' : source.title}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Candlestick Chart */}
        <div className="xl:col-span-8 bg-slate-900/40 rounded-xl border border-slate-700/50 flex flex-col min-h-[400px]">
          <div className="flex-1" ref={chartRef}></div>
          <div className="px-6 py-4 border-t border-slate-700/50 bg-slate-900/20 flex flex-wrap justify-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-sm bg-emerald-500"></div>
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Bull Candle</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-sm bg-rose-500"></div>
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Bear Candle</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-0.5 bg-orange-500 border-t-2 border-dashdot"></div>
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Resistance Level</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-sm bg-slate-700 opacity-30"></div>
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Volume</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
