"use client";

import { useEffect, useState } from "react";

type Zone = {
  id: string;
  name: string;
  description: string | null;
  maxSafeOutageHours: number;
  priority: string;
};

const priorityColor: Record<string, string> = {
  critical: "text-live",
  high: "text-signal",
  medium: "text-mist-dim",
};

export default function ZonesPage() {
  const [zones, setZones] = useState<Zone[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [maxSafeOutageHours, setMaxSafeOutageHours] = useState("");
  const [priority, setPriority] = useState<"critical" | "high" | "medium">("high");

  async function load() {
    setLoading(true);
    const res = await fetch("/api/zones");
    setZones(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await fetch("/api/zones", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        description: description || null,
        maxSafeOutageHours: Number(maxSafeOutageHours),
        priority,
      }),
    });
    setSaving(false);
    setName("");
    setDescription("");
    setMaxSafeOutageHours("");
    setPriority("high");
    setShowForm(false);
    load();
  }

  async function remove(z: Zone) {
    if (!confirm(`Delete "${z.name}"?`)) return;
    await fetch(`/api/zones/${z.id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Critical Zones</h1>
          <p className="text-sm text-mist-dim mt-1">The parts of your operation that need power priority.</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm((v) => !v)}>
          {showForm ? "Cancel" : "+ New zone"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="panel p-5 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Zone name</label>
              <input required className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Cold Room" />
            </div>
            <div>
              <label className="label">Max safe outage (hours)</label>
              <input type="number" min={0} step="0.5" required className="input" value={maxSafeOutageHours} onChange={(e) => setMaxSafeOutageHours(e.target.value)} placeholder="e.g. 4" />
            </div>
            <div>
              <label className="label">Priority</label>
              <select className="input" value={priority} onChange={(e) => setPriority(e.target.value as any)}>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label">Description (optional)</label>
              <textarea className="input" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. Stores finished product at 2-4°C; spoilage risk after safe window" />
            </div>
          </div>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? "Adding..." : "Add zone"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-mist-dim">Loading...</p>
      ) : zones.length === 0 ? (
        <div className="panel p-8 text-center">
          <p className="text-mist-dim">No critical zones defined yet. Add your first one.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {zones.map((z) => (
            <div key={z.id} className="panel p-4 flex items-center justify-between">
              <div>
                <span className="flex items-center gap-2">
                  <span className="font-medium">{z.name}</span>
                  <span className={`text-xs font-semibold uppercase ${priorityColor[z.priority]}`}>{z.priority}</span>
                </span>
                {z.description && <p className="text-sm text-mist-dim mt-1">{z.description}</p>}
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <span className="font-mono text-sm text-mist-dim">{z.maxSafeOutageHours}h safe limit</span>
                <button className="btn-ghost text-live" onClick={() => remove(z)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
