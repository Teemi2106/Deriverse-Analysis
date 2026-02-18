import Decimal from 'decimal.js';
import { type AppTrade, type PortfolioMetrics } from './types';
import { startOfDay, isSameDay } from 'date-fns';

export class AnalyticsEngine {
  static calculateMetrics(trades: AppTrade[]): PortfolioMetrics {
    const closedTrades = trades.filter(t => t.status === 'closed');
    
    let totalRealized = new Decimal(0);
    let totalUnrealized = new Decimal(0);
    let winningTrades = 0;
    let losingTrades = 0;
    let totalVolume = new Decimal(0);
    let totalFees = new Decimal(0);
    let maxWin = new Decimal(0);
    let maxLoss = new Decimal(0);
    let totalGrossProfit = new Decimal(0);
    let totalGrossLoss = new Decimal(0);
    let totalDuration = 0;
    let longTrades = 0;
    let shortTrades = 0;

    closedTrades.forEach(trade => {
      if (trade.exitPrice && trade.exitTime) {
        const priceDiff = trade.direction === 'long' 
          ? trade.exitPrice.minus(trade.entryPrice)
          : trade.entryPrice.minus(trade.exitPrice);
          
        const pnl = priceDiff.times(trade.quantity).minus(trade.fees);
        
        totalRealized = totalRealized.plus(pnl);
        totalVolume = totalVolume.plus(trade.entryPrice.times(trade.quantity));
        totalFees = totalFees.plus(trade.fees);
        totalDuration += (trade.exitTime - trade.entryTime);

        if (trade.direction === 'long') longTrades++;
        else shortTrades++;

        if (pnl.gt(0)) {
          winningTrades++;
          totalGrossProfit = totalGrossProfit.plus(pnl);
          if (pnl.gt(maxWin)) maxWin = pnl;
        } else if (pnl.lt(0)) {
          losingTrades++;
          totalGrossLoss = totalGrossLoss.plus(pnl.abs());
          if (pnl.abs().gt(maxLoss)) maxLoss = pnl.abs();
        }
      }
    });

    const totalTradesCount = closedTrades.length;
    const winRate = totalTradesCount > 0 ? winningTrades / totalTradesCount : 0;
    const profitFactor = totalGrossLoss.eq(0) ? (totalGrossProfit.gt(0) ? 999 : 0) : totalGrossProfit.div(totalGrossLoss).toNumber();
    const lsr = shortTrades > 0 ? longTrades / shortTrades : longTrades > 0 ? 999 : 0;

    // Drawdown Calculation
    let peak = new Decimal(0);
    let currentEquity = new Decimal(0);
    let maxDD = new Decimal(0);
    const sortedTrades = [...closedTrades].sort((a, b) => (a.exitTime || 0) - (b.exitTime || 0));
    
    sortedTrades.forEach(trade => {
        if (trade.exitPrice) {
            const priceDiff = trade.direction === 'long' 
              ? trade.exitPrice.minus(trade.entryPrice)
              : trade.entryPrice.minus(trade.exitPrice);
            const pnl = priceDiff.times(trade.quantity).minus(trade.fees);
            currentEquity = currentEquity.plus(pnl);
            if (currentEquity.gt(peak)) peak = currentEquity;
            const dd = peak.minus(currentEquity);
            if (dd.gt(maxDD)) maxDD = dd;
        }
    });

    return {
      totalPnL: totalRealized.plus(totalUnrealized),
      totalRealized,
      totalUnrealized,
      roi: 0, 
      winRate,
      winningTrades,
      losingTrades,
      totalTrades: totalTradesCount,
      profitFactor,
      sharpeRatio: 0,
      maxDrawdown: maxDD.toNumber(),
      volume: totalVolume,
      totalFees,
      maxWin,
      maxLoss,
      avgWin: winningTrades > 0 ? totalGrossProfit.div(winningTrades) : new Decimal(0),
      avgLoss: losingTrades > 0 ? totalGrossLoss.div(losingTrades) : new Decimal(0),
      avgDuration: totalTradesCount > 0 ? totalDuration / totalTradesCount : 0,
      longShortRatio: lsr,
      longTrades,
      shortTrades,
      bestDay: new Decimal(0),
      worstDay: new Decimal(0),
    };
  }

