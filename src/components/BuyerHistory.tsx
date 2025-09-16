import { History } from "../types";

export default function BuyerHistory({ history }: { history: History[] }) {
  return (
    <div className="mt-8">
      <h2 className="text-xl font-semibold mb-2">History (last 5 changes)</h2>
      {history.length === 0 ? (
        <p>No history yet.</p>
      ) : (
        <ul className="border rounded divide-y">
          {history.map((h) => (
            <li key={h.id} className="p-2">
              <div className="text-sm text-gray-500">
                Changed at {new Date(h.changedAt).toLocaleString()} by {h.changedBy}
              </div>
              <ul className="ml-4 list-disc">
                {Object.entries(h.diff).map(([field, val]) => {
                  const diffVal = val as { old: unknown; new: unknown }; 
                  return (
                    <li key={field}>
                      <strong>{field}:</strong>{" "}
                      {String(diffVal.old ?? "—")} → {String(diffVal.new ?? "—")}
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
