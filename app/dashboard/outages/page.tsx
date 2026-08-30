"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiGet, apiSend, errorMessage } from "@/lib/api";
import {
  formatDateTime,
  formatHoursShort,
  hoursBetween,
  humanize,
  relativeTime,
  toDateTimeLocalValue,
} from "@/lib/utils";
import LiveDuration from "@/components/LiveDuration";
import PageHeader from "@/components/PageHeader";
import StageBars from "@/components/StageBars";
import Collapse from "@/components/ui/Collapse";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EmptyState from "@/components/ui/EmptyState";
import FormError from "@/components/ui/FormError";
import { IconBolt, IconClose, IconPlus, IconTrash } from "@/components/ui/Icons";
import { SkeletonRows } from "@/components/ui/Skeleton";
import Spinner from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";

type Outage = {
  id: string;
  cause: string;
  stage: number | null;
  startTime: string;
  endTime: string | null;
  notes: string | null;
};

const causeFilters = [
  { value: "all", label: "All" },
  { value: "load_shedding", label: "Load shedding" },
  { value: "fault", label: "Fault" },
  { value: "planned_maintenance", label: "Planned" },
  { value: "other", label: "Other" },
];

export default function OutagesPage() {
  const toast = useToast();

  const [outages, setOutages] = useState<Outage[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [pendingDelete, setPendingDelete] = useState<Outage | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [cause, setCause] = useState("load_shedding");
  const [stage, setStage] = useState("");
  const [startTime, setStartTime] = useState(() => toDateTimeLocalValue());
  const [notes, setNotes] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setOutages(await apiGet<Outage[]>("/api/outages"));
    } catch (err) {
      setLoadError(errorMessage(err, "Could not load outages."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await apiSend("/api/outages", "POST", {
        cause,
        stage: stage ? Number(stage) : null,
        startTime: new Date(startTime).toISOString(),
        notes: notes || null,
      });
      setNotes("");
      setStage("");
      setStartTime(toDateTimeLocalValue());
      setShowForm(false);
      toast("Outage started — the clock is running.", "success");
      await load();
    } catch (err) {
      setError(errorMessage(err, "Could not log outage."));
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await apiSend(`/api/outages/${pendingDelete.id}`, "DELETE");
      toast("Outage deleted.", "success");
      setPendingDelete(null);
      await load();
    } catch (err) {
      toast(errorMessage(err, "Could not delete outage."), "error");
    } finally {
      setDeleting(false);
    }
  }

  const ongoing = outages.find((o) => !o.endTime);
  const visible = filter === "all" ? outages : outages.filter((o) => o.cause === filter);
  const closed = outages.filter((o) => o.endTime);
  const totalHours = closed.reduce((sum, o) => sum + hoursBetween(o.startTime, o.endTime), 0);

  // Opening the form should stamp "now", not whatever time the page was loaded.
  function toggleForm() {
    setShowForm((open) => {
      if (!open) setStartTime(toDateTimeLocalValue());
      return !open;
    });
    setError("");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Outages"
        subtitle="Every power outage, logged with duration."
        action={
          !ongoing && (
            <button className="btn-primary w-full sm:w-auto" onClick={toggleForm}>
              {showForm ? <IconClose className="h-4 w-4" /> : <IconPlus className="h-4 w-4" />}
              {showForm ? "Cancel" : "Log outage start"}
            </button>
          )
        }
      />

      {ongoing && (
        <div className="panel panel-live flex animate-fade-up flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-center gap-2 text-sm text-live">
            <span className="status-dot out" />
            An outage is in progress — close it before logging a new one.
          </span>
          <Link href={`/dashboard/outages/${ongoing.id}`} className="btn-ghost shrink-0">
            Manage it <span className="arrow">→</span>
          </Link>
        </div>
      )}

      <Collapse open={showForm}>
        <form onSubmit={handleCreate} className="panel space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="cause">
                Cause
              </label>
              <select id="cause" className="input" value={cause} onChange={(e) => setCause(e.target.value)}>
                <option value="load_shedding">Load shedding</option>
                <option value="fault">Grid fault</option>
                <option value="planned_maintenance">Planned maintenance</option>
                <option value="other">Other</option>
              </select>
            </div>

            {cause === "load_shedding" && (
              <div className="animate-fade-up">
                <label className="label" htmlFor="stage">
                  Stage (optional)
                </label>
                <select id="stage" className="input" value={stage} onChange={(e) => setStage(e.target.value)}>
                  <option value="">Unknown</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>
                      Stage {s}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="label" htmlFor="startTime">
                Started at
              </label>
              <input
                id="startTime"
                type="datetime-local"
                required
                className="input"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="label" htmlFor="notes">
                Notes (optional)
              </label>
              <textarea
                id="notes"
                className="input resize-y"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Whole block out, neighbours too"
              />
            </div>
          </div>

          {error && <FormError message={error} />}

          <button type="submit" disabled={saving} className="btn-primary">
            {saving && <Spinner />}
            {saving ? "Logging..." : "Start outage"}
          </button>
        </form>
      </Collapse>

      {/* ---------- Summary + filters ---------- */}
      {!loading && outages.length > 0 && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by cause">
            {causeFilters.map((option) => {
              const active = filter === option.value;
              return (
                <button
                  key={option.value}
                  onClick={() => setFilter(option.value)}
                  aria-pressed={active}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                    active
                      ? "border-signal bg-signal/15 text-signal"
                      : "border-grid-line text-mist-dim hover:border-grid-glow hover:text-mist"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          <p className="shrink-0 font-mono text-xs text-mist-faint">
            {closed.length} closed · {formatHoursShort(totalHours)} total
          </p>
        </div>
      )}

      {/* ---------- List ---------- */}
      {loading ? (
        <SkeletonRows count={4} />
      ) : loadError ? (
        <div className="panel p-6 text-center">
          <FormError message={loadError} />
          <button className="btn-secondary mt-4" onClick={load}>
            Try again
          </button>
        </div>
      ) : outages.length === 0 ? (
        <EmptyState
          icon={<IconBolt className="h-6 w-6" />}
          title="No outages logged yet"
          body="The next time the power goes, start the clock here — the duration runs live until you close it out."
          action={
            <button className="btn-primary" onClick={toggleForm}>
              <IconPlus className="h-4 w-4" />
              Log outage start
            </button>
          }
        />
      ) : visible.length === 0 ? (
        <div className="panel p-8 text-center text-sm text-mist-dim">
          No outages match this filter.
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((outage, i) => (
            <div
              key={outage.id}
              className="panel panel-interactive group relative animate-fade-up"
              style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}
            >
              <Link
                href={`/dashboard/outages/${outage.id}`}
                className="flex items-center justify-between gap-3 p-4 pr-12"
              >
                <div className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className={`status-dot ${outage.endTime ? "online" : "out"}`} />
                    <span className="font-medium">{humanize(outage.cause)}</span>
                    {outage.stage != null && <StageBars stage={outage.stage} animate={false} />}
                  </span>
                  <p className="mt-1 font-mono text-xs text-mist-faint">
                    {formatDateTime(outage.startTime)} · {relativeTime(outage.startTime)}
                  </p>
                  {outage.notes && (
                    <p className="mt-1 truncate text-sm text-mist-dim">{outage.notes}</p>
                  )}
                </div>

                {outage.endTime ? (
                  <span className="shrink-0 font-mono text-sm text-mist-dim transition-colors group-hover:text-signal">
                    {formatHoursShort(hoursBetween(outage.startTime, outage.endTime))}
                  </span>
                ) : (
                  <LiveDuration
                    startTime={outage.startTime}
                    className="shrink-0 text-lg text-live"
                    showGhost={false}
                  />
                )}
              </Link>

              <button
                onClick={() => setPendingDelete(outage)}
                aria-label={`Delete ${humanize(outage.cause)} outage`}
                className="icon-btn absolute right-2 top-1/2 -translate-y-1/2 opacity-0 transition-opacity hover:text-live focus-visible:opacity-100 group-hover:opacity-100"
              >
                <IconTrash className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this outage?"
        body="The outage and every zone impact recorded against it will be removed. This can't be undone."
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
