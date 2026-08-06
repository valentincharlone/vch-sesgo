// Hand-written types mirroring supabase/schema.sql 1:1.
// Regenerate/update alongside schema.sql per AGENTS.md section 7.

export type SentimentLabel = "positive" | "neutral" | "negative";

export type BiasLabel = "kirchnerista" | "centro" | "antikirchnerista" | "mixed" | "unclear";

export interface Source {
  id: string;
  name: string;
  listing_url: string;
  parser_strategy: string | null;
  is_active: boolean;
  logo_url: string | null;
  created_at: string;
}

export interface Article {
  id: string;
  source_id: string;
  original_url: string;
  canonical_url: string | null;
  title: string;
  image_url: string;
  published_at: string;
  raw_text: string;
  scraped_at: string;
  analyzed_at: string | null;
  created_at: string;
}

export interface ArticleAnalysis {
  id: string;
  article_id: string;
  summary: string;
  sentiment_score: number;
  sentiment_label: SentimentLabel;
  bias_score: number;
  bias_label: BiasLabel;
  kirchnerista_percentage: number;
  centro_percentage: number;
  antikirchnerista_percentage: number;
  confidence: number;
  framing_notes: string | null;
  loaded_terms: string[];
  disclaimer: string;
  model: string;
  created_at: string;
}

export interface Log {
  id: string;
  level: string;
  message: string;
  context: Record<string, unknown> | null;
  created_at: string;
}

export interface OxylabsSchedule {
  id: string;
  source_id: string;
  oxylabs_schedule_id: string;
  cron_expression: string;
  active: boolean;
  created_at: string;
}

export type OxylabsRunResultStatus = "pending" | "done" | "faulted";

export interface OxylabsScheduleRun {
  id: string;
  schedule_id: string;
  oxylabs_run_id: string;
  oxylabs_job_id: string;
  result_status: OxylabsRunResultStatus | string;
  processed_at: string | null;
  created_at: string;
}
