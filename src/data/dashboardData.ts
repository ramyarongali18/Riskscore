import type { Translation } from '@/translations/en';

export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical';
export type TriageLevel = 'high' | 'medium' | 'low';

export interface KPIData {
  totalPatients: number;
  totalPatientsDelta: number;
  highRiskPatients: number;
  highRiskPercent: number;
  avgRiskScore: number;
  dataReliability: number;
}

export interface RiskSlice {
  level: RiskLevel;
  value: number;
  color: string;
}

export interface RiskCategoryRow {
  key: keyof Translation['categories'];
  patients: number;
  color: string;
}

export interface AdmissionPoint {
  monthIndex: number;
  admissions: number;
  lastYear: number;
}

export interface DataSourceRow {
  key: keyof Translation['sources'];
  value: number;
  color: string;
}

export interface PatientRecord {
  id: string;
  age: number;
  riskScore: number;
  trustScore: number;
  riskCategory: RiskLevel;
  alerts: number;
  triage: TriageLevel;
}

export const kpiData: KPIData = {
  totalPatients: 12480,
  totalPatientsDelta: 4.2,
  highRiskPatients: 1493,
  highRiskPercent: 11.96,
  avgRiskScore: 34,
  dataReliability: 92,
};

export const riskDistribution: RiskSlice[] = [
  { level: 'low', value: 6820, color: '#22c55e' },
  { level: 'moderate', value: 3460, color: '#f59e0b' },
  { level: 'high', value: 1196, color: '#f97316' },
  { level: 'critical', value: 1004, color: '#ef4444' },
];

export const riskCategories: RiskCategoryRow[] = [
  { key: 'cardiovascular', patients: 3245, color: '#ef4444' },
  { key: 'metabolic', patients: 2718, color: '#f59e0b' },
  { key: 'respiratory', patients: 1985, color: '#3773b3' },
  { key: 'renal', patients: 1364, color: '#2c9a97' },
  { key: 'neurological', patients: 1168, color: '#5b93c9' },
];

export const admissionTrends: AdmissionPoint[] = [
  { monthIndex: 0, admissions: 620, lastYear: 540 },
  { monthIndex: 1, admissions: 655, lastYear: 575 },
  { monthIndex: 2, admissions: 710, lastYear: 610 },
  { monthIndex: 3, admissions: 690, lastYear: 640 },
  { monthIndex: 4, admissions: 745, lastYear: 655 },
  { monthIndex: 5, admissions: 780, lastYear: 700 },
  { monthIndex: 6, admissions: 815, lastYear: 715 },
  { monthIndex: 7, admissions: 795, lastYear: 740 },
  { monthIndex: 8, admissions: 850, lastYear: 755 },
  { monthIndex: 9, admissions: 890, lastYear: 790 },
  { monthIndex: 10, admissions: 925, lastYear: 810 },
  { monthIndex: 11, admissions: 968, lastYear: 840 },
];

export const dataSources: DataSourceRow[] = [
  { key: 'ehr', value: 34, color: '#3773b3' },
  { key: 'claims', value: 24, color: '#2c9a97' },
  { key: 'sdoh', value: 18, color: '#5b93c9' },
  { key: 'behavioral', value: 13, color: '#7ad1cd' },
  { key: 'clinicalLabs', value: 11, color: '#244a7c' },
];

const riskFor = (score: number): RiskLevel => {
  if (score >= 80) return 'critical';
  if (score >= 60) return 'high';
  if (score >= 35) return 'moderate';
  return 'low';
};

const triageFor = (riskScore: number, alerts: number): TriageLevel => {
  if (riskScore >= 75 || alerts >= 5) return 'high';
  if (riskScore >= 45 || alerts >= 2) return 'medium';
  return 'low';
};

const buildPatient = (id: string, age: number, riskScore: number, trustScore: number, alerts: number): PatientRecord => ({
  id,
  age,
  riskScore,
  trustScore,
  riskCategory: riskFor(riskScore),
  alerts,
  triage: triageFor(riskScore, alerts),
});

export const patients: PatientRecord[] = [
  buildPatient('RW-10241', 68, 88, 94, 6),
  buildPatient('RW-10242', 74, 91, 89, 7),
  buildPatient('RW-10243', 59, 64, 92, 3),
  buildPatient('RW-10244', 71, 83, 85, 5),
  buildPatient('RW-10245', 45, 38, 96, 1),
  buildPatient('RW-10246', 66, 77, 90, 4),
  buildPatient('RW-10247', 52, 22, 98, 0),
  buildPatient('RW-10248', 79, 95, 87, 8),
  buildPatient('RW-10249', 61, 58, 93, 2),
  buildPatient('RW-10250', 38, 17, 97, 0),
  buildPatient('RW-10251', 72, 82, 91, 5),
  buildPatient('RW-10252', 55, 47, 95, 2),
  buildPatient('RW-10253', 64, 69, 88, 4),
  buildPatient('RW-10254', 49, 29, 99, 1),
  buildPatient('RW-10255', 76, 86, 84, 6),
  buildPatient('RW-10256', 41, 12, 96, 0),
  buildPatient('RW-10257', 69, 73, 90, 3),
  buildPatient('RW-10258', 58, 55, 92, 2),
  buildPatient('RW-10259', 81, 92, 86, 7),
  buildPatient('RW-10260', 44, 33, 97, 1),
  buildPatient('RW-10261', 67, 61, 89, 3),
  buildPatient('RW-10262', 53, 43, 94, 2),
  buildPatient('RW-10263', 70, 78, 88, 4),
  buildPatient('RW-10264', 36, 9, 98, 0),
  buildPatient('RW-10265', 63, 66, 91, 3),
  buildPatient('RW-10266', 48, 26, 95, 0),
  buildPatient('RW-10267', 77, 85, 83, 6),
  buildPatient('RW-10268', 56, 51, 93, 2),
  buildPatient('RW-10269', 62, 71, 87, 4),
  buildPatient('RW-10270', 42, 19, 99, 0),
];
