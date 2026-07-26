import type { Asset, YieldLog } from "@shared/schema";

export interface AnalyticsData {
  totalYield: number;
  totalEarnings: number;
  averageYield: number;
  yieldTrend: number; // percentage change from last period
  earningsTrend: number;
  bestPerformingAsset: Asset | null;
  worstPerformingAsset: Asset | null;
  monthlyProjections: MonthlyProjection[];
  assetEfficiency: AssetEfficiency[];
  seasonalTrends: SeasonalTrend[];
}

export interface MonthlyProjection {
  month: string;
  projectedYield: number;
  projectedEarnings: number;
  confidence: number; // 0-100
}

export interface AssetEfficiency {
  assetId: number;
  assetName: string;
  assetType: string;
  yieldPerDay: number;
  earningsPerDay: number;
  efficiencyScore: number; // 0-100
  trend: 'up' | 'down' | 'stable';
}

export interface SeasonalTrend {
  season: string;
  averageYield: number;
  averageEarnings: number;
  expectedPerformance: number;
}

export interface YieldPrediction {
  assetId: number;
  assetName: string;
  nextWeekPrediction: number;
  nextMonthPrediction: number;
  confidence: number;
  factors: string[];
}

export class AnalyticsEngine {
  static calculateAnalytics(assets: Asset[], yieldLogs: YieldLog[]): AnalyticsData {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    // Filter recent logs
    const recentLogs = yieldLogs.filter(log => {
      const logDate = new Date(log.date);
      return logDate >= thirtyDaysAgo;
    });

    const previousLogs = yieldLogs.filter(log => {
      const logDate = new Date(log.date);
      return logDate >= sixtyDaysAgo && logDate < thirtyDaysAgo;
    });

    // Calculate totals
    const totalYield = recentLogs.reduce((sum, log) => sum + parseFloat(log.amount), 0);
    const totalEarnings = recentLogs.reduce((sum, log) => sum + parseFloat(log.earnings || "0"), 0);
    const averageYield = recentLogs.length > 0 ? totalYield / recentLogs.length : 0;

    // Calculate trends
    const previousYield = previousLogs.reduce((sum, log) => sum + parseFloat(log.amount), 0);
    const previousEarnings = previousLogs.reduce((sum, log) => sum + parseFloat(log.earnings || "0"), 0);
    
    const yieldTrend = previousYield > 0 ? ((totalYield - previousYield) / previousYield) * 100 : 0;
    const earningsTrend = previousEarnings > 0 ? ((totalEarnings - previousEarnings) / previousEarnings) * 100 : 0;

    // Find best and worst performing assets
    const assetPerformance = assets.map(asset => {
      const assetLogs = recentLogs.filter(log => log.asset_id === asset.id);
      const performance = assetLogs.reduce((sum, log) => sum + parseFloat(log.amount), 0);
      return { asset, performance };
    });

    const bestPerformingAsset = assetPerformance.reduce((best, current) => 
      current.performance > best.performance ? current : best
    ).asset;

    const worstPerformingAsset = assetPerformance.reduce((worst, current) => 
      current.performance < worst.performance ? current : worst
    ).asset;

    // Generate monthly projections
    const monthlyProjections = this.generateMonthlyProjections(recentLogs);

    // Calculate asset efficiency
    const assetEfficiency = this.calculateAssetEfficiency(assets, yieldLogs);

    // Calculate seasonal trends
    const seasonalTrends = this.calculateSeasonalTrends(yieldLogs);

    return {
      totalYield,
      totalEarnings,
      averageYield,
      yieldTrend,
      earningsTrend,
      bestPerformingAsset,
      worstPerformingAsset,
      monthlyProjections,
      assetEfficiency,
      seasonalTrends
    };
  }

  static generateMonthlyProjections(recentLogs: YieldLog[]): MonthlyProjection[] {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonth = new Date().getMonth();
    
    // Calculate daily averages
    const dailyAverage = recentLogs.length > 0 ? 
      recentLogs.reduce((sum, log) => sum + parseFloat(log.amount), 0) / Math.max(recentLogs.length, 1) : 0;
    
    const dailyEarnings = recentLogs.length > 0 ? 
      recentLogs.reduce((sum, log) => sum + parseFloat(log.earnings || "0"), 0) / Math.max(recentLogs.length, 1) : 0;

    return months.slice(currentMonth, currentMonth + 6).map((month, index) => {
      const daysInMonth = 30; // Simplified
      const seasonalMultiplier = this.getSeasonalMultiplier(currentMonth + index);
      const confidence = Math.max(60, 100 - (index * 10)); // Decreasing confidence

      return {
        month,
        projectedYield: dailyAverage * daysInMonth * seasonalMultiplier,
        projectedEarnings: dailyEarnings * daysInMonth * seasonalMultiplier,
        confidence
      };
    });
  }

  static calculateAssetEfficiency(assets: Asset[], yieldLogs: YieldLog[]): AssetEfficiency[] {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);

