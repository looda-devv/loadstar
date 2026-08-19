"use client";

import { useEffect, useState } from "react";
import { formatDate } from "@/lib/utils";

type PowerAsset = {
  id: string;
  name: string;
  type: string;
  capacityKw: number | null;
  fuelType: string | null;
  status: string;
  lastServiceDate: string | null;
  fuelLogs: { date: string; changeLitres: number }[];
};

const statusColor: Record<string, string> = {
  standby: "text-mist-dim",
  running: "text-online",
  faulty: "text-live",
  offline: "text-live",
};

export default function AssetsPage() {
  const [assets, setAssets] = useState<PowerAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [type, setType] = useState<"generator" | "solar" | "battery" | "other">("generator");
  const [capacityKw, setCapacityKw] = useState("");
  const [fuelType, setFuelType] = useState("");

  const [logTarget, setLogTarget] = useState<PowerAsset | null>(null);
  const [logDate, setLogDate] = useState(new Date().toISOString().slice(0, 10));
  const [logAmount, setLogAmount] = useState("");
  const [logKind, setLogKind] = useState<"consumed" | "refuelled">("consumed");
  const [runtimeHours, setRuntimeHours] = useState("");
  const [savingLog, setSavingLog] = useState(false);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/assets");
    setAssets(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await fetch("/api/assets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        type,
        capacityKw: capacityKw ? Number(capacityKw) : null,
        fuelType: fuelType || null,
      }),
    });
    setSaving(false);
    setName("");
    setCapacityKw("");
    setFuelType("");
    setShowForm(false);
    load();
  }

  async function setStatus(a: PowerAsset, status: string) {
    await fetch(`/api/assets/${a.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  }

  async function handleLog(e: React.FormEvent) {
    e.preventDefault();
    if (!logTarget || !logAmount) return;
    setSavingLog(true);
    const amount = Math.abs(Number(logAmount));
    const changeLitres = logKind === "consumed" ? -amount : amount;
    await fetch(`/api/assets/${logTarget.id}/fuel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: logDate,
        changeLitres,
        runtimeHours: runtimeHours ? Number(runtimeHours) : null,
      }),
    });
    setSavingLog(false);
    setLogTarget(null);
    setLogAmount("");
    setRuntimeHours("");
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Power Assets</h1>
          <p className="text-sm text-mist-dim mt-1">Generators, solar, and battery backup — with fuel history.</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm((v) => !v)}>
          {showForm ? "Cancel" : "+ New asset"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="panel p-5 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Asset name</label>
              <input required className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. 20kVA Diesel Generator" />
            </div>
            <div>
              <label className="label">Type</label>
              <select className="input" value={type} onChange={(e) => setType(e.target.value as any)}>
                <option value="generator">Generator</option>
                <option value="solar">Solar</option>
                <option value="battery">Battery</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="label">Capacity (kW, optional)</label>
              <input type="number" min={0} step="0.1" className="input" value={capacityKw} onChange={(e) => setCapacityKw(e.target.value)} />
            </div>
            {type === "generator" && (
              <div>
                <label className="label">Fuel type</label>
                <input className="input" value={fuelType} onChange={(e) => setFuelType(e.target.value)} placeholder="e.g. Diesel" />
              </div>
            )}
          </div>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? "Adding..." : "Add asset"}
          </button>
        </form>
      )}

      {logTarget && (
        <form onSubmit={handleLog} className="panel p-5 space-y-4">
          <h3 className="font-display font-bold tracking-wide">Fuel log for {logTarget.name}</h3>
          <div className="grid sm:grid-cols-4 gap-4">
            <div>
              <label className="label">Type</label>
              <select className="input" value={logKind} onChange={(e) => setLogKind(e.target.value as any)}>
                <option value="consumed">Consumed</option>
                <option value="refuelled">Refuelled</option>
              </select>
            </div>
            <div>
              <label className="label">Litres</label>
              <input type="number" min={0} step="0.1" required className="input" value={logAmount} onChange={(e) => setLogAmount(e.target.value)} />
            </div>
            <div>
              <label className="label">Runtime hours (optional)</label>
              <input type="number" min={0} step="0.1" className="input" value={runtimeHours} onChange={(e) => setRuntimeHours(e.target.value)} />
            </div>
            <div>
              <label className="label">Date</label>
              <input type="date" className="input" value={logDate} onChange={(e) => setLogDate(e.target.value)} />
            </div>
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={savingLog} className="btn-primary">
              {savingLog ? "Saving..." : "Save log"}
            </button>
            <button type="button" className="btn-secondary" onClick={() => setLogTarget(null)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-mist-dim">Loading...</p>
      ) : assets.length === 0 ? (
        <div className="panel p-8 text-center">
          <p className="text-mist-dim">No power assets yet. Add your first generator or solar system.</p>
        </div>
      ) : (
        <div className="panel overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-grid-raised text-mist-dim text-left uppercase text-xs tracking-wide">
              <tr>
                <th className="px-4 py-3 font-semibold">Asset</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Capacity</th>
                <th className="px-4 py-3 font-semibold">Last Serviced</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold"></th>
              </tr>
            </thead>
            <tbody className="font-mono text-sm">
              {assets.map((a) => (
                <tr key={a.id} className="border-t border-grid-line">
                  <td className="px-4 py-3 font-body font-medium">{a.name}</td>
                  <td className="px-4 py-3 font-body capitalize">{a.type}</td>
                  <td className="px-4 py-3">{a.capacityKw ? `${a.capacityKw} kW` : "—"}</td>
                  <td className="px-4 py-3">{a.lastServiceDate ? formatDate(a.lastServiceDate) : "—"}</td>
                  <td className="px-4 py-3">
                    <select
                      className={`bg-transparent text-xs font-semibold uppercase ${statusColor[a.status]}`}
                      value={a.status}
                      onChange={(e) => setStatus(a, e.target.value)}
                    >
                      <option value="standby">Standby</option>
                      <option value="running">Running</option>
                      <option value="faulty">Faulty</option>
                      <option value="offline">Offline</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {a.type === "generator" && (
                      <button className="btn-ghost" onClick={() => setLogTarget(a)}>
                        Log fuel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
