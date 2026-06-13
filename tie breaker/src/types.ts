export interface TiebreakResult {
  title: string;
  summary: string;
  sections: Array<{
    type: 'pro-con' | 'swot' | 'table';
    content: any;
  }>;
  recommendation: string;
}