    return assets.map(asset => {
      const recentLogs = yieldLogs.filter(log => {
        const logDate = new Date(log.date);
        return log.asset_id === asset.id && logDate >= thirtyDaysAgo;
      });

      const previousLogs = yieldLogs.filter(log => {
        const logDate = new Date(log.date);
        return log.asset_id === asset.id && logDate >= sixtyDaysAgo && logDate < thirtyDaysAgo;
      });

      const yieldPerDay = recentLogs.length > 0 ? 
        recentLogs.reduce((sum, log) => sum + parseFloat(log.amount), 0) / Math.max(recentLogs.length, 1) : 0;
      
      const earningsPerDay = recentLogs.length > 0 ? 
        recentLogs.reduce((sum, log) => sum + parseFloat(log.earnings || "0"), 0) / Math.max(recentLogs.length, 1) : 0;

      const previousYieldPerDay = previousLogs.length > 0 ? 
        previousLogs.reduce((sum, log) => sum + parseFloat(log.amount), 0) / Math.max(previousLogs.length, 1) : 0;

      // Calculate efficiency score based on yield and health
      const baseEfficiency = Math.min(100, (yieldPerDay / this.getExpectedYield(asset)) * 100);
      const healthMultiplier = asset.metadata?.health_score ? asset.metadata.health_score / 100 : 1;
      const efficiencyScore = baseEfficiency * healthMultiplier;

      // Determine trend
      let trend: 'up' | 'down' | 'stable' = 'stable';
      if (yieldPerDay > previousYieldPerDay * 1.1) trend = 'up';
      else if (yieldPerDay < previousYieldPerDay * 0.9) trend = 'down';

      return {
        assetId: asset.id,
        assetName: asset.name,
        assetType: asset.type,
        yieldPerDay,
        earningsPerDay,
        efficiencyScore,
        trend
      };
    });
  }

  static calculateSeasonalTrends(yieldLogs: YieldLog[]): SeasonalTrend[] {
    const seasons = ['Spring', 'Summer', 'Fall', 'Winter'];
    
    return seasons.map(season => {
      const seasonLogs = yieldLogs.filter(log => {
        const month = new Date(log.date).getMonth();
        return this.getSeasonFromMonth(month) === season;
      });

      const averageYield = seasonLogs.length > 0 ? 
        seasonLogs.reduce((sum, log) => sum + parseFloat(log.amount), 0) / seasonLogs.length : 0;
      
      const averageEarnings = seasonLogs.length > 0 ? 
        seasonLogs.reduce((sum, log) => sum + parseFloat(log.earnings || "0"), 0) / seasonLogs.length : 0;

      const expectedPerformance = this.getSeasonalExpectation(season);

      return {
        season,
        averageYield,
        averageEarnings,
        expectedPerformance
      };
    });
  }

  static predictYield(asset: Asset, yieldLogs: YieldLog[]): YieldPrediction {
    const assetLogs = yieldLogs.filter(log => log.asset_id === asset.id);
    const recentLogs = assetLogs.slice(-30); // Last 30 entries

    if (recentLogs.length < 5) {
      return {
        assetId: asset.id,
        assetName: asset.name,
        nextWeekPrediction: 0,
        nextMonthPrediction: 0,
        confidence: 0,
        factors: ['Insufficient data for prediction']
      };
    }

    // Simple linear regression for trend
    const trend = this.calculateTrend(recentLogs);
    const avgYield = recentLogs.reduce((sum, log) => sum + parseFloat(log.amount), 0) / recentLogs.length;
    
    // Health factor
    const healthFactor = asset.metadata?.health_score ? asset.metadata.health_score / 100 : 1;
    
    // Seasonal factor
    const seasonalFactor = this.getSeasonalMultiplier(new Date().getMonth());
    
    const nextWeekPrediction = (avgYield + trend * 7) * healthFactor * seasonalFactor;
    const nextMonthPrediction = (avgYield + trend * 30) * healthFactor * seasonalFactor;
    
    const confidence = Math.min(95, Math.max(40, recentLogs.length * 2));
    
    const factors = [];
    if (healthFactor < 0.8) factors.push('Low health score affecting yield');
    if (trend > 0) factors.push('Positive yield trend');
    if (trend < 0) factors.push('Declining yield trend');
    if (seasonalFactor > 1) factors.push('Favorable season');
    if (seasonalFactor < 1) factors.push('Challenging season');

    return {
      assetId: asset.id,
      assetName: asset.name,
      nextWeekPrediction: Math.max(0, nextWeekPrediction),
      nextMonthPrediction: Math.max(0, nextMonthPrediction),
      confidence,
      factors
    };
  }

  private static calculateTrend(logs: YieldLog[]): number {
    if (logs.length < 2) return 0;
    
    const values = logs.map(log => parseFloat(log.amount));
    const n = values.length;
    const sumX = (n * (n - 1)) / 2;
    const sumY = values.reduce((sum, val) => sum + val, 0);
    const sumXY = values.reduce((sum, val, i) => sum + val * i, 0);
    const sumXX = (n * (n - 1) * (2 * n - 1)) / 6;
    
    return (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  }

  private static getSeasonalMultiplier(month: number): number {
    const seasonalFactors = [0.8, 0.9, 1.1, 1.2, 1.3, 1.2, 1.1, 1.0, 0.9, 0.8, 0.7, 0.7];
    return seasonalFactors[month] || 1;
  }

  private static getSeasonFromMonth(month: number): string {
    if (month >= 2 && month <= 4) return 'Spring';
    if (month >= 5 && month <= 7) return 'Summer';
    if (month >= 8 && month <= 10) return 'Fall';
    return 'Winter';
  }

  private static getSeasonalExpectation(season: string): number {
    const expectations = {
      'Spring': 85,
      'Summer': 95,
      'Fall': 75,
      'Winter': 60
    };
    return expectations[season] || 70;
  }

  private static getExpectedYield(asset: Asset): number {
    const expectedYields = {
      'cow': 25,
      'field': 100,
      'tractor': 0,
      'worker': 8
    };
    return expectedYields[asset.type] || 10;
  }
}