  static getEquityCurve(trades: AppTrade[], initialCapital: number = 0): { date: string; equity: number }[] {
    const closedTrades = trades
      .filter(t => t.status === 'closed' && t.exitTime)
      .sort((a, b) => (a.exitTime || 0) - (b.exitTime || 0));

    if (closedTrades.length === 0) return [];

    let currentEquity = initialCapital;
    const dataPoints: { date: string; equity: number }[] = [];

    // Add starting point
    dataPoints.push({
      date: new Date(closedTrades[0].exitTime! - 86400000).toLocaleDateString(),
      equity: initialCapital
    });

    closedTrades.forEach(trade => {
      let pnl = 0;
      if (trade.exitPrice) {
        const priceDiff = trade.direction === 'long' 
          ? trade.exitPrice.minus(trade.entryPrice)
          : trade.entryPrice.minus(trade.exitPrice);
        pnl = priceDiff.times(trade.quantity).minus(trade.fees).toNumber();
      }
      currentEquity += pnl;
      
      dataPoints.push({
        date: new Date(trade.exitTime!).toLocaleDateString(),
        equity: currentEquity
      });
    });

    return dataPoints;
  }

  static getHourlyPerformance(trades: AppTrade[]) {
    const hours = Array.from({ length: 24 }, (_, i) => ({
      hour: i,
      wins: 0,
      losses: 0,
      total: 0,
      pnl: new Decimal(0),
    }));

    trades.filter(t => t.status === 'closed' && t.exitTime).forEach(trade => {
      const hour = new Date(trade.exitTime!).getUTCHours();
      let pnl = new Decimal(0);
      if (trade.exitPrice) {
        const priceDiff = trade.direction === 'long' 
          ? trade.exitPrice.minus(trade.entryPrice)
          : trade.entryPrice.minus(trade.exitPrice);
        pnl = priceDiff.times(trade.quantity).minus(trade.fees);
      }

      hours[hour].total++;
      hours[hour].pnl = hours[hour].pnl.plus(pnl);
      if (pnl.gt(0)) hours[hour].wins++;
      else hours[hour].losses++;
    });

    return hours.map(h => ({
      ...h,
      pnl: h.pnl.toNumber(),
      winRate: h.total > 0 ? h.wins / h.total : 0
    }));
  }

  static getSessionPerformance(trades: AppTrade[]) {
    // Asia: 0-8, London: 8-14, NY: 14-24 (Simplified)
    const sessions = {
      Asia: { wins: 0, total: 0, pnl: new Decimal(0) },
      London: { wins: 0, total: 0, pnl: new Decimal(0) },
      NY: { wins: 0, total: 0, pnl: new Decimal(0) },
    };

    trades.filter(t => t.status === 'closed' && t.exitTime).forEach(trade => {
      const hour = new Date(trade.exitTime!).getUTCHours();
      let session: keyof typeof sessions = 'Asia';
      if (hour >= 8 && hour < 14) session = 'London';
      else if (hour >= 14) session = 'NY';

      let pnl = new Decimal(0);
      if (trade.exitPrice) {
        const priceDiff = trade.direction === 'long' 
          ? trade.exitPrice.minus(trade.entryPrice)
          : trade.entryPrice.minus(trade.exitPrice);
        pnl = priceDiff.times(trade.quantity).minus(trade.fees);
      }

      sessions[session].total++;
      sessions[session].pnl = sessions[session].pnl.plus(pnl);
      if (pnl.gt(0)) sessions[session].wins++;
    });

    return Object.entries(sessions).map(([name, data]) => ({
      name,
      ...data,
      pnl: data.pnl.toNumber(),
      winRate: data.total > 0 ? data.wins / data.total : 0
    }));
  }

  static getSymbolPerformance(trades: AppTrade[]) {
    const symbols: Record<string, { wins: 0, total: 0, pnl: Decimal, volume: Decimal }> = {};

    trades.filter(t => t.status === 'closed').forEach(trade => {
      if (!symbols[trade.symbol]) {
        symbols[trade.symbol] = { wins: 0, total: 0, pnl: new Decimal(0), volume: new Decimal(0) };
      }
      
      let pnl = new Decimal(0);
      if (trade.exitPrice) {
        const priceDiff = trade.direction === 'long' 
          ? trade.exitPrice.minus(trade.entryPrice)
          : trade.entryPrice.minus(trade.exitPrice);
        pnl = priceDiff.times(trade.quantity).minus(trade.fees);
      }

      const volume = trade.entryPrice.times(trade.quantity);

      symbols[trade.symbol].total++;
      symbols[trade.symbol].pnl = symbols[trade.symbol].pnl.plus(pnl);
      symbols[trade.symbol].volume = symbols[trade.symbol].volume.plus(volume);
      if (pnl.gt(0)) symbols[trade.symbol].wins++;
    });

    return Object.entries(symbols).map(([symbol, data]) => ({
      symbol,
      ...data,
      pnl: data.pnl.toNumber(),
      winRate: data.total > 0 ? data.wins / data.total : 0
    })).sort((a, b) => b.pnl - a.pnl);
  }

