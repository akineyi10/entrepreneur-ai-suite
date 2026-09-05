import type { DefenseSummary } from "@/lib/queries/defense";
import { str } from "@/lib/queries/defense";

/**
 * Readiness scoring. Every component score is derived only from records stored
 * in the workspace, and each one carries the basis text shown in the UI so no
 * number is presented without its methodology.
 */

export interface ReadinessComponent {
  key: string;
  label: string;
  /** 0-100, or null when there is no data to score. */
  score: number | null;
  basis: string;
  state: "Good" | "Attention" | "High Risk" | "Critical" | "No data";
  to: string;
}

export interface ReadinessResult {
  overall: number | null;
  components: ReadinessComponent[];
  method: string;
  scored: number;
}

function stateFor(score: number | null): ReadinessComponent["state"] {
  if (score === null) return "No data";
  if (score >= 85) return "Good";
  if (score >= 65) return "Attention";
  if (score >= 40) return "High Risk";
  return "Critical";
}

function pct(part: number, total: number) {
  if (total === 0) return null;
  return Math.round((part / total) * 100);
}

function isOverdue(value: string) {
  if (!value) return false;
  return new Date(value).getTime() < Date.now();
}

export function computeReadiness(summary: DefenseSummary): ReadinessResult {
  const components: ReadinessComponent[] = [];

  // 1. AI security & risk — share of risks that are not open Critical/High and have been verified.
  const risks = summary.risks;
  const openSevere = risks.filter(
    (r) =>
      ["Critical", "High"].includes(str(r, "severity")) &&
      !["Closed", "Accepted"].includes(str(r, "assessment_status")),
  ).length;
  components.push({
    key: "risk",
    label: "AI security & risk",
    score: pct(risks.length - openSevere, risks.length),
    basis: risks.length
      ? `${risks.length - openSevere} of ${risks.length} registered risks are not open high or critical severity.`
      : "No AI risks registered yet.",
    state: stateFor(pct(risks.length - openSevere, risks.length)),
    to: "/defense/risk",
  });

  // 2. Cybersecurity findings — share of findings closed or not overdue.
  const findings = summary.findings;
  const badFindings = findings.filter(
    (f) =>
      !["Resolved", "Risk accepted"].includes(str(f, "status")) &&
      (["Critical", "High"].includes(str(f, "severity")) || isOverdue(str(f, "due_date"))),
  ).length;
  components.push({
    key: "threats",
    label: "Cybersecurity findings",
    score: pct(findings.length - badFindings, findings.length),
    basis: findings.length
      ? `${badFindings} of ${findings.length} findings are open high/critical or past their due date.`
      : "No cybersecurity findings recorded yet.",
    state: stateFor(pct(findings.length - badFindings, findings.length)),
    to: "/defense/threats",
  });

  // 3. Compliance — share of controls marked implemented or not applicable.
  const controls = summary.controls;
  const satisfied = controls.filter((c) =>
    ["Implemented", "Not applicable"].includes(str(c, "control_status")),
  ).length;
  components.push({
    key: "compliance",
    label: "Compliance controls",
    score: pct(satisfied, controls.length),
    basis: controls.length
      ? `${satisfied} of ${controls.length} controls are marked implemented or not applicable. Self-assessed status only — not an attestation of compliance.`
      : "No frameworks or controls configured yet.",
    state: stateFor(pct(satisfied, controls.length)),
    to: "/defense/compliance",
  });

  // 4. Evidence — share verified and not expired/overdue for review.
  const evidence = summary.evidence;
  const healthyEvidence = evidence.filter(
    (e) =>
      str(e, "verification_status") === "Verified" &&
      !isOverdue(str(e, "expires_on")) &&
      !isOverdue(str(e, "review_date")),
  ).length;
  components.push({
    key: "evidence",
    label: "Evidence freshness",
    score: pct(healthyEvidence, evidence.length),
    basis: evidence.length
      ? `${healthyEvidence} of ${evidence.length} evidence records are verified and inside their review and expiry dates.`
      : "No evidence records stored yet.",
    state: stateFor(pct(healthyEvidence, evidence.length)),
    to: "/defense/evidence",
  });

  // 5. Opportunities — share of tracked opportunities that have a fit assessment.
  const opportunities = summary.opportunities;
  const assessed = opportunities.filter((o) => str(o, "fit_assessment") !== "Unassessed").length;
  components.push({
    key: "opportunities",
    label: "Opportunity qualification",
    score: pct(assessed, opportunities.length),
    basis: opportunities.length
      ? `${assessed} of ${opportunities.length} opportunities have a recorded fit assessment.`
      : "No government opportunities captured yet.",
    state: stateFor(pct(assessed, opportunities.length)),
    to: "/defense/opportunities",
  });

  // 6. RFP analyses — share that a human has reviewed.
  const analyses = summary.analyses;
  const reviewed = analyses.filter((a) =>
    str(a, "review_status").startsWith("Reviewed"),
  ).length;
  components.push({
    key: "rfp",
    label: "Proposal analyses reviewed",
    score: pct(reviewed, analyses.length),
    basis: analyses.length
      ? `${reviewed} of ${analyses.length} RFP analyses have completed human review.`
      : "No RFP analyses saved yet.",
    state: stateFor(pct(reviewed, analyses.length)),
    to: "/defense/rfp",
  });

  // 7. Intelligence — share of items triaged out of "New".
  const intel = summary.intel;
  const triaged = intel.filter((i) => str(i, "status") !== "New").length;
  components.push({
    key: "intel",
    label: "Intelligence triage",
    score: pct(triaged, intel.length),
    basis: intel.length
      ? `${triaged} of ${intel.length} intelligence items have been triaged beyond "New".`
      : "No intelligence records captured yet.",
    state: stateFor(pct(triaged, intel.length)),
    to: "/defense/intel",
  });

  const scored = components.filter((c) => c.score !== null);
  const overall = scored.length
    ? Math.round(scored.reduce((total, c) => total + (c.score ?? 0), 0) / scored.length)
    : null;

  return {
    overall,
    components,
    scored: scored.length,
    method:
      "Overall readiness is the unweighted mean of the component scores that have data. Components with no records are excluded rather than counted as zero.",
  };
}

