"use client";

import { useCallback, useEffect, useState } from "react";
import { apiGet, apiSend, errorMessage } from "@/lib/api";
import PageHeader from "@/components/PageHeader";
import Collapse from "@/components/ui/Collapse";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EmptyState from "@/components/ui/EmptyState";
import FormError from "@/components/ui/FormError";
import { IconClose, IconPlus, IconShield, IconTrash } from "@/components/ui/Icons";
import { SkeletonRows } from "@/components/ui/Skeleton";
import Spinner from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";

type Zone = {
  id: string;
  name: string;
  description: string | null;
  maxSafeOutageHours: number;
  priority: string;
};

const priorityBadge: Record<string, string> = {
  critical: "badge-live",
  high: "badge-signal",
  medium: "badge-neutral",
};

/** Common zone shapes, offered as one-tap starters for a brand new account. */
const presets = [
  { name: "Cold Room", hours: "2", priority: "critical" as const, description: "Stores finished product at 2-4°C; spoilage risk after the safe window." },
  { name: "Incubator Shed", hours: "3", priority: "critical" as const, description: "Eggs and chicks need stable temperature." },
  { name: "Borehole Pump", hours: "8", priority: "high" as const, description: "Irrigation and stock water." },
  { name: "Office & Packhouse", hours: "8", priority: "medium" as const, description: "Admin, scales, and packing lines." },
];

export default function ZonesPage() {
  const toast = useToast();

  const [zones, setZones] = useState<Zone[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [pendingDelete, setPendingDelete] = useState<Zone | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [maxSafeOutageHours, setMaxSafeOutageHours] = useState("");
  const [priority, setPriority] = useState<"critical" | "high" | "medium">("high");

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setZones(await apiGet<Zone[]>("/api/zones"));
    } catch (err) {
      setLoadError(errorMessage(err, "Could not load zones."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function resetForm() {
    setName("");
    setDescription("");
    setMaxSafeOutageHours("");
    setPriority("high");
    setError("");
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await apiSend("/api/zones", "POST", {
        name,
        description: description || null,
        maxSafeOutageHours: Number(maxSafeOutageHours),
        priority,
      });
      resetForm();
      setShowForm(false);
      toast(`"${name}" added to your critical zones.`, "success");
      await load();
    } catch (err) {
      setError(errorMessage(err, "Could not add the zone."));
    } finally {
      setSaving(false);
    }
  }

  function applyPreset(preset: (typeof presets)[number]) {
    setName(preset.name);
    setMaxSafeOutageHours(preset.hours);
    setPriority(preset.priority);
    setDescription(preset.description);
    setShowForm(true);
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await apiSend(`/api/zones/${pendingDelete.id}`, "DELETE");
      toast(`"${pendingDelete.name}" deleted.`, "success");
      setPendingDelete(null);
      await load();
    } catch (err) {
      toast(errorMessage(err, "Could not delete the zone."), "error");
    } finally {
      setDeleting(false);
    }
  }

  const unusedPresets = presets.filter(
    (preset) => !zones.some((zone) => zone.name.toLowerCase() === preset.name.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Critical Zones"
        subtitle="The parts of your operation that need power priority."
        action={
          <button
            className="btn-primary w-full sm:w-auto"
            onClick={() => {
              setShowForm((v) => !v);
              setError("");
            }}
          >
            {showForm ? <IconClose className="h-4 w-4" /> : <IconPlus className="h-4 w-4" />}
            {showForm ? "Cancel" : "New zone"}
          </button>
        }
      />

      <Collapse open={showForm}>
        <form onSubmit={handleCreate} className="panel space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="zoneName">
                Zone name
              </label>
              <input
                id="zoneName"
                required
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Cold Room"
              />
            </div>

            <div>
              <label className="label" htmlFor="safeHours">
                Max safe outage (hours)
              </label>
              <input
                id="safeHours"
                type="number"
                min={0.5}
                step="0.5"
                required
                className="input"
                value={maxSafeOutageHours}
                onChange={(e) => setMaxSafeOutageHours(e.target.value)}
                placeholder="e.g. 4"
              />
            </div>

            <div>
              <label className="label" htmlFor="priority">
                Priority
              </label>
              <select
                id="priority"
                className="input"
                value={priority}
                onChange={(e) => setPriority(e.target.value as typeof priority)}
              >
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="label" htmlFor="description">
                Description (optional)
              </label>
              <textarea
                id="description"
                className="input resize-y"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Stores finished product at 2-4°C; spoilage risk after safe window"
              />
            </div>
          </div>

          {error && <FormError message={error} />}

          <button type="submit" disabled={saving} className="btn-primary">
            {saving && <Spinner />}
            {saving ? "Adding..." : "Add zone"}
          </button>
        </form>
      </Collapse>

      {/* Quick starters, so a new account isn't staring at a blank form. */}
      {!loading && unusedPresets.length > 0 && !showForm && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs uppercase tracking-wide text-mist-faint">
            Quick add:
          </span>
          {unusedPresets.map((preset) => (
            <button
              key={preset.name}
              onClick={() => applyPreset(preset)}
              className="rounded-full border border-grid-line px-3 py-1 text-xs font-semibold text-mist-dim transition-all duration-200 hover:-translate-y-0.5 hover:border-signal hover:text-signal active:scale-95"
            >
              + {preset.name}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <SkeletonRows count={3} />
      ) : loadError ? (
        <div className="panel p-6 text-center">
          <FormError message={loadError} />
          <button className="btn-secondary mt-4" onClick={load}>
            Try again
          </button>
        </div>
      ) : zones.length === 0 ? (
        <EmptyState
          icon={<IconShield className="h-6 w-6" />}
          title="No critical zones defined yet"
          body="A zone is anything that suffers when the power is off, plus how long it can safely go without. Cold room, incubator shed, borehole pump."
          action={
            <button className="btn-primary" onClick={() => setShowForm(true)}>
              <IconPlus className="h-4 w-4" />
              Add your first zone
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {zones.map((zone, i) => (
            <div
              key={zone.id}
              className="panel panel-interactive group flex animate-fade-up items-center justify-between gap-3 p-4"
              style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}
            >
              <div className="min-w-0">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{zone.name}</span>
                  <span className={`badge ${priorityBadge[zone.priority] ?? "badge-neutral"}`}>
                    {zone.priority}
                  </span>
                </span>
                {zone.description && (
                  <p className="mt-1 text-sm text-mist-dim">{zone.description}</p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <span className="whitespace-nowrap font-mono text-sm text-mist-dim">
                  {zone.maxSafeOutageHours}h safe
                </span>
                <button
                  onClick={() => setPendingDelete(zone)}
                  aria-label={`Delete ${zone.name}`}
                  className="icon-btn opacity-0 transition-opacity hover:text-live focus-visible:opacity-100 group-hover:opacity-100"
                >
                  <IconTrash className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title={pendingDelete ? `Delete "${pendingDelete.name}"?` : ""}
        body="Every impact record logged against this zone will be deleted too. This can't be undone."
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
