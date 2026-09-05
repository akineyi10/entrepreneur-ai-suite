import { useMemo, useState, type ReactNode } from "react";
import { Plus, Search, Trash2, Pencil } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useDefenseAudit,
  useDefenseMutations,
  useDefenseRecords,
  str,
  type DefenseRecord,
  type DefenseTable,
} from "@/lib/queries/defense";
import type { ColumnConfig, FieldConfig } from "@/lib/defense/config";
import {
  DetailRow,
  EmptyState,
  ErrorState,
  LoadingRows,
  StatusPill,
} from "./primitives";

export interface WorkbenchConfig {
  table: DefenseTable;
  /** Human label used in the audit trail, e.g. "risk". */
  entityLabel: string;
  singular: string;
  plural: string;
  columns: ColumnConfig[];
  fields: FieldConfig[];
  filters?: { name: string; label: string; options: readonly string[] }[];
  searchKeys: string[];
  defaults?: Record<string, unknown>;
  emptyTitle: string;
  emptyDescription: string;
  /** Extra content rendered at the top of the detail panel. */
  renderDetailExtra?: (record: DefenseRecord) => ReactNode;
  /** Extra content rendered above the table. */
  toolbarExtra?: ReactNode;
  /** Adapt values before saving (e.g. blank date -> null). */
  transform?: (values: Record<string, unknown>) => Record<string, unknown>;
}

function initialValues(fields: FieldConfig[], defaults?: Record<string, unknown>) {
  const values: Record<string, unknown> = { ...defaults };
  for (const field of fields) {
    if (values[field.name] !== undefined) continue;
    if (field.kind === "checkbox") values[field.name] = false;
    else if (field.kind === "select")
      values[field.name] = field.choices?.[0]?.value ?? field.options?.[0] ?? "";
    else values[field.name] = "";
  }
  return values;
}

function normalise(values: Record<string, unknown>, fields: FieldConfig[]) {
  const output: Record<string, unknown> = {};
  for (const field of fields) {
    if (field.readOnly) continue;
    const raw = values[field.name];
    if (field.kind === "date") output[field.name] = raw ? String(raw) : null;
    else if (field.kind === "number") output[field.name] = raw === "" ? null : Number(raw);
    else if (field.kind === "checkbox") output[field.name] = raw === true;
    else output[field.name] = typeof raw === "string" ? raw.trim() : (raw ?? "");
  }
  return output;
}

