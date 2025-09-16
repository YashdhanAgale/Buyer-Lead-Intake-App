"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import FormField from "./FormField";
import BuyerHistory from "./BuyerHistory";

interface Buyer {
  id?: string;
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
  notes: string | null;
  tags: string[];
  status: string;
  updatedAt?: string; 
}

interface History {
  id: string;
  buyerId: string;
  changedBy: string;
  changedAt: string;
  diff: Record<string, { old: unknown ; new: unknown }>;
}

export default function BuyerForm() {
  const router = useRouter();
  const { id: buyerId } = useParams();

  const isEdit = buyerId && buyerId !== "new";

  const [buyer, setBuyer] = useState<Buyer>({
    fullName: "",
    email: "",
    phone: "",
    city: "",
    propertyType: "",
    bhk: "",
    purpose: "",
    budgetMin: null,
    budgetMax: null,
    timeline: "",
    source: "",
    notes: "",
    tags: [],
    status: "New",
  });

  const [history, setHistory] = useState<History[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isEdit) {
      setLoading(true);
      fetch(`/api/buyers/${buyerId}`)
        .then((res) => res.json())
        .then((data) => {
          setBuyer(data.buyer);
          setHistory(data.history);
        })
        .catch((err) => console.error("Fetch failed", err))
        .finally(() => setLoading(false));
    }
  }, [isEdit, buyerId]);

  const handleChange = (
  e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
) => {
  const { name, value, type } = e.target;

  setBuyer({
    ...buyer,
    [name]:
      type === "number"
        ? value === "" 
          ? null 
          : Number(value)  
        : value,
  });
};


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      ...buyer,
    };

    const res = await fetch(isEdit ? `/api/buyers/${buyerId}` : "/api/buyers", {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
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

  return (
    <main className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">
        {isEdit ? "Edit Buyer" : "New Buyer"}
      </h1>

      {error && <p className="text-red-600 mb-2">{error}</p>}

      <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
        <FormField
          label="Full Name"
          name="fullName"
          value={buyer.fullName}
          onChange={handleChange}
          required
        />
        <FormField
          label="Email"
          name="email"
          value={buyer.email ?? ""}
          onChange={handleChange}
        />
        <FormField
          label="Phone"
          name="phone"
          value={buyer.phone}
          onChange={handleChange}
          required
        />
        <FormField
          label="City"
          name="city"
          value={buyer.city}
          onChange={handleChange}
          as="select"
          options={["Chandigarh", "Mohali", "Panchkula", "Zirakpur", "Derabassi"]}
          required
        />
        <FormField
          label="Property Type"
          name="propertyType"
          value={buyer.propertyType}
          onChange={handleChange}
          required
        />
        <FormField
          label="BHK"
          name="bhk"
          value={buyer.bhk ?? ""}
          onChange={handleChange}
        />
        <FormField
          label="Purpose"
          name="purpose"
          value={buyer.purpose}
          onChange={handleChange}
          required
        />
        <FormField
          label="Budget Min"
          name="budgetMin"
          type="number"
          value={buyer.budgetMin ?? ""}
          onChange={handleChange}
        />
        <FormField
          label="Budget Max"
          name="budgetMax"
          type="number"
          value={buyer.budgetMax ?? ""}
          onChange={handleChange}
        />
        <FormField
          label="Timeline"
          name="timeline"
          value={buyer.timeline}
          onChange={handleChange}
          required
        />
        <FormField
          label="Source"
          name="source"
          value={buyer.source}
          onChange={handleChange}
          required
        />
        <FormField
          label="Notes"
          name="notes"
          value={buyer.notes ?? ""}
          onChange={handleChange}
          as="textarea"
        />

        <button
          type="submit"
          disabled={saving}
          className={`p-2 rounded col-span-2 text-white ${
            saving ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600"
          }`}
        >
          {saving ? "Saving..." : isEdit ? "Update Buyer" : "Save Buyer"}
        </button>
      </form>

      {isEdit && (
        <section className="mt-8">
          <h2 className="text-xl font-semibold mb-2">History (last 5 changes)</h2>
          <BuyerHistory history={history} />
        </section>
      )}
    </main>
  );
}
