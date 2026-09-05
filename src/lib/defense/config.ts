/**
 * AI Defense — shared vocabulary and module configuration.
 *
 * AI Defense is a vertical inside AI Business Hub. It contains exactly eight
 * components; nothing here should grow beyond them.
 */

export type FieldKind = "text" | "textarea" | "select" | "date" | "checkbox" | "number";

export interface FieldConfig {
  name: string;
  label: string;
  kind: FieldKind;
  options?: readonly string[];
  /** Value/label pairs, used when the stored value is an id. */
  choices?: { value: string; label: string }[];
  required?: boolean;
  help?: string;
  /** Not editable by the user (system-managed). */
  readOnly?: boolean;
}

export interface ColumnConfig {
  name: string;
  label: string;
  /** Render as a coloured status pill. */
  pill?: boolean;
  /** Hide below the `lg` breakpoint. */
  secondary?: boolean;
  /** Translate stored ids into readable labels. */
  lookup?: Record<string, string>;
}


export const SEVERITIES = ["Critical", "High", "Medium", "Low"] as const;
export const RISK_CATEGORIES = [
  "Model risk",
  "Data privacy",
  "Security",
  "Third-party / vendor",
  "Operational",
  "Regulatory",
  "Safety & misuse",
] as const;
export const LIKELIHOODS = ["Rare", "Unlikely", "Possible", "Likely", "Almost certain"] as const;
export const IMPACTS = ["Negligible", "Minor", "Moderate", "Major", "Severe"] as const;
export const ASSESSMENT_STATUSES = [
  "Draft",
  "In assessment",
  "Awaiting review",
  "Accepted",
  "Mitigating",
  "Closed",
] as const;
export const FINDING_STATUSES = [
  "Open",
  "Triaged",
  "In remediation",
  "Awaiting verification",
  "Resolved",
  "Risk accepted",
] as const;
export const DETECTION_SOURCES = [
  "Manual review",
  "Vulnerability scan",
  "Log monitoring",
  "Penetration test report",
  "Vendor advisory",
  "Incident report",
  "Audit",
] as const;
export const CONTROL_STATUSES = [
  "Not assessed",
  "Not implemented",
  "Partially implemented",
  "Implemented",
  "Not applicable",
] as const;
export const GAP_STATUSES = ["Unknown", "No gap", "Gap identified", "Gap remediating"] as const;
export const REMEDIATION_STATUSES = ["Not started", "In progress", "Blocked", "Complete"] as const;
export const EVIDENCE_TYPES = [
  "Policy",
  "Procedure",
  "System record",
  "Screenshot",
  "Report",
  "Certificate",
  "Training record",
  "Contract",
] as const;
export const VERIFICATION_STATUSES = [
  "Unverified",
  "Under review",
  "Verified",
  "Rejected",
  "Expired",
] as const;
export const OPPORTUNITY_STATUSES = [
  "Reviewing",
  "Qualified",
  "Bid / no-bid pending",
  "Bidding",
  "Submitted",
  "Won",
  "Lost",
  "Declined",
] as const;
export const FIT_ASSESSMENTS = ["Unassessed", "Strong fit", "Possible fit", "Poor fit"] as const;
export const RFP_STATUSES = ["Draft", "Analysed", "In proposal", "Submitted", "Archived"] as const;
export const REVIEW_STATUSES = [
  "Awaiting human review",
  "Reviewed — accepted",
  "Reviewed — needs work",
] as const;
export const INTEL_CATEGORIES = [
  "Cyber threat",
  "Vulnerability advisory",
  "Policy / regulation",
  "Sector alert",
  "Supply chain",
] as const;
export const INTEL_STATUSES = ["New", "Assessed", "Action taken", "Monitoring", "Archived"] as const;
export const ENVIRONMENTS = ["Production", "Staging", "Pilot", "Retired"] as const;
export const SENSITIVITIES = [
  "Public",
  "Internal",
  "Confidential",
  "Controlled Unclassified Information (CUI)",
] as const;

/** Maps any status-like string to a visual tone. */
export type Tone = "good" | "attention" | "high" | "critical" | "neutral";

const TONE_MAP: Record<string, Tone> = {
  // severities
  Critical: "critical",
  High: "high",
  Medium: "attention",
  Low: "good",
  // generic states
  Good: "good",
  Attention: "attention",
  "High Risk": "high",
  Resolved: "good",
  Complete: "good",
  Verified: "good",
  Implemented: "good",
  "No gap": "good",
  Closed: "good",
  Won: "good",
  "Strong fit": "good",
  "Reviewed — accepted": "good",
  "Action taken": "good",
  Open: "attention",
  Triaged: "attention",
  "In remediation": "attention",
  "In progress": "attention",
  "Under review": "attention",
  "Partially implemented": "attention",
  "Gap remediating": "attention",
  "Awaiting verification": "attention",
  "Awaiting human review": "attention",
  "Awaiting review": "attention",
  "Bid / no-bid pending": "attention",
  "Possible fit": "attention",
  Assessed: "attention",
  Monitoring: "attention",
  "Not implemented": "high",
  "Gap identified": "high",
  Blocked: "high",
  Rejected: "high",
  Expired: "critical",
  "Poor fit": "neutral",
  Lost: "neutral",
  Declined: "neutral",
  Archived: "neutral",
  "Not assessed": "neutral",
  Unknown: "neutral",
  Unverified: "neutral",
  Unassessed: "neutral",
  "Not started": "neutral",
  Draft: "neutral",
  New: "attention",
};

export function toneFor(value: string | null | undefined): Tone {
  if (!value) return "neutral";
  return TONE_MAP[value] ?? "neutral";
}

export const DEFENSE_MODULES = [
  { slug: "risk", title: "AI Security & Risk", to: "/defense/risk" },
  { slug: "threats", title: "Threat Monitoring", to: "/defense/threats" },
  { slug: "compliance", title: "Compliance Management", to: "/defense/compliance" },
  { slug: "evidence", title: "Evidence Vault", to: "/defense/evidence" },
  { slug: "opportunities", title: "Contract Intelligence", to: "/defense/opportunities" },
  { slug: "rfp", title: "Proposal & RFP Analysis", to: "/defense/rfp" },
  { slug: "intel", title: "Mission & Threat Intel", to: "/defense/intel" },
  { slug: "executive", title: "Executive Readiness", to: "/defense/executive" },
] as const;
