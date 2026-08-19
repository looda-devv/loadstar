"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { formatDateTime, hoursBetween } from "@/lib/utils";
import LiveDuration from "@/components/LiveDuration";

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
  const id = params.id as string;

  const [outage, setOutage] = useState<OutageDetail | null>(null);
  const [zones, setZones] = useState<Zone[]>([]);
  const [loading, setLoading] = useState(true);
  const [showImpactForm, setShowImpactForm] = useState(false);

  const [zoneId, setZoneId] = useState("");
  const [exceeded, setExceeded] = useState(false);
  const [estimatedLoss, setEstimatedLoss] = useState("");
  const [impactNotes, setImpactNotes] = useState("");
  const [savingImpact, setSavingImpact] = useState(false);
  const [closing, setClosing] = useState(false);

  async function load() {
    setLoading(true);
    const [outageRes, zonesRes] = await Promise.all([fetch(`/api/outages/${id}`), fetch("/api/zones")]);
    if (outageRes.ok) setOutage(await outageRes.json());
    if (zonesRes.ok) setZones(await zonesRes.json());
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function closeOutage() {
    setClosing(true);
    await fetch(`/api/outages/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endTime: "now" }),
    });
    setClosing(false);
    load();
  }

  async function addImpact(e: React.FormEvent) {
    e.preventDefault();
    if (!zoneId) return;
    setSavingImpact(true);
    await fetch(`/api/outages/${id}/impacts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        criticalZoneId: zoneId,
        exceededSafeLimit: exceeded,
        estimatedLoss: estimatedLoss ? Number(estimatedLoss) : null,
        notes: impactNotes || null,
      }),
    });
    setSavingImpact(false);
    setZoneId("");
    setExceeded(false);
    setEstimatedLoss("");
    setImpactNotes("");
    setShowImpactForm(false);
    load();
  }

  if (loading) return <p className="text-sm text-mist-dim">Loading...</p>;
  if (!outage) return <p className="text-sm text-mist-dim">Outage not found.</p>;

  const isOngoing = !outage.endTime;
  const currentHours = hoursBetween(outage.startTime, outage.endTime);

  return (
    <div className="space-y-6">
      <button onClick={() => router.push("/dashboard/outages")} className="btn-ghost">
        ← Back to outages
      </button>

      <div className="panel p-6">
        <div className="flex items-start justify-between">
          <div>
            <span className="flex items-center gap-2">
              <span className={`status-dot ${isOngoing ? "out" : "online"}`} />
              <span className="text-lg font-display font-bold capitalize">{outage.cause.replace("_", " ")}</span>
              {outage.stage ? <span className="text-xs font-mono text-mist-faint">stage {outage.stage}</span> : null}
            </span>
            <p className="text-xs font-mono text-mist-faint mt-1">
              started {formatDateTime(outage.startTime)}
              {outage.endTime ? ` · ended ${formatDateTime(outage.endTime)}` : ""}
            </p>
            {outage.notes && <p className="text-sm text-mist-dim mt-2">{outage.notes}</p>}
          </div>
          {isOngoing ? (
            <LiveDuration startTime={outage.startTime} className="text-live text-4xl" />
          ) : (
            <span className="lcd text-mist text-4xl">{currentHours.toFixed(2)}h</span>
          )}
        </div>
        {isOngoing && (
          <button onClick={closeOutage} disabled={closing} className="btn-primary mt-5">
            {closing ? "Closing..." : "Power restored — close outage"}
          </button>
        )}
      </div>

      <div className="flex items-center justify-between">
        <h2 className="font-display font-bold tracking-wide text-xl">Zone Impacts</h2>
        <button className="btn-primary" onClick={() => setShowImpactForm((v) => !v)}>
          {showImpactForm ? "Cancel" : "+ Log zone impact"}
        </button>
      </div>

      {showImpactForm && (
        <form onSubmit={addImpact} className="panel p-5 space-y-4">
          <div>
            <label className="label">Critical zone</label>
            <select required className="input" value={zoneId} onChange={(e) => setZoneId(e.target.value)}>
              <option value="">Select a zone</option>
              {zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name} (safe up to {z.maxSafeOutageHours}h)
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <input id="exceeded" type="checkbox" checked={exceeded} onChange={(e) => setExceeded(e.target.checked)} />
            <label htmlFor="exceeded" className="text-sm text-mist">This zone exceeded its safe outage threshold</label>
          </div>
          <div>
            <label className="label">Estimated loss (R, optional)</label>
            <input type="number" min={0} step="0.01" className="input" value={estimatedLoss} onChange={(e) => setEstimatedLoss(e.target.value)} />
          </div>
          <div>
            <label className="label">Notes (optional)</label>
            <textarea className="input" rows={2} value={impactNotes} onChange={(e) => setImpactNotes(e.target.value)} />
          </div>
          <button type="submit" disabled={savingImpact} className="btn-primary">
            {savingImpact ? "Saving..." : "Log impact"}
          </button>
        </form>
      )}

      {outage.impacts.length === 0 ? (
        <div className="panel p-8 text-center">
          <p className="text-mist-dim">No zone impacts logged for this outage yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {outage.impacts.map((i) => (
            <div key={i.id} className="panel p-4 flex items-center justify-between">
              <div>
                <p className="font-medium">{i.criticalZone.name}</p>
                {i.notes && <p className="text-sm text-mist-dim mt-1">{i.notes}</p>}
              </div>
              <div className="text-right">
                <span className={`text-xs font-semibold uppercase ${i.exceededSafeLimit ? "text-live" : "text-online"}`}>
                  {i.exceededSafeLimit ? "Exceeded limit" : "Within limit"}
                </span>
                {i.estimatedLoss != null && (
                  <p className="text-sm font-mono text-mist-dim mt-1">R{i.estimatedLoss.toLocaleString()}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