  static getOrderTypePerformance(trades: AppTrade[]) {
    const types: Record<string, { wins: 0, total: 0, pnl: Decimal }> = {};

    trades.filter(t => t.status === 'closed').forEach(trade => {
        const type = trade.orderType || 'unknown';
        if (!types[type]) {
            types[type] = { wins: 0, total: 0, pnl: new Decimal(0) };
        }
        
        let pnl = new Decimal(0);
        if (trade.exitPrice) {
            const priceDiff = trade.direction === 'long' 
            ? trade.exitPrice.minus(trade.entryPrice)
            : trade.entryPrice.minus(trade.exitPrice);
            pnl = priceDiff.times(trade.quantity).minus(trade.fees);
        }

        types[type].total++;
        types[type].pnl = types[type].pnl.plus(pnl);
        if (pnl.gt(0)) types[type].wins++;
    });

    return Object.entries(types).map(([type, data]) => ({
        type,
        ...data,
        pnl: data.pnl.toNumber(),
        winRate: data.total > 0 ? data.wins / data.total : 0
    })).sort((a, b) => b.pnl - a.pnl);
  }

  static getRiskMetrics(trades: AppTrade[]) {
    // Basic risk metrics
    const closedTrades = trades.filter(t => t.status === 'closed');
    if (closedTrades.length === 0) return null;

    let totalPnL = new Decimal(0);
    let peak = new Decimal(0);
    let maxDD = new Decimal(0);
    let currentDD = new Decimal(0);
    let currentEquity = new Decimal(0);
    let consecutiveLosses = 0;
    let maxConsecutiveLosses = 0;

    // Standard Deviation of returns (simplified, using absolute PnL)
    const returns: number[] = [];

    // Sort by exit time
    const sortedTrades = [...closedTrades].sort((a, b) => (a.exitTime || 0) - (b.exitTime || 0));

    sortedTrades.forEach(trade => {
        let pnl = new Decimal(0);
        if (trade.exitPrice) {
            const priceDiff = trade.direction === 'long' 
            ? trade.exitPrice.minus(trade.entryPrice)
            : trade.entryPrice.minus(trade.exitPrice);
            pnl = priceDiff.times(trade.quantity).minus(trade.fees);
        }

        returns.push(pnl.toNumber());
        currentEquity = currentEquity.plus(pnl);
        
        if (currentEquity.gt(peak)) {
            peak = currentEquity;
            currentDD = new Decimal(0);
        } else {
            currentDD = peak.minus(currentEquity);
            if (currentDD.gt(maxDD)) maxDD = currentDD;
        }

        if (pnl.lt(0)) {
            consecutiveLosses++;
        } else {
            consecutiveLosses = 0;
        }
        if (consecutiveLosses > maxConsecutiveLosses) maxConsecutiveLosses = consecutiveLosses;
    });

    // Calculate StdDev
    const validReturns = returns.filter(r => !isNaN(r));
    const mean = validReturns.reduce((a, b) => a + b, 0) / validReturns.length;
    const variance = validReturns.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / validReturns.length;
    const stdDev = Math.sqrt(variance);

    // Sharpe (assuming risk free rate 0 for simplicity)
    const sharpe = stdDev > 0 ? mean / stdDev : 0;

    return {
        maxDrawdown: maxDD,
        currentDrawdown: currentDD,
        maxConsecutiveLosses,
        sharpeRatio: sharpe,
        volatility: stdDev,
        averageLoss: closedTrades.filter(t => 
            (t.entryPrice && t.exitPrice) && 
            (t.direction === 'long' ? t.exitPrice.lt(t.entryPrice) : t.entryPrice.lt(t.exitPrice))
        ).length // Simplified Average Loss calc needs sum/count
    };
  }
}
