/**
 * Shared TypeScript data contract connecting local PySpark/Python exports
 * (`EV_Charging_Big_Data_Project/data/output/web_analytics_bundle.json`)
 * directly to the Web Application, Gradio Studio, and Power BI.
 *
 * ZERO fabricated records: when no local bundle is loaded, every derived
 * or ML metric honestly displays "Pending local execution".
 */

export interface MonthlyTrendPoint {
  period: string; // e.g. "2023-06"
  sessions: number;
  energyKwh: number;
  revenuePkr?: number;
  costPkr?: number;
  profitPkr?: number;
}

export interface HourlyDemandPoint {
  hour: number; // 0..23
  sessions: number;
  energyKwh: number;
  avgEnergyKwh: number;
}

export interface StationMetric {
  stationName: string;
  operator: string;
  zipCode: string;
  sessions: number;
  energyKwh: number;
  avgEnergyKwh: number;
  revenuePkr?: number;
  costPkr?: number;
  profitPkr?: number;
  dominantDemand?: 'Low Demand' | 'Medium Demand' | 'High Demand';
}

export interface DemandDistribution {
  low: number;
  medium: number;
  high: number;
  p33ThresholdKwh: number;
  p67ThresholdKwh: number;
}

export interface ActualVsPredictedPoint {
  label: string;
  actual: number;
  predicted: number;
}

export interface ConfusionMatrixData {
  labels: string[]; // ['Low Demand', 'Medium Demand', 'High Demand']
  matrix: number[][]; // rows = actual, cols = predicted
}

export interface RegressionMetrics {
  modelName: string;
  baselineRmse?: number;
  baselineMae?: number;
  baselineR2?: number;
  rmse: number;
  mae: number;
  r2: number;
  bestRegParam?: number;
  bestElasticNetParam?: number;
  samples?: ActualVsPredictedPoint[];
}

export interface ClassificationModelMetrics {
  modelName: string;
  trainAccuracy?: number;
  testAccuracy: number;
  precision: number;
  recall: number;
  f1: number;
  confusionMatrix?: ConfusionMatrixData;
  featureImportance?: { feature: string; importance: number }[];
}

export interface StreamingSummary {
  batchesProduced: number;
  rowsProcessed: number;
  duplicateCountAfterRestart: number;
  watermark: string;
  windowDuration: string;
  checkpointTag: string;
  lastRunUtc: string;
}

export interface DqRuleResult {
  ruleId: string;
  description: string;
  category: string;
  violations: number;
  injected?: number;
  detected?: number;
}

export interface BiasAuditRow {
  groupType: string;
  groupValue: string;
  rowCount: number;
  mae: number;
  meanError: number;
}

export interface WebAnalyticsBundle {
  schemaVersion: string;
  generatedAtUtc: string;
  sourceFile: string;
  includesSimulatedColumns: boolean;
  kpis: {
    cleanedSessions: number;
    totalEnergyKwh: number;
    avgEnergyKwh: number;
    zeroEnergySessions: number;
    totalRevenuePkr?: number;
    totalOperatingCostPkr?: number;
    totalProfitPkr?: number;
    profitMarginPct?: number;
  };
  demand?: DemandDistribution;
  monthlyTrends?: MonthlyTrendPoint[];
  hourlyDemand?: HourlyDemandPoint[];
  stationMetrics?: StationMetric[];
  regression?: RegressionMetrics;
  classification?: {
    logisticRegression?: ClassificationModelMetrics;
    randomForest?: ClassificationModelMetrics;
  };
  streaming?: StreamingSummary;
  dataQuality?: {
    rules: DqRuleResult[];
    biasAudit?: BiasAuditRow[];
  };
  youtubeSentiment?: {
    snapshotDate: string;
    channelTitle: string;
    videosCount: number;
    commentsCount: number;
    positiveCount: number;
    neutralCount: number;
    negativeCount: number;
    manualAgreementPct?: number;
  };
}

export function validateBundleJson(raw: unknown): { ok: true; data: WebAnalyticsBundle } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Uploaded file is not a valid JSON object.' };
  }
  const obj = raw as Record<string, unknown>;
  if (!obj.kpis || typeof obj.kpis !== 'object') {
    return { ok: false, error: 'Missing required "kpis" section. Generate the file with scripts/export_web_bundle.py.' };
  }
  const kpis = obj.kpis as Record<string, unknown>;
  if (typeof kpis.cleanedSessions !== 'number' || typeof kpis.totalEnergyKwh !== 'number') {
    return { ok: false, error: '"kpis.cleanedSessions" and "kpis.totalEnergyKwh" must be numbers.' };
  }
  return { ok: true, data: obj as unknown as WebAnalyticsBundle };
}

export function formatPkr(value?: number): string {
  if (value === undefined || Number.isNaN(value)) return 'Pending';
  const sign = value < 0 ? '−' : '';
  return `${sign}PKR ${Math.abs(Math.round(value)).toLocaleString()}`;
}
