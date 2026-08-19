"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatDateTime, hoursBetween } from "@/lib/utils";
import LiveDuration from "@/components/LiveDuration";

type Outage = {
  id: string;
  cause: string;
  stage: number | null;
  startTime: string;
  endTime: string | null;
  notes: string | null;
};

export default function OutagesPage() {
  const [outages, setOutages] = useState<Outage[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [cause, setCause] = useState("load_shedding");
  const [stage, setStage] = useState("");
  const [startTime, setStartTime] = useState(() => new Date().toISOString().slice(0, 16));
  const [notes, setNotes] = useState("");

  async function load() {
    setLoading(true);
    const res = await fetch("/api/outages");
    setOutages(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const res = await fetch("/api/outages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cause,
        stage: stage ? Number(stage) : null,
        startTime: new Date(startTime).toISOString(),
        notes: notes || null,
      }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Could not log outage.");
      return;
    }
    setNotes("");
    setStage("");
    setShowForm(false);
    load();
  }

  const ongoing = outages.find((o) => !o.endTime);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Outages</h1>
          <p className="text-sm text-mist-dim mt-1">Every power outage, logged with duration.</p>
        </div>
        {!ongoing && (
          <button className="btn-primary" onClick={() => setShowForm((v) => !v)}>
            {showForm ? "Cancel" : "+ Log outage start"}
          </button>
        )}
      </div>

      {ongoing && (
        <div className="panel p-4 border-live flex items-center justify-between">
          <span className="text-sm text-live">
            An outage is already in progress — close it before logging a new one.
          </span>
          <Link href={`/dashboard/outages/${ongoing.id}`} className="btn-ghost">
            Manage it →
          </Link>
        </div>
      )}

      {showForm && (
        <form onSubmit={handleCreate} className="panel p-5 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Cause</label>
              <select className="input" value={cause} onChange={(e) => setCause(e.target.value)}>
                <option value="load_shedding">Load shedding</option>
                <option value="fault">Grid fault</option>
                <option value="planned_maintenance">Planned maintenance</option>
                <option value="other">Other</option>
              </select>
            </div>
            {cause === "load_shedding" && (
              <div>
                <label className="label">Stage (optional)</label>
                <select className="input" value={stage} onChange={(e) => setStage(e.target.value)}>
                  <option value="">Unknown</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>Stage {s}</option>
                  ))}
                </select>
              </div>
            )}
            <div className="sm:col-span-2">
              <label className="label">Started at</label>
              <input
                type="datetime-local"
                required
                className="input"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Notes (optional)</label>
              <textarea className="input" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
          </div>
          {error && <p className="text-sm text-live">{error}</p>}
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? "Logging..." : "Start outage"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-mist-dim">Loading...</p>
      ) : outages.length === 0 ? (
        <div className="panel p-8 text-center">
          <p className="text-mist-dim">No outages logged yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {outages.map((o) => (
            <Link
              key={o.id}
              href={`/dashboard/outages/${o.id}`}
              className="panel p-4 flex items-center justify-between hover:border-signal transition block"
            >
              <div>
                <span className="flex items-center gap-2">
                  <span className={`status-dot ${o.endTime ? "online" : "out"}`} />
                  <span className="font-medium capitalize">{o.cause.replace("_", " ")}</span>
                  {o.stage ? <span className="text-xs font-mono text-mist-faint">stage {o.stage}</span> : null}
                </span>
                <p className="text-xs font-mono text-mist-faint mt-1">{formatDateTime(o.startTime)}</p>
              </div>
              {o.endTime ? (
                <span className="font-mono text-mist-dim">{hoursBetween(o.startTime, o.endTime).toFixed(1)}h</span>
              ) : (
                <LiveDuration startTime={o.startTime} className="text-live text-lg" />
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
