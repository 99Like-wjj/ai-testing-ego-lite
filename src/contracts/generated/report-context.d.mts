/* Generated from schemas; run npm run contracts:write. Runtime validation is still required. */

export type DefectArea = 'frontend' | 'backend' | 'both' | 'undetermined';
export type ReadingConversationSourceBinding = {
  [k: string]: unknown;
} & {
  sourceId: string;
  evidenceId?: string;
  sourceLabel?: string;
};
export type SourceReference = {
  id: string;
  locator: string;
  file: string | null;
  sha256: string | null;
  excerpt: string;
  verbatim?: VerbatimTextLocation;
  limitations: string[];
};

export interface RetrospectiveReportContextV9NoBusinessExecution {
  grouping?: CaseGrouping;
  schemaVersion: 9;
  kind: 'retrospective';
  summary: string;
  /**
   * @minItems 1
   */
  limitations: string[];
  /**
   * @minItems 1
   */
  sources: {
    label: string;
    file: string;
    sha256: string;
  }[];
  /**
   * Verbatim passages from hashed sources for existing goals.
   *
   * @minItems 1
   */
  requirementExcerpts?: {
    caseId: string;
    goalId: string;
    sourceLabel: string;
    locator: string;
    verbatim: VerbatimTextLocation;
    excerpt: string;
  }[];
  defectAreas?: {
    [k: string]: DefectArea;
  };
  /**
   * AI-authored display notes bound to existing goal observations and actual actions. Never new execution, verdicts or plan-derived steps.
   */
  readerNotes?: {
    caseId: string;
    goalId: string;
    title: string;
    description: string;
    focusAction?: ActionRef;
    actions: {
      observationId: string;
      actionId: string;
      title: string;
      result?: string;
      note?: string;
      evidenceIds: string[];
      /**
       * @minItems 2
       */
      parts?: {
        title: string;
        result: string;
        /**
         * @minItems 1
         */
        evidenceIds: string[];
      }[];
      inputSummary?: string;
      replySummary?: string;
    }[];
    /**
     * @minItems 1
     */
    sourceLabels: string[];
    /**
     * @minItems 1
     */
    limitations: string[];
    impact?: string;
    dimension?: 'business' | 'interaction' | 'wording' | 'content' | 'presentation';
  }[];
  /**
   * AI-authored retrospective reading notes. They cannot override verdicts or claim new execution.
   */
  goalNotes?: {
    caseId: string;
    goalId: string;
    summary: string;
    preparation: string[];
    reviewSteps: string[];
    /**
     * @minItems 1
     */
    limitations: string[];
    /**
     * @minItems 1
     */
    sourceLabels: string[];
    primaryEvidenceIds: string[];
    evidenceUses: {
      evidenceId: string;
      purpose: string;
      fact: string;
      limitations: string[];
    }[];
  }[];
  supplementalCaseIds: string[];
  conversations?: ReadingConversationDeclaration[];
  aiContext?: AiContext;
}
export interface CaseGrouping {
  /**
   * @minItems 1
   */
  scenes: {
    id: string;
    title: string;
    /**
     * @minItems 1
     */
    pointIds: string[];
  }[];
  /**
   * @minItems 2
   */
  modules?: CaseDirectoryModule[];
}
export interface CaseDirectoryModule {
  id: string;
  title: string;
  /**
   * @minItems 1
   */
  sceneIds: string[];
}
/**
 * One-based line and Unicode code point column in the UTF-8 source.
 */
export interface VerbatimTextLocation {
  line: number;
  column: number;
}
export interface ActionRef {
  part?: number;
  observationId: string;
  actionId: string;
}
export interface ReadingConversationDeclaration {
  caseId: string;
  goalId: string;
  sourceLabel: string;
  /**
   * @minItems 1
   */
  sourceBindings: ReadingConversationSourceBinding[];
  actions: ReadingConversationActionBinding[];
  /**
   * @minItems 1
   */
  limitations: string[];
}
export interface ReadingConversationActionBinding {
  observationId: string;
  actionId: string;
  /**
   * @minItems 1
   */
  messageIds: string[];
}
export interface AiContext {
  /**
   * @minItems 1
   */
  uses: {
    model: string | null;
    reasoningEffort: string | null;
    sourceKind: 'host_metadata' | 'user_statement' | 'unknown';
    source: SourceReference;
    scope: string;
  }[];
}
