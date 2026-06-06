export interface Finding {
  id: string;
  category: string;
  severity: string;
  title: string;
  description: string;
  source: string;
  location?: string;
  line?: number;
  matched: string;
  redacted: string;
  detector: string;
  verified: boolean;
  timestamp: string;
}
