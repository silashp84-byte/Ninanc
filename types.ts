
export enum SignalStatus {
  BREAKOUT = 'BREAKOUT',
  WEAK_BREAKOUT = 'WEAK_BREAKOUT',
  NO_SIGNAL = 'NO_SIGNAL',
  ERROR = 'ERROR'
}

export interface HistoricalPoint {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface AnalysisResult {
  ticker: string;
  price: number;
  resistance: number;
  volume: number;
  avgVolume: number;
  status: SignalStatus;
  explanation: string;
  lastUpdated: string;
  sources: { title: string; uri: string }[];
  historicalData: HistoricalPoint[];
}

export interface TickerStore {
  ticker: string;
  data: AnalysisResult | null;
  loading: boolean;
  error: string | null;
}
