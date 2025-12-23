
export interface HealthMetric {
  name: string;
  value: string | number;
  status: 'Normal' | 'Warning' | 'Critical';
  description: string;
}

export interface InsuranceGap {
  category: string;
  currentStatus: string;
  recommendation: string;
  priority: 'High' | 'Medium' | 'Low';
}

export interface AnalysisResult {
  health: {
    score: number;
    summary: string;
    metrics: HealthMetric[];
    predictions: string[];
    precautions: string[];
  };
  insurance: {
    summary: string;
    currentCoverageScore: number;
    missingCoverages: string[];
    gaps: InsuranceGap[];
    recommendations: string[];
  };
}

export type ReportType = 'health' | 'insurance';

export interface FileData {
  base64: string;
  type: string;
}
