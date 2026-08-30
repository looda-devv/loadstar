"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiGet, apiSend, errorMessage } from "@/lib/api";
import {
  formatDateTime,
  formatHoursShort,
  formatRand,
  hoursBetween,
  humanize,
} from "@/lib/utils";
import LiveDuration from "@/components/LiveDuration";
import StageBars from "@/components/StageBars";
import ZoneRiskMeter from "@/components/ZoneRiskMeter";
import Collapse from "@/components/ui/Collapse";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EmptyState from "@/components/ui/EmptyState";
import FormError from "@/components/ui/FormError";
import { IconArrowLeft, IconClose, IconPlus, IconShield, IconTrash } from "@/components/ui/Icons";
import { Skeleton, SkeletonRows } from "@/components/ui/Skeleton";
import Spinner from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";

type Zone = { id: string; name: string; maxSafeOutageHours: number; priority: string };
type Impact = {
  id: string;
  criticalZoneId: string;
  exceededSafeLimit: boolean;
  estimatedLoss: number | null;
  notes: string | null;
  criticalZone: Zone;
};
type OutageDetail = {
  id: string;
  cause: string;
  stage: number | null;
  startTime: string;
  endTime: string | null;
  notes: string | null;
  impacts: Impact[];
};

export default function OutageDetailPage() {
  const params = useParams();
  const router = useRouter();
  const toast = useToast();
  const id = params.id as string;

  const [outage, setOutage] = useState<OutageDetail | null>(null);
  const [zones, setZones] = useState<Zone[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [showImpactForm, setShowImpactForm] = useState(false);
  const [zoneId, setZoneId] = useState("");
  const [exceeded, setExceeded] = useState(false);
  const [estimatedLoss, setEstimatedLoss] = useState("");
  const [impactNotes, setImpactNotes] = useState("");
  const [impactError, setImpactError] = useState("");
  const [savingImpact, setSavingImpact] = useState(false);

  const [confirmClose, setConfirmClose] = useState(false);
  const [closing, setClosing] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Impact | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoadError("");
    try {
      const [outageData, zonesData] = await Promise.all([
        apiGet<OutageDetail>(`/api/outages/${id}`),
        apiGet<Zone[]>("/api/zones"),
      ]);
      setOutage(outageData);
      setZones(zonesData);
    } catch (err) {
      setLoadError(errorMessage(err, "Could not load this outage."));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function closeOutage() {
    setClosing(true);
    try {
      await apiSend(`/api/outages/${id}`, "PATCH", { endTime: "now" });
      setConfirmClose(false);
      toast("Outage closed. Log any zone impacts while it's fresh.", "success");
      await load();
    } catch (err) {
      toast(errorMessage(err, "Could not close the outage."), "error");
    } finally {
      setClosing(false);
    }
  }

  async function addImpact(e: React.FormEvent) {
    e.preventDefault();
    if (!zoneId) return;
    setSavingImpact(true);
    setImpactError("");
    try {
      await apiSend(`/api/outages/${id}/impacts`, "POST", {
        criticalZoneId: zoneId,
        exceededSafeLimit: exceeded,
        estimatedLoss: estimatedLoss ? Number(estimatedLoss) : null,
        notes: impactNotes || null,
      });
      setZoneId("");
      setExceeded(false);
      setEstimatedLoss("");
      setImpactNotes("");
      setShowImpactForm(false);
      toast("Zone impact recorded.", "success");
      await load();
    } catch (err) {
      setImpactError(errorMessage(err, "Could not log the impact."));
    } finally {
      setSavingImpact(false);
    }
  }

  async function confirmDeleteImpact() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await apiSend(`/api/impacts/${pendingDelete.id}`, "DELETE");
      toast("Impact removed.", "success");
      setPendingDelete(null);
      await load();
    } catch (err) {
      toast(errorMessage(err, "Could not remove the impact."), "error");
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-4 w-32" />
        <div className="panel space-y-4 p-6">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-10 w-40" />
        </div>
        <SkeletonRows count={2} />
      </div>
    );
  }

  if (loadError || !outage) {
    return (
      <div className="space-y-4">
        <button onClick={() => router.push("/dashboard/outages")} className="btn-ghost">
          <IconArrowLeft className="h-4 w-4" />
          Back to outages
        </button>
        <div className="panel p-6 text-center">
          <FormError message={loadError || "Outage not found."} />
          <button className="btn-secondary mt-4" onClick={load}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  const isOngoing = !outage.endTime;
  const currentHours = hoursBetween(outage.startTime, outage.endTime);
  const totalLoss = outage.impacts.reduce((sum, i) => sum + (i.estimatedLoss ?? 0), 0);
  const breachedCount = outage.impacts.filter((i) => i.exceededSafeLimit).length;

  // A zone can only be logged once per outage — hide the ones already recorded.
  const loggedZoneIds = new Set(outage.impacts.map((i) => i.criticalZoneId));
  const availableZones = zones.filter((z) => !loggedZoneIds.has(z.id));

  return (
    <div className="space-y-6">
      <button onClick={() => router.push("/dashboard/outages")} className="btn-ghost">
        <IconArrowLeft className="h-4 w-4" />
        Back to outages
      </button>

      {/* ---------- Outage header ---------- */}
      <section
        className={`panel animate-fade-up p-5 sm:p-6 ${
          isOngoing ? "panel-live motion-safe:animate-glow-breathe" : ""
        }`}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <span className="flex flex-wrap items-center gap-2">
              <span className={`status-dot ${isOngoing ? "out" : "online"}`} />
              <span className="font-display text-lg font-bold">{humanize(outage.cause)}</span>
              <span className={`badge ${isOngoing ? "badge-live" : "badge-online"}`}>
                {isOngoing ? "Ongoing" : "Closed"}
              </span>
            </span>

            <p className="mt-2 font-mono text-xs text-mist-faint">
              started {formatDateTime(outage.startTime)}
              {outage.endTime ? ` · ended ${formatDateTime(outage.endTime)}` : ""}
            </p>

            {outage.stage != null && (
              <span className="mt-3 flex items-center gap-2">
                <StageBars stage={outage.stage} />
                <span className="font-mono text-xs text-signal">stage {outage.stage} of 8</span>
              </span>
            )}

            {outage.notes && <p className="mt-3 text-sm text-mist-dim">{outage.notes}</p>}
          </div>

          <div className="shrink-0 sm:text-right">
            {isOngoing ? (
              <LiveDuration startTime={outage.startTime} className="text-3xl text-live sm:text-4xl" />
            ) : (
              <>
                <span className="lcd text-3xl text-mist sm:text-4xl">{currentHours.toFixed(2)}h</span>
                <p className="mt-1 font-mono text-xs text-mist-faint">
                  {formatHoursShort(currentHours)} without power
                </p>
              </>
            )}
          </div>
        </div>

        {isOngoing && zones.length > 0 && (
          <div className="mt-6 border-t border-grid-line pt-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-mist-dim">
              Safe window remaining
            </p>
            <ZoneRiskMeter zones={zones} startTime={outage.startTime} />
          </div>
        )}

        {isOngoing && (
          <button onClick={() => setConfirmClose(true)} className="btn-primary mt-5 w-full sm:w-auto">
            Power restored — close outage
          </button>
        )}
      </section>

      {/* ---------- Impact summary ---------- */}
      {outage.impacts.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="panel animate-fade-up p-4">
            <p className="text-xs uppercase tracking-wide text-mist-faint">Zones affected</p>
            <p className="mt-1 font-display text-2xl font-bold">{outage.impacts.length}</p>
          </div>
          <div className="panel animate-fade-up p-4" style={{ animationDelay: "60ms" }}>
            <p className="text-xs uppercase tracking-wide text-mist-faint">Over threshold</p>
            <p className={`mt-1 font-display text-2xl font-bold ${breachedCount > 0 ? "text-live" : "text-online"}`}>
              {breachedCount}
            </p>
          </div>
          <div className="panel animate-fade-up col-span-2 p-4 sm:col-span-1" style={{ animationDelay: "120ms" }}>
            <p className="text-xs uppercase tracking-wide text-mist-faint">Estimated loss</p>
            <p className={`mt-1 font-display text-2xl font-bold ${totalLoss > 0 ? "text-live" : "text-mist"}`}>
              {formatRand(totalLoss)}
            </p>
          </div>
        </div>
      )}

      {/* ---------- Impacts ---------- */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-display text-xl font-bold tracking-wide">Zone Impacts</h2>
        <button
          className="btn-primary w-full sm:w-auto"
          disabled={availableZones.length === 0 && !showImpactForm}
          onClick={() => {
            setShowImpactForm((v) => !v);
            setImpactError("");
          }}
        >
          {showImpactForm ? <IconClose className="h-4 w-4" /> : <IconPlus className="h-4 w-4" />}
          {showImpactForm ? "Cancel" : "Log zone impact"}
        </button>
      </div>

      {zones.length === 0 && (
        <p className="panel p-4 text-sm text-mist-dim">
          You haven&apos;t defined any critical zones yet — add them under Critical Zones to start
          recording impacts.
        </p>
      )}

      {zones.length > 0 && availableZones.length === 0 && !showImpactForm && (
        <p className="panel p-4 text-sm text-mist-dim">
          Every critical zone has already been logged against this outage.
        </p>
      )}

      <Collapse open={showImpactForm}>
        <form onSubmit={addImpact} className="panel space-y-4 p-5">
          <div>
            <label className="label" htmlFor="zone">
              Critical zone
            </label>
            <select
              id="zone"
              required
              className="input"
              value={zoneId}
              onChange={(e) => setZoneId(e.target.value)}
            >
              <option value="">Select a zone</option>
              {availableZones.map((zone) => (
                <option key={zone.id} value={zone.id}>
                  {zone.name} (safe up to {zone.maxSafeOutageHours}h)
                </option>
              ))}
            </select>
          </div>

          <label htmlFor="exceeded" className="flex cursor-pointer items-center gap-2.5 text-sm text-mist">
            <input
              id="exceeded"
              type="checkbox"
              className="checkbox"
              checked={exceeded}
              onChange={(e) => setExceeded(e.target.checked)}
            />
            This zone exceeded its safe outage threshold
          </label>

          <div>
            <label className="label" htmlFor="loss">
              Estimated loss (R, optional)
            </label>
            <input
              id="loss"
              type="number"
              min={0}
              step="0.01"
              className="input"
              value={estimatedLoss}
              onChange={(e) => setEstimatedLoss(e.target.value)}
              placeholder="e.g. 18400"
            />
          </div>

          <div>
            <label className="label" htmlFor="impactNotes">
              Notes (optional)
            </label>
            <textarea
              id="impactNotes"
              className="input resize-y"
              rows={2}
              value={impactNotes}
              onChange={(e) => setImpactNotes(e.target.value)}
              placeholder="e.g. 40kg of product moved to a neighbour's cold room"
            />
          </div>

          {impactError && <FormError message={impactError} />}

          <button type="submit" disabled={savingImpact} className="btn-primary">
            {savingImpact && <Spinner />}
            {savingImpact ? "Saving..." : "Log impact"}
          </button>
        </form>
      </Collapse>

      {outage.impacts.length === 0 ? (
        <EmptyState
          icon={<IconShield className="h-6 w-6" />}
          title="No zone impacts logged"
          body="Record which zones went past their safe window and what it cost — this is the record you'd hand an insurer."
        />
      ) : (
        <div className="space-y-3">
          {outage.impacts.map((impact, i) => (
            <div
              key={impact.id}
              className="panel group flex animate-fade-up items-center justify-between gap-3 p-4"
              style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}
            >
              <div className="min-w-0">
                <p className="font-medium">{impact.criticalZone.name}</p>
                <p className="mt-0.5 font-mono text-xs text-mist-faint">
                  safe up to {impact.criticalZone.maxSafeOutageHours}h
                </p>
                {impact.notes && <p className="mt-1 text-sm text-mist-dim">{impact.notes}</p>}
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <div className="text-right">
                  <span className={`badge ${impact.exceededSafeLimit ? "badge-live" : "badge-online"}`}>
                    {impact.exceededSafeLimit ? "Exceeded limit" : "Within limit"}
                  </span>
                  {impact.estimatedLoss != null && (
                    <p className="mt-1 font-mono text-sm text-mist-dim">
                      {formatRand(impact.estimatedLoss)}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => setPendingDelete(impact)}
                  aria-label={`Remove impact for ${impact.criticalZone.name}`}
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
        open={confirmClose}
        title="Close this outage?"
        body={`The duration will be locked in at ${formatHoursShort(currentHours)}. You can still log zone impacts afterwards.`}
        confirmLabel="Close outage"
        tone="primary"
        busy={closing}
        onConfirm={closeOutage}
        onCancel={() => setConfirmClose(false)}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Remove this impact?"
        body={pendingDelete ? `The record for ${pendingDelete.criticalZone.name} will be deleted.` : undefined}
        busy={deleting}
        onConfirm={confirmDeleteImpact}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
