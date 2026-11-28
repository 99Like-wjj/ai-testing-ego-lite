/* Generated from schemas; run npm run contracts:write. Runtime validation is still required. */

export type SourceReference = {
  id: string;
  locator: string;
  file: string | null;
  sha256: string | null;
  excerpt: string;
  verbatim?: VerbatimTextLocation;
  limitations: string[];
};

export interface CaseReviewRequestV9 {
  schemaVersion: 9;
  cases: CasesReference;
  expectedReviewNumber: number;
  decision: 'comment_only' | 'changes_requested' | 'approved';
  pointIds: string[];
  comments: {
    pointId: string | null;
    text: string;
  }[];
  source: SourceReference;
  sourceKind: 'user_statement' | 'delegated_review' | 'feedback_file';
  delegationSource: SourceReference | null;
}
export interface CasesReference {
  projectId: string;
  caseVersion: number;
  sha256: string;
}
/**
 * One-based line and Unicode code point column in the UTF-8 source.
 */
export interface VerbatimTextLocation {
  line: number;
  column: number;
}
