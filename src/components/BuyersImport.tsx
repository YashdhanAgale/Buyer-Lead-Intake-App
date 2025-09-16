"use client";
import { useState } from "react";

type ImportError = {
  row: number;
  message: string;
};

type ImportResult =
  | { success: true; inserted: number }
  | { success: false; errors: ImportError[] }
  | { success: false; error: string };

export default function BuyersImport({ onDone }: { onDone?: () => void }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    setResult(null);

    const form = new FormData();
    form.append("file", file);

    try {
      const res = await fetch("/api/buyers/import", {
        method: "POST",
        body: form,
      });

      const data: ImportResult = await res.json();
      setResult(data);
      if (data.success && onDone) onDone();
    } catch (err) {
      setResult({ success: false, error: "Upload failed" });
      console.error("Import error", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <label className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 cursor-pointer">
      {loading ? "Importing..." : "Import CSV"}
      <input type="file" accept=".csv" onChange={handleChange} className="hidden" />
      {result && (
        <div className="mt-2 text-sm">
          {result.success ? (
            <span className="text-green-600">Imported {result.inserted} rows</span>
          ) : "errors" in result ? (
            <div className="text-red-600">
              <div>Errors:</div>
              <ul className="list-disc ml-6">
                {result.errors.map((err, i) => (
                  <li key={i}>
                    Row {err.row}: {err.message}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="text-red-600">{result.error}</div>
          )}
        </div>
      )}
    </label>
  );
}
