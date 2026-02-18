export interface RiskAnalysisRequest {
  maxDrawdown: number;
  sharpeRatio: number;
  winRate: number;
  totalTrades: number;
  profitFactor: number;
  volatility: number;
}

export class AIService {
  static async analyzeRisk(metrics: RiskAnalysisRequest): Promise<string> {
    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'analyzeRisk', metrics }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to analyze risk');
      }

      const data = await response.json();
      return data.content;
    } catch (error) {
      console.error('AI Analysis Error:', error);
      return "I'm sorry, I couldn't analyze your risk data right now. Please check your connection.";
    }
  }

  static async getComponentInsight(componentName: string, data: any): Promise<string> {
    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'getInsight', componentName, data }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Insight request failed');
      }
      const result = await response.json();
      return result.content;
    } catch (error: any) {
      console.error('Insight Error:', error);
      return error.message || "Unable to generate insights at this moment.";
    }
  }
}