export function RecordForm({
  fields,
  values,
  onChange,
  idPrefix,
}: {
  fields: FieldConfig[];
  values: Record<string, unknown>;
  onChange: (name: string, value: unknown) => void;
  idPrefix: string;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((field) => {
        const id = `${idPrefix}-${field.name}`;
        const value = values[field.name];
        const wide = field.kind === "textarea";
        return (
          <div key={field.name} className={wide ? "space-y-1.5 sm:col-span-2" : "space-y-1.5"}>
            {field.kind !== "checkbox" && (
              <Label htmlFor={id}>
                {field.label}
                {field.required && <span aria-hidden="true"> *</span>}
              </Label>
            )}
            {field.kind === "textarea" ? (
              <Textarea
                id={id}
                value={String(value ?? "")}
                required={field.required}
                maxLength={8000}
                rows={4}
                onChange={(event) => onChange(field.name, event.target.value)}
              />
            ) : field.kind === "select" ? (
              <Select
                value={String(value ?? "")}
                onValueChange={(next) => onChange(field.name, next)}
              >
                <SelectTrigger id={id}>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {(field.choices ??
                    (field.options ?? []).map((option) => ({ value: option, label: option }))).map(
                    (option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            ) : field.kind === "checkbox" ? (
              <label className="flex min-h-11 items-center gap-2 text-sm text-ink" htmlFor={id}>
                <Checkbox
                  id={id}
                  checked={value === true}
                  onCheckedChange={(checked) => onChange(field.name, checked === true)}
                />
                {field.label}
              </label>
            ) : (
              <Input
                id={id}
                type={field.kind === "date" ? "date" : field.kind === "number" ? "number" : "text"}
                value={String(value ?? "")}
                required={field.required}
                maxLength={field.kind === "text" ? 300 : undefined}
                onChange={(event) => onChange(field.name, event.target.value)}
              />
            )}
            {field.help && <p className="text-xs text-muted-foreground">{field.help}</p>}
          </div>
        );
      })}
    </div>
  );
}

export function RecordWorkbench({ config }: { config: WorkbenchConfig }) {
  const records = useDefenseRecords(config.table);
  const { create, update, remove, canWrite } = useDefenseMutations(
    config.table,
    config.entityLabel,
  );

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [sortKey, setSortKey] = useState(config.columns[0]?.name ?? "created_at");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [editing, setEditing] = useState<DefenseRecord | null>(null);
  const [creating, setCreating] = useState(false);
  const [detail, setDetail] = useState<DefenseRecord | null>(null);
  const [pendingDelete, setPendingDelete] = useState<DefenseRecord | null>(null);
  const [values, setValues] = useState<Record<string, unknown>>(() =>
    initialValues(config.fields, config.defaults),
  );

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    let list = records.data ?? [];
    if (term) {
      list = list.filter((record) =>
        config.searchKeys.some((key) => str(record, key).toLowerCase().includes(term)),
      );
    }
    for (const [key, value] of Object.entries(filters)) {
      if (!value || value === "__all") continue;
      list = list.filter((record) => str(record, key) === value);
    }
    return [...list].sort((a, b) => {
      const left = str(a, sortKey).toLowerCase();
      const right = str(b, sortKey).toLowerCase();
      if (left === right) return 0;
      return sortDir === "asc" ? (left > right ? 1 : -1) : left > right ? -1 : 1;
    });
  }, [records.data, search, filters, sortKey, sortDir, config.searchKeys]);

  const openCreate = () => {
    setValues(initialValues(config.fields, config.defaults));
    setEditing(null);
    setCreating(true);
  };

  const openEdit = (record: DefenseRecord) => {
    const next: Record<string, unknown> = {};
    for (const field of config.fields) {
      const raw = record[field.name];
      next[field.name] = field.kind === "checkbox" ? raw === true : (raw ?? "");
    }
    setValues(next);
    setEditing(record);
    setCreating(true);
  };

  const submit = () => {
    const payload = normalise(values, config.fields);
    const final = config.transform ? config.transform(payload) : payload;
    const action = editing
      ? update.mutateAsync({ id: editing.id, values: final })
      : create.mutateAsync(final);
    void action
      .then(() => {
        toast.success(editing ? `${config.singular} updated` : `${config.singular} added`);
        setCreating(false);
        setEditing(null);
      })
      .catch((error: Error) => toast.error(error.message));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-52 flex-1 space-y-1.5">
          <Label htmlFor={`${config.table}-search`}>Search</Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id={`${config.table}-search`}
              value={search}
              placeholder={`Search ${config.plural.toLowerCase()}`}
              className="pl-9"
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        {(config.filters ?? []).map((filter) => (
          <div key={filter.name} className="w-44 space-y-1.5">
            <Label htmlFor={`${config.table}-${filter.name}`}>{filter.label}</Label>
            <Select
              value={filters[filter.name] ?? "__all"}
              onValueChange={(value) =>
                setFilters((prev) => ({ ...prev, [filter.name]: value }))
              }
            >
              <SelectTrigger id={`${config.table}-${filter.name}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all">All</SelectItem>
                {filter.options.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}

        <div className="w-44 space-y-1.5">
          <Label htmlFor={`${config.table}-sort`}>Sort by</Label>
          <Select
            value={`${sortKey}:${sortDir}`}
            onValueChange={(value) => {
              const [key, dir] = value.split(":");
              setSortKey(key ?? "created_at");
              setSortDir(dir === "desc" ? "desc" : "asc");
            }}
          >
            <SelectTrigger id={`${config.table}-sort`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {config.columns.flatMap((column) => [
                <SelectItem key={`${column.name}-asc`} value={`${column.name}:asc`}>
                  {column.label} (A–Z)
                </SelectItem>,
                <SelectItem key={`${column.name}-desc`} value={`${column.name}:desc`}>
                  {column.label} (Z–A)
                </SelectItem>,
              ])}
            </SelectContent>
          </Select>
        </div>

        {canWrite && (
          <Button className="rounded-xl" onClick={openCreate}>
            <Plus className="size-4" aria-hidden="true" />
            Add {config.singular.toLowerCase()}
          </Button>
        )}
      </div>

      {config.toolbarExtra}

      {records.isLoading ? (
        <LoadingRows />
      ) : records.error ? (
        <ErrorState message={`We could not load ${config.plural.toLowerCase()}. Refresh and try again.`} />
      ) : rows.length === 0 ? (
        <EmptyState
          title={(records.data ?? []).length ? "No matches" : config.emptyTitle}
          description={
            (records.data ?? []).length
              ? "No records match your search or filters. Clear them to see everything."
              : config.emptyDescription
          }
          action={
            canWrite && !(records.data ?? []).length ? (
              <Button className="rounded-xl" onClick={openCreate}>
                Add {config.singular.toLowerCase()}
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-background">
          <table className="w-full min-w-3xl text-left text-sm">
            <caption className="sr-only">
              {config.plural}: {rows.length} record{rows.length === 1 ? "" : "s"}
            </caption>
            <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                {config.columns.map((column) => (
                  <th
                    key={column.name}
                    scope="col"
                    className={`px-4 py-3 font-medium ${column.secondary ? "hidden lg:table-cell" : ""}`}
                  >
                    {column.label}
                  </th>
                ))}
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((record) => (
                <tr key={record.id} className="border-b border-border last:border-0">
                  {config.columns.map((column, index) => (
                    <td
                      key={column.name}
                      className={`px-4 py-3 align-top ${column.secondary ? "hidden lg:table-cell" : ""}`}
                    >
                      {column.pill ? (
                        <StatusPill value={str(record, column.name)} />
                      ) : index === 0 ? (
                        <button
                          type="button"
                          className="text-left font-medium text-ink underline-offset-2 hover:underline focus-visible:underline"
                          onClick={() => setDetail(record)}
                        >
                          {str(record, column.name) || "Untitled"}
                        </button>
                      ) : (
                        <span className="text-muted-foreground">
                          {(column.lookup
                            ? (column.lookup[str(record, column.name)] ?? "")
                            : str(record, column.name)) || "—"}
                        </span>
                      )}
                    </td>
                  ))}
                  <td className="px-4 py-3 text-right align-top">
                    <div className="inline-flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDetail(record)}
                        aria-label={`View ${str(record, config.columns[0]?.name ?? "id")}`}
                      >
                        View
                      </Button>
                      {canWrite && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="min-h-9 min-w-9"
                            onClick={() => openEdit(record)}
                            aria-label={`Edit ${str(record, config.columns[0]?.name ?? "id")}`}
                          >
                            <Pencil className="size-4" aria-hidden="true" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="min-h-9 min-w-9 text-destructive"
                            onClick={() => setPendingDelete(record)}
                            aria-label={`Delete ${str(record, config.columns[0]?.name ?? "id")}`}
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={creating} onOpenChange={(open) => !open && setCreating(false)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editing ? `Edit ${config.singular.toLowerCase()}` : `New ${config.singular.toLowerCase()}`}
            </DialogTitle>
            <DialogDescription>
              Recorded facts only. Anything produced with AI assistance stays marked until a person
              verifies it.
            </DialogDescription>
          </DialogHeader>
          <form
            className="space-y-5"
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            <RecordForm
              fields={config.fields}
              values={values}
              idPrefix={config.table}
              onChange={(name, value) => setValues((prev) => ({ ...prev, [name]: value }))}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                className="rounded-xl"
                onClick={() => setCreating(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="rounded-xl"
                disabled={create.isPending || update.isPending}
              >
                {create.isPending || update.isPending ? "Saving…" : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(pendingDelete)} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this {config.singular.toLowerCase()}?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the record. The deletion is written to the audit trail.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!pendingDelete) return;
                void remove
                  .mutateAsync(pendingDelete)
                  .then(() => toast.success(`${config.singular} deleted`))
                  .catch((error: Error) => toast.error(error.message));
                setPendingDelete(null);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <RecordDetail
        config={config}
        record={detail}
        onClose={() => setDetail(null)}
        onEdit={(record) => {
          setDetail(null);
          openEdit(record);
        }}
        canWrite={canWrite}
      />
    </div>
  );
}

function RecordDetail({
  config,
  record,
  onClose,
  onEdit,
  canWrite,
}: {
  config: WorkbenchConfig;
  record: DefenseRecord | null;
  onClose: () => void;
  onEdit: (record: DefenseRecord) => void;
  canWrite: boolean;
}) {
  const audit = useDefenseAudit(config.entityLabel, record?.id);

  return (
    <Sheet open={Boolean(record)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader className="border-b border-border px-5 py-4 text-left">
          <SheetTitle className="text-base">
            {record ? str(record, config.columns[0]?.name ?? "id") || config.singular : config.singular}
          </SheetTitle>
        </SheetHeader>
        {record && (
          <div className="space-y-6 px-5 py-5">
            {config.renderDetailExtra?.(record)}
            <dl>
              {config.fields.map((field) => (
                <DetailRow key={field.name} label={field.label}>
                  {field.kind === "checkbox"
                    ? record[field.name] === true
                      ? "Yes"
                      : "No"
                    : field.kind === "select"
                      ? field.choices
                        ? (field.choices.find((c) => c.value === str(record, field.name))?.label ??
                          "—")
                        : <StatusPill value={str(record, field.name)} />
                      : str(record, field.name)}
                </DetailRow>
              ))}
              <DetailRow label="Created">
                {new Date(str(record, "created_at")).toLocaleString()}
              </DetailRow>
              <DetailRow label="Last updated">
                {new Date(str(record, "updated_at")).toLocaleString()}
              </DetailRow>
            </dl>

            <section>
              <h3 className="text-sm font-semibold text-ink">History</h3>
              {audit.isLoading ? (
                <LoadingRows rows={2} />
              ) : (audit.data ?? []).length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">No recorded activity yet.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {(audit.data ?? []).map((event) => (
                    <li key={event.id} className="rounded-xl border border-border px-3 py-2 text-sm">
                      <p className="font-medium text-ink">{str(event, "action")}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(str(event, "created_at")).toLocaleString()}
                        {str(event, "detail") ? ` — ${str(event, "detail")}` : ""}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {canWrite && (
              <Button className="rounded-xl" onClick={() => onEdit(record)}>
                Edit {config.singular.toLowerCase()}
              </Button>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
