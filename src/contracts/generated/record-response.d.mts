/* Generated from schemas; run npm run contracts:write. Runtime validation is still required. */

export interface CLIRecordResponseV1 {
  recordResponseVersion: 1;
  committed: true;
  receipt: {
    operationId: string;
    revision: number;
    caseId: string;
    mode: 'attempt' | 'final';
    replayed: boolean;
  };
  feedback: {
    status: 'available' | 'unavailable' | 'disabled';
    asOfResultsRevision: number;
    scope: 'commit_prefix_without_retrospective_notes';
    affectedPointIds: string[];
    caseUnassessedCount: number | null;
    hints: {
      caseId: string;
      goalId: string | null;
      pointId: string | null;
      code:
        | 'missing_reading'
        | 'repeated_reading'
        | 'defect_title_repeats_goal'
        | 'phase_mismatch'
        | 'missing_input_summary'
        | 'missing_reply_summary'
        | 'unstructured_gap'
        | 'action_without_evidence'
        | 'missing_step_screenshot'
        | 'check_step_screenshot'
        | 'missing_result_screenshot'
        | 'check_result_screenshot';
      observationId: string | null;
      actionId: string | null;
    }[];
    total: number | null;
    truncated: boolean;
    reasonCode?: 'FEEDBACK_UNAVAILABLE';
  };
}
