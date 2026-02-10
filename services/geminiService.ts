
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, SignalStatus } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async analyzeTicker(ticker: string): Promise<AnalysisResult> {
    const prompt = `
      Perform a professional technical breakout analysis for the ticker "${ticker}".
      Use Google Search to find the most recent 1-hour candle data (last 5 days).
      
      Logic to apply:
      1. Resistance: Identify the maximum 'High' price of the previous 20 1-hour candles.
      2. Volume Average: Calculate the average 'Volume' of the previous 20 1-hour candles.
      3. Signal Logic:
         - Status: BREAKOUT if (Current Close Price > Resistance) AND (Current Volume > 1.5 * Volume Average).
         - Status: WEAK_BREAKOUT if (Current Close Price > Resistance) AND (Current Volume <= 1.5 * Volume Average).
         - Status: NO_SIGNAL otherwise.
      
      Provide a set of 20 recent 1-hour historical data points (time, open, high, low, close, volume) to build a professional candlestick chart.
      Include a short professional explanation for the signal.
    `;

    try {
      const response = await this.ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              ticker: { type: Type.STRING },
              price: { type: Type.NUMBER, description: "Latest close price" },
              resistance: { type: Type.NUMBER },
              volume: { type: Type.NUMBER, description: "Latest volume" },
              avgVolume: { type: Type.NUMBER },
              status: { 
                type: Type.STRING,
                description: "Must be one of: BREAKOUT, WEAK_BREAKOUT, NO_SIGNAL"
              },
              explanation: { type: Type.STRING },
              lastUpdated: { type: Type.STRING },
              historicalData: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    time: { type: Type.STRING },
                    open: { type: Type.NUMBER },
                    high: { type: Type.NUMBER },
                    low: { type: Type.NUMBER },
                    close: { type: Type.NUMBER },
                    volume: { type: Type.NUMBER }
                  },
                  required: ["time", "open", "high", "low", "close", "volume"]
                }
              }
            },
            required: ["ticker", "price", "resistance", "volume", "avgVolume", "status", "explanation", "historicalData"]
          },
        },
      });

      const data = JSON.parse(response.text || '{}');
      const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
        title: chunk.web?.title || 'Source',
        uri: chunk.web?.uri || '#'
      })) || [];

      return {
        ...data,
        sources,
        status: data.status as SignalStatus
      };
    } catch (error) {
      console.error("Analysis Error:", error);
      throw new Error(`Failed to analyze ${ticker}. Please try again.`);
    }
  }
}
