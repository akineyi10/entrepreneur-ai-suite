import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

/**
 * The AI Defense tables are addressed dynamically by the shared workbench, so
 * this layer uses an untyped client handle. Every call is still constrained by
 * row-level security: users only ever reach rows in an organisation they belong to.
 */
const db = supabase as unknown as SupabaseClient;

export type DefenseRecord = Record<string, unknown> & { id: string };

export type DefenseTable =
  | "defense_ai_systems"
  | "defense_risks"
  | "defense_findings"
  | "defense_frameworks"
  | "defense_controls"
  | "defense_evidence"
  | "defense_opportunities"
  | "defense_rfp_analyses"
  | "defense_intel";

export interface DefenseOrg {
  id: string;
  name: string;
  sector: string;
}

export type DefenseRole = "owner" | "admin" | "analyst" | "viewer";

export function str(record: DefenseRecord | null | undefined, key: string): string {
  const value = record?.[key];
  if (value === null || value === undefined) return "";
  return String(value);
}

export function num(record: DefenseRecord | null | undefined, key: string): number {
  const value = Number(record?.[key]);
  return Number.isFinite(value) ? value : 0;
}

export function bool(record: DefenseRecord | null | undefined, key: string): boolean {
  return record?.[key] === true;
}

/* ------------------------------------------------------------ organisation */

interface MembershipRow {
  org_id: string;
  role: DefenseRole;
  defense_orgs: DefenseOrg | null;
}

export function useDefenseOrg() {
  const { userId, profile, displayName } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["defense-org", userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const { data, error } = await db
        .from("defense_members")
        .select("org_id, role, defense_orgs(id, name, sector)")
        .order("created_at", { ascending: true })
        .limit(1);
      if (error) throw error;
      const row = (data?.[0] ?? null) as MembershipRow | null;
      if (!row?.defense_orgs) return null;
      return { org: row.defense_orgs, role: row.role };
    },
  });

  const createOrg = useMutation({
    mutationFn: async (name: string) => {
      if (!userId) throw new Error("You need to be signed in.");
      const { data, error } = await db
        .from("defense_orgs")
        .insert({ name: name.trim() || "My organisation", created_by: userId })
        .select("id, name, sector")
        .single();
      if (error) throw error;
      const org = data as DefenseOrg;
      const { error: memberError } = await db
        .from("defense_members")
        .insert({ org_id: org.id, user_id: userId, role: "owner" });
      if (memberError) throw memberError;
      return org;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["defense-org"] }),
  });

  const role = query.data?.role ?? null;

  return {
    org: query.data?.org ?? null,
    orgId: query.data?.org.id ?? null,
    role,
    canWrite: role === "owner" || role === "admin" || role === "analyst",
    loading: query.isLoading,
    error: query.error as Error | null,
    createOrg,
    suggestedName:
      profile?.business_name?.trim() || `${displayName}'s organisation`,
  };
}

/* ------------------------------------------------------------------ audit */

export async function logDefenseEvent(input: {
  orgId: string;
  actorId: string;
  entity: string;
  entityId?: string | null;
  action: string;
  detail?: string;
}) {
  await db.from("defense_audit_events").insert({
    org_id: input.orgId,
    actor_id: input.actorId,
    entity: input.entity,
    entity_id: input.entityId ?? null,
    action: input.action,
    detail: input.detail ?? "",
  });
}

export function useDefenseAudit(entity?: string, entityId?: string) {
  const { orgId } = useDefenseOrg();
  return useQuery({
    queryKey: ["defense-audit", orgId, entity ?? "all", entityId ?? "all"],
    enabled: Boolean(orgId),
    queryFn: async (): Promise<DefenseRecord[]> => {
      let request = db
        .from("defense_audit_events")
        .select("id, entity, entity_id, action, detail, created_at, actor_id")
        .eq("org_id", orgId!)
        .order("created_at", { ascending: false })
        .limit(100);
      if (entity) request = request.eq("entity", entity);
      if (entityId) request = request.eq("entity_id", entityId);
      const { data, error } = await request;
      if (error) throw error;
      return (data ?? []) as DefenseRecord[];
    },
  });
}

/* ------------------------------------------------------------------ CRUD */

