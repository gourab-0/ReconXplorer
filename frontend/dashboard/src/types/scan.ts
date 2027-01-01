export interface ServiceFinding {
  port: number | string;
  service?: string;
  product?: string;
  version?: string;
}

export interface PassiveSummary {
  target?: string;
  resolved_ip?: string;
  city?: string;
  country?: string;
  location?: string;
  asn?: string;
  os?: string;
  open_ports?: Array<number | string>;
  vulnerabilities?: string[];
  dns?: Record<string, unknown> & { endpoint?: string };
  sources?: {
    securitytrails?: { subdomains?: string[] };
    [provider: string]: unknown;
  };
  subdomains_count?: number;
  timestamp?: string;
}

export interface ThreatSummary {
  verdict?: string;
  tags?: string[];
  sources?: {
    ipqualityscore?: { vpn?: boolean; proxy?: boolean; tor?: boolean };
    iphub?: Record<string, unknown>;
    [provider: string]: unknown;
  };
  signals?: {
    virustotal_detections?: number;
    abuseipdb_score?: number;
    urlhaus_malware?: boolean;
    gsb_hit?: boolean;
    iphub_block_level?: number;
    ipqs_risk_score?: number;
  };
}

export interface ScanOut {
  id: string;
  target_id: string;
  target_value?: string;
  resolved_ip?: string;
  tool: string;
  status: string;
  started_at?: string;
  finished_at?: string;
  created_at?: string;
  output?: string;
  error?: string;
  passive_summary?: PassiveSummary;
  threat_summary?: ThreatSummary;
  aggregated_result?: {
    summary?: {
      findings_count?: number;
      severity?: string;
      open_ports?: Array<number | string>;
      services?: ServiceFinding[];
      technologies?: string[];
    };
  };
  risk_summary: {
    overall_risk_score?: number;
    risk_level: string;
    confidence: string;
    breakdown: {
      recon: number;
      threat: number;
      active: number;
    };
    reasons: string[];
  };
  risk_score: number;
  risk_level: string;
  risk_history: {
    timeline: Array<Record<string, unknown>>;
    delta: {
      previous: number;
      current: number;
      delta: number;
    };
    trend: string;
    confidence?: string;
  };
  risk_explanation: {
    overall_reasoning: string[];
    by_layer?: Record<string, unknown>;
  };
  ai_summary?: string;
  subdomains?: string[];
}
