"use client";

import { useCallback, useEffect, useState } from "react";
import { apiGet, apiSend, errorMessage } from "@/lib/api";
import { formatDate, formatDay, fromDateInputValue, toDateInputValue } from "@/lib/utils";
import PageHeader from "@/components/PageHeader";
import Collapse from "@/components/ui/Collapse";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EmptyState from "@/components/ui/EmptyState";
import FormError from "@/components/ui/FormError";
import {
  IconBattery,
  IconBolt,
  IconClose,
  IconFuel,
  IconGenerator,
  IconPlus,
  IconSolar,
  IconTrash,
} from "@/components/ui/Icons";
import { SkeletonRows } from "@/components/ui/Skeleton";
import Spinner from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";

type FuelLog = { id: string; date: string; changeLitres: number; runtimeHours: number | null };
type PowerAsset = {
  id: string;
  name: string;
  type: string;
  capacityKw: number | null;
  fuelType: string | null;
  status: string;
  lastServiceDate: string | null;
  fuelLogs: FuelLog[];
};

const statuses = [
  { value: "standby", label: "Standby", dot: "idle", text: "text-mist-dim" },
  { value: "running", label: "Running", dot: "online", text: "text-online" },
  { value: "faulty", label: "Faulty", dot: "out", text: "text-live" },
  { value: "offline", label: "Offline", dot: "out", text: "text-live" },
];

const typeIcons: Record<string, (p: { className?: string }) => JSX.Element> = {
  generator: IconGenerator,
  solar: IconSolar,
  battery: IconBattery,
  other: IconBolt,
};