export function useDefenseRecords(table: DefenseTable, select = "*") {
  const { orgId } = useDefenseOrg();
  return useQuery({
    queryKey: ["defense", table, orgId],
    enabled: Boolean(orgId),
    queryFn: async (): Promise<DefenseRecord[]> => {
      const { data, error } = await db
        .from(table)
        .select(select)
        .eq("org_id", orgId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as DefenseRecord[];
    },
  });
}

export function useDefenseMutations(table: DefenseTable, entityLabel: string) {
  const { orgId, canWrite } = useDefenseOrg();
  const { userId } = useAuth();
  const queryClient = useQueryClient();

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["defense", table] });
    void queryClient.invalidateQueries({ queryKey: ["defense-audit"] });
    void queryClient.invalidateQueries({ queryKey: ["defense-summary"] });
  };

  const guard = () => {
    if (!orgId || !userId) throw new Error("You need to be signed in.");
    if (!canWrite) throw new Error("Your role is read-only for this workspace.");
  };

  const create = useMutation({
    mutationFn: async (values: Record<string, unknown>) => {
      guard();
      const { data, error } = await db
        .from(table)
        .insert({ ...values, org_id: orgId, created_by: userId })
        .select("*")
        .single();
      if (error) throw error;
      const row = data as DefenseRecord;
      await logDefenseEvent({
        orgId: orgId!,
        actorId: userId!,
        entity: entityLabel,
        entityId: row.id,
        action: "created",
        detail: str(row, "title") || str(row, "name"),
      });
      return row;
    },
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: async ({ id, values }: { id: string; values: Record<string, unknown> }) => {
      guard();
      const { data, error } = await db
        .from(table)
        .update(values)
        .eq("id", id)
        .eq("org_id", orgId!)
        .select("*")
        .single();
      if (error) throw error;
      const row = data as DefenseRecord;
      await logDefenseEvent({
        orgId: orgId!,
        actorId: userId!,
        entity: entityLabel,
        entityId: id,
        action: "updated",
        detail: Object.keys(values).join(", "),
      });
      return row;
    },
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: async (record: DefenseRecord) => {
      guard();
      const { error } = await db.from(table).delete().eq("id", record.id).eq("org_id", orgId!);
      if (error) throw error;
      await logDefenseEvent({
        orgId: orgId!,
        actorId: userId!,
        entity: entityLabel,
        entityId: record.id,
        action: "deleted",
        detail: str(record, "title") || str(record, "name"),
      });
      return record.id;
    },
    onSuccess: invalidate,
  });

  return { create, update, remove, canWrite };
}

/* --------------------------------------------------------------- summary */

export interface DefenseSummary {
  risks: DefenseRecord[];
  findings: DefenseRecord[];
  controls: DefenseRecord[];
  evidence: DefenseRecord[];
  opportunities: DefenseRecord[];
  analyses: DefenseRecord[];
  intel: DefenseRecord[];
  systems: DefenseRecord[];
}

const EMPTY_SUMMARY: DefenseSummary = {
  risks: [],
  findings: [],
  controls: [],
  evidence: [],
  opportunities: [],
  analyses: [],
  intel: [],
  systems: [],
};

/** One round trip per module — used by both dashboards so scores share a basis. */
export function useDefenseSummary() {
  const { orgId } = useDefenseOrg();
  const query = useQuery({
    queryKey: ["defense-summary", orgId],
    enabled: Boolean(orgId),
    queryFn: async (): Promise<DefenseSummary> => {
      const tables: [keyof DefenseSummary, DefenseTable, string][] = [
        ["risks", "defense_risks", "id, title, severity, assessment_status, verified, review_date, risk_owner"],
        ["findings", "defense_findings", "id, title, severity, status, due_date, assigned_to, detected_on"],
        ["controls", "defense_controls", "id, title, control_ref, control_status, gap_status, remediation_status, review_date"],
        ["evidence", "defense_evidence", "id, title, verification_status, review_date, expires_on"],
        ["opportunities", "defense_opportunities", "id, title, agency, status, response_deadline, fit_assessment, tracked, is_demo"],
        ["analyses", "defense_rfp_analyses", "id, title, status, review_status, updated_at"],
        ["intel", "defense_intel", "id, title, severity, status, published_on, is_demo"],
        ["systems", "defense_ai_systems", "id, name, status"],
      ];
      const results = await Promise.all(
        tables.map(([, table, select]) =>
          db.from(table).select(select).eq("org_id", orgId!).limit(1000),
        ),
      );
      const summary: DefenseSummary = { ...EMPTY_SUMMARY };
      results.forEach((result, index) => {
        if (result.error) throw result.error;
        const key = tables[index]![0];
        summary[key] = (result.data ?? []) as unknown as DefenseRecord[];
      });
      return summary;
    },
  });

  return { summary: query.data ?? EMPTY_SUMMARY, isLoading: query.isLoading, error: query.error as Error | null };
}
