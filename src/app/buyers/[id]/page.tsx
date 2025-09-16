"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

interface Buyer {
  id: string;
  fullName: string;
  email: string | null;
  phone: string;
  city: string;
  propertyType: string;
  bhk: string | null;
  purpose: string;
  budgetMin: number | null;
  budgetMax: number | null;
  timeline: string;
  source: string;
  status: string;
  notes: string | null;
  updatedAt: string;
}

interface History {
  id: string;
  buyerId: string;
  changedBy: string;
  changedAt: string;
  diff: Record<string, { old: unknown; new: unknown }>;
}

export default function BuyerDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [buyer, setBuyer] = useState<Buyer | null>(null);
  const [history, setHistory] = useState<History[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch(`/api/buyers/${id}`);
      const data = await res.json();
      setBuyer(data.buyer);
      setHistory(data.history);
      setLoading(false);
    };
    fetchData();
  }, [id]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    if (!buyer) return;
    setBuyer({ ...buyer, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (!buyer) return;
    setSaving(true);
    setError("");

    const res = await fetch(`/api/buyers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buyer),
    });

    if (res.status === 409) {
      setError("⚠️ Record changed, please refresh.");
    } else {
      const data = await res.json();
      if (data.success) {
        router.push("/buyers");
      } else {
        setError(data.error || "Save failed");
      }
    }
    setSaving(false);
  };

  if (loading) return <p className="p-6">Loading...</p>;
  if (!buyer) return <p className="p-6">Not found</p>;

  return (
    <main className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Edit Buyer</h1>

      {error && <p className="text-red-600 mb-2">{error}</p>}

      <div className="grid grid-cols-2 gap-4 mb-4">
        <input
          name="fullName"
          value={buyer.fullName}
          onChange={handleChange}
          className="border p-2 rounded"
        />
        <input
          name="email"
          value={buyer.email ?? ""}
          onChange={handleChange}
          className="border p-2 rounded"
        />
        <input
          name="phone"
          value={buyer.phone}
          onChange={handleChange}
          className="border p-2 rounded"
        />
        <select
          name="city"
          value={buyer.city}
          onChange={handleChange}
          className="border p-2 rounded w-full"
        >
          <option value="">Select a city</option>
          <option value="Chandigarh">Chandigarh</option>
          <option value="Mohali">Mohali</option>
          <option value="Panchkula">Panchkula</option>
          <option value="Zirakpur">Zirakpur</option>
          <option value="Derabassi">Derabassi</option>
        </select>
        <input
          name="propertyType"
          value={buyer.propertyType}
          onChange={handleChange}
          className="border p-2 rounded"
        />
        <input
          name="bhk"
          value={buyer.bhk ?? ""}
          onChange={handleChange}
          className="border p-2 rounded"
        />
        <input
          name="purpose"
          value={buyer.purpose}
          onChange={handleChange}
          className="border p-2 rounded"
        />
        <input
          name="budgetMin"
          value={buyer.budgetMin ?? ""}
          onChange={handleChange}
          className="border p-2 rounded"
        />
        <input
          name="budgetMax"
          value={buyer.budgetMax ?? ""}
          onChange={handleChange}
          className="border p-2 rounded"
        />
        <input
          name="timeline"
          value={buyer.timeline}
          onChange={handleChange}
          className="border p-2 rounded"
        />
        <input
          name="source"
          value={buyer.source}
          onChange={handleChange}
          className="border p-2 rounded"
        />
        <textarea
          name="notes"
          value={buyer.notes ?? ""}
          onChange={handleChange}
          className="border p-2 rounded col-span-2"
        />
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className={`px-4 py-2 rounded text-white ${
          saving ? "bg-gray-400" : "bg-blue-600"
        }`}
      >
        {saving ? "Saving..." : "Save"}
      </button>

      <h2 className="text-xl font-semibold mt-8 mb-2">
        History (last 5 changes)
      </h2>
      {history.length === 0 ? (
        <p>No history yet.</p>
      ) : (
        <ul className="border rounded divide-y">
          {history.map((h) => (
            <li key={h.id} className="p-2">
              <div className="text-sm text-gray-500">
                Changed at {new Date(h.changedAt).toLocaleString()} by{" "}
                {h.changedBy}
              </div>
              <ul className="ml-4 list-disc">
                {Object.entries(h.diff).map(([field, val]) => (
                  <li key={field}>
                    <strong>{field}:</strong>{" "}
                    {String(val.old ?? "—")} → {String(val.new ?? "—")}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