export default function AssetsPage() {
  const toast = useToast();

  const [assets, setAssets] = useState<PowerAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PowerAsset | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [name, setName] = useState("");
  const [type, setType] = useState<"generator" | "solar" | "battery" | "other">("generator");
  const [capacityKw, setCapacityKw] = useState("");
  const [fuelType, setFuelType] = useState("");

  const [logTarget, setLogTarget] = useState<PowerAsset | null>(null);
  const [logDate, setLogDate] = useState(() => toDateInputValue());
  const [logAmount, setLogAmount] = useState("");
  const [logKind, setLogKind] = useState<"consumed" | "refuelled">("consumed");
  const [runtimeHours, setRuntimeHours] = useState("");
  const [logError, setLogError] = useState("");
  const [savingLog, setSavingLog] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setAssets(await apiGet<PowerAsset[]>("/api/assets"));
    } catch (err) {
      setLoadError(errorMessage(err, "Could not load power assets."));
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
      await apiSend("/api/assets", "POST", {
        name,
        type,
        capacityKw: capacityKw ? Number(capacityKw) : null,
        fuelType: fuelType || null,
      });
      setName("");
      setCapacityKw("");
      setFuelType("");
      setShowForm(false);
      toast(`"${name}" added to your power assets.`, "success");
      await load();
    } catch (err) {
      setError(errorMessage(err, "Could not add the asset."));
    } finally {
      setSaving(false);
    }
  }

  async function setStatus(asset: PowerAsset, status: string) {
    const previous = assets;
    // Optimistic: flip the badge immediately, roll back if the request fails.
    setAssets((current) => current.map((a) => (a.id === asset.id ? { ...a, status } : a)));
    setUpdatingId(asset.id);
    try {
      await apiSend(`/api/assets/${asset.id}`, "PATCH", { status });
      toast(`${asset.name} is now ${status}.`, status === "faulty" || status === "offline" ? "error" : "success");
    } catch (err) {
      setAssets(previous);
      toast(errorMessage(err, "Could not update the status."), "error");
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleLog(e: React.FormEvent) {
    e.preventDefault();
    if (!logTarget || !logAmount) return;
    setSavingLog(true);
    setLogError("");
    try {
      const amount = Math.abs(Number(logAmount));
      await apiSend(`/api/assets/${logTarget.id}/fuel`, "POST", {
        date: fromDateInputValue(logDate).toISOString(),
        changeLitres: logKind === "consumed" ? -amount : amount,
        runtimeHours: runtimeHours ? Number(runtimeHours) : null,
      });
      toast(`${amount} L ${logKind} logged for ${logTarget.name}.`, "success");
      setLogTarget(null);
      setLogAmount("");
      setRuntimeHours("");
      await load();
    } catch (err) {
      setLogError(errorMessage(err, "Could not save the fuel log."));
    } finally {
      setSavingLog(false);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await apiSend(`/api/assets/${pendingDelete.id}`, "DELETE");
      toast(`"${pendingDelete.name}" deleted.`, "success");
      setPendingDelete(null);
      await load();
    } catch (err) {
      toast(errorMessage(err, "Could not delete the asset."), "error");
    } finally {
      setDeleting(false);
    }
  }

  function openLogFor(asset: PowerAsset) {
    setLogTarget(asset);
    setLogDate(toDateInputValue());
    setLogError("");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Power Assets"
        subtitle="Generators, solar, and battery backup — with fuel history."
        action={
          <button
            className="btn-primary w-full sm:w-auto"
            onClick={() => {
              setShowForm((v) => !v);
              setError("");
            }}
          >
            {showForm ? <IconClose className="h-4 w-4" /> : <IconPlus className="h-4 w-4" />}
            {showForm ? "Cancel" : "New asset"}
          </button>
        }
      />

      <Collapse open={showForm}>
        <form onSubmit={handleCreate} className="panel space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="assetName">
                Asset name
              </label>
              <input
                id="assetName"
                required
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. 20kVA Diesel Generator"
              />
            </div>

            <div>
              <label className="label" htmlFor="assetType">
                Type
              </label>
              <select
                id="assetType"
                className="input"
                value={type}
                onChange={(e) => setType(e.target.value as typeof type)}
              >
                <option value="generator">Generator</option>
                <option value="solar">Solar</option>
                <option value="battery">Battery</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="label" htmlFor="capacity">
                Capacity (kW, optional)
              </label>
              <input
                id="capacity"
                type="number"
                min={0}
                step="0.1"
                className="input"
                value={capacityKw}
                onChange={(e) => setCapacityKw(e.target.value)}
              />
            </div>

            {type === "generator" && (
              <div className="animate-fade-up">
                <label className="label" htmlFor="fuelType">
                  Fuel type
                </label>
                <input
                  id="fuelType"
                  className="input"
                  value={fuelType}
                  onChange={(e) => setFuelType(e.target.value)}
                  placeholder="e.g. Diesel"
                />
              </div>
            )}
          </div>

          {error && <FormError message={error} />}

          <button type="submit" disabled={saving} className="btn-primary">
            {saving && <Spinner />}
            {saving ? "Adding..." : "Add asset"}
          </button>
        </form>
      </Collapse>

      <Collapse open={logTarget !== null}>
        <form onSubmit={handleLog} className="panel space-y-4 border-signal/40 p-5">
          <h3 className="flex items-center gap-2 font-display font-bold tracking-wide">
            <IconFuel className="h-5 w-5 text-signal" />
            Fuel log for {logTarget?.name}
          </h3>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="label" htmlFor="logKind">
                Type
              </label>
              <select
                id="logKind"
                className="input"
                value={logKind}
                onChange={(e) => setLogKind(e.target.value as typeof logKind)}
              >
                <option value="consumed">Consumed</option>
                <option value="refuelled">Refuelled</option>
              </select>
            </div>

            <div>
              <label className="label" htmlFor="litres">
                Litres
              </label>
              <input
                id="litres"
                type="number"
                min={0}
                step="0.1"
                required
                className="input"
                value={logAmount}
                onChange={(e) => setLogAmount(e.target.value)}
              />
            </div>

            <div>
              <label className="label" htmlFor="runtime">
                Runtime hours (optional)
              </label>
              <input
                id="runtime"
                type="number"
                min={0}
                step="0.1"
                className="input"
                value={runtimeHours}
                onChange={(e) => setRuntimeHours(e.target.value)}
              />
            </div>

            <div>
              <label className="label" htmlFor="logDate">
                Date
              </label>
              <input
                id="logDate"
                type="date"
                className="input"
                value={logDate}
                onChange={(e) => setLogDate(e.target.value)}
              />
            </div>
          </div>

          {logError && <FormError message={logError} />}

          <div className="flex gap-2">
            <button type="submit" disabled={savingLog} className="btn-primary">
              {savingLog && <Spinner />}
              {savingLog ? "Saving..." : "Save log"}
            </button>
            <button type="button" className="btn-secondary" onClick={() => setLogTarget(null)}>
              Cancel
            </button>
          </div>
        </form>
      </Collapse>

      {loading ? (
        <SkeletonRows count={3} />
      ) : loadError ? (
        <div className="panel p-6 text-center">
          <FormError message={loadError} />
          <button className="btn-secondary mt-4" onClick={load}>
            Try again
          </button>
        </div>
      ) : assets.length === 0 ? (
        <EmptyState
          icon={<IconGenerator className="h-6 w-6" />}
          title="No power assets yet"
          body="Add your generator, solar array, or battery bank to track its status and keep a fuel record."
          action={
            <button className="btn-primary" onClick={() => setShowForm(true)}>
              <IconPlus className="h-4 w-4" />
              Add your first asset
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {assets.map((asset, i) => {
            const Icon = typeIcons[asset.type] ?? IconBolt;
            const status = statuses.find((s) => s.value === asset.status);
            const netLitres = asset.fuelLogs.reduce((sum, log) => sum + log.changeLitres, 0);
            const consumed = asset.fuelLogs
              .filter((log) => log.changeLitres < 0)
              .reduce((sum, log) => sum + Math.abs(log.changeLitres), 0);
            const lastLog = asset.fuelLogs[0];

            return (
              <div
                key={asset.id}
                className="panel panel-interactive group flex animate-fade-up flex-col p-5"
                style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-grid-line bg-grid-raised transition-colors duration-300 ${
                        status?.text ?? "text-mist-dim"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-medium">{asset.name}</p>
                      <p className="mt-0.5 font-mono text-xs text-mist-faint">
                        {asset.type}
                        {asset.capacityKw ? ` · ${asset.capacityKw} kW` : ""}
                        {asset.fuelType ? ` · ${asset.fuelType}` : ""}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setPendingDelete(asset)}
                    aria-label={`Delete ${asset.name}`}
                    className="icon-btn shrink-0 opacity-0 transition-opacity hover:text-live focus-visible:opacity-100 group-hover:opacity-100"
                  >
                    <IconTrash className="h-4 w-4" />
                  </button>
                </div>

                {/* Status as segmented control — one tap, no dropdown. */}
                <div className="mt-4">
                  <span className="label mb-1.5 flex items-center gap-2">
                    Status
                    {updatingId === asset.id && <Spinner className="h-3 w-3" />}
                  </span>
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label={`${asset.name} status`}>
                    {statuses.map((option) => {
                      const active = asset.status === option.value;
                      return (
                        <button
                          key={option.value}
                          onClick={() => !active && setStatus(asset, option.value)}
                          aria-pressed={active}
                          className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                            active
                              ? `border-current ${option.text} bg-grid-raised`
                              : "border-grid-line text-mist-faint hover:border-grid-glow hover:text-mist-dim"
                          }`}
                        >
                          {active && <span className={`status-dot ${option.dot}`} />}
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 flex-1 space-y-1 border-t border-grid-line pt-4 font-mono text-xs text-mist-faint">
                  <p>
                    Last serviced:{" "}
                    <span className="text-mist-dim">
                      {asset.lastServiceDate ? formatDate(asset.lastServiceDate) : "—"}
                    </span>
                  </p>
                  {asset.type === "generator" && (
                    <>
                      <p>
                        Fuel balance:{" "}
                        <span className={netLitres < 0 ? "text-signal" : "text-mist-dim"}>
                          {netLitres > 0 ? "+" : ""}
                          {netLitres.toFixed(1)} L
                        </span>
                        {consumed > 0 && <span> · {consumed.toFixed(1)} L burned</span>}
                      </p>
                      <p>
                        Last entry:{" "}
                        <span className="text-mist-dim">
                          {lastLog ? formatDay(lastLog.date) : "none yet"}
                        </span>
                      </p>
                    </>
                  )}
                </div>

                {asset.type === "generator" && (
                  <button className="btn-secondary mt-4 w-full" onClick={() => openLogFor(asset)}>
                    <IconFuel className="h-4 w-4" />
                    Log fuel
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title={pendingDelete ? `Delete "${pendingDelete.name}"?` : ""}
        body="The asset and its entire fuel history will be removed. This can't be undone."
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
