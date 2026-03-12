export interface StudentInput {
  name: string;
  currentSkills: string[];
  targetRoles: string[];
  experience: string;
}

export interface AnalysisResult {
  gapScore: number;
  topGaps: string[];
  roadmap: string;
  roleReadiness: Record<string, number>;
  timeToReady: string;
  prioritySkill: string;
  hfLabel: string;
  hfScore: number;
}

export interface LeaderboardEntry {
  id?: string;
  name: string;
  score: number;
  role: string;
  timestamp: any;
}