export interface PriorityAction {
  label: string;
  detail: string;
  to: string;
  tone: "critical" | "high" | "attention";
}

export function priorityActions(summary: DefenseSummary): PriorityAction[] {
  const actions: PriorityAction[] = [];

  const criticalRisks = summary.risks.filter(
    (r) => str(r, "severity") === "Critical" && str(r, "assessment_status") !== "Closed",
  );
  if (criticalRisks.length) {
    actions.push({
      label: `${criticalRisks.length} critical AI risk${criticalRisks.length === 1 ? "" : "s"} open`,
      detail: criticalRisks.map((r) => str(r, "title")).slice(0, 3).join("; "),
      to: "/defense/risk",
      tone: "critical",
    });
  }

  const overdueFindings = summary.findings.filter(
    (f) => isOverdue(str(f, "due_date")) && !["Resolved", "Risk accepted"].includes(str(f, "status")),
  );
  if (overdueFindings.length) {
    actions.push({
      label: `${overdueFindings.length} cybersecurity finding${overdueFindings.length === 1 ? "" : "s"} past due`,
      detail: overdueFindings.map((f) => str(f, "title")).slice(0, 3).join("; "),
      to: "/defense/threats",
      tone: "high",
    });
  }

  const gaps = summary.controls.filter((c) => str(c, "gap_status") === "Gap identified");
  if (gaps.length) {
    actions.push({
      label: `${gaps.length} compliance gap${gaps.length === 1 ? "" : "s"} identified`,
      detail: gaps.map((c) => `${str(c, "control_ref")} ${str(c, "title")}`).slice(0, 3).join("; "),
      to: "/defense/compliance",
      tone: "high",
    });
  }

  const expiring = summary.evidence.filter(
    (e) => isOverdue(str(e, "expires_on")) || isOverdue(str(e, "review_date")),
  );
  if (expiring.length) {
    actions.push({
      label: `${expiring.length} evidence record${expiring.length === 1 ? "" : "s"} need review`,
      detail: expiring.map((e) => str(e, "title")).slice(0, 3).join("; "),
      to: "/defense/evidence",
      tone: "attention",
    });
  }

  const soon = summary.opportunities.filter((o) => {
    const deadline = str(o, "response_deadline");
    if (!deadline) return false;
    const days = (new Date(deadline).getTime() - Date.now()) / 86_400_000;
    return days >= 0 && days <= 14;
  });
  if (soon.length) {
    actions.push({
      label: `${soon.length} opportunit${soon.length === 1 ? "y" : "ies"} close within 14 days`,
      detail: soon.map((o) => str(o, "title")).slice(0, 3).join("; "),
      to: "/defense/opportunities",
      tone: "attention",
    });
  }

  const unreviewed = summary.analyses.filter(
    (a) => str(a, "review_status") === "Awaiting human review",
  );
  if (unreviewed.length) {
    actions.push({
      label: `${unreviewed.length} RFP analys${unreviewed.length === 1 ? "is" : "es"} awaiting human review`,
      detail: unreviewed.map((a) => str(a, "title")).slice(0, 3).join("; "),
      to: "/defense/rfp",
      tone: "attention",
    });
  }

  const newIntel = summary.intel.filter(
    (i) => str(i, "status") === "New" && ["Critical", "High"].includes(str(i, "severity")),
  );
  if (newIntel.length) {
    actions.push({
      label: `${newIntel.length} high-severity intelligence item${newIntel.length === 1 ? "" : "s"} untriaged`,
      detail: newIntel.map((i) => str(i, "title")).slice(0, 3).join("; "),
      to: "/defense/intel",
      tone: "high",
    });
  }

  return actions;
}
