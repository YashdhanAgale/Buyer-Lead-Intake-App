// import Link from "next/link";
// import BuyersImport from "@/components/BuyersImport"; 
// import { db } from "../../../db";
// import { buyers } from "../../../db/schema";
// import { and, desc, eq, ilike, or, SQL } from "drizzle-orm";
// import { getCurrentUser } from "@/lib/auth";
// import { redirect } from "next/navigation";

// type BuyerRow = typeof buyers.$inferSelect;

// type SearchParams = {
//   page?: string;
//   q?: string;
//   city?: string;
//   propertyType?: string;
//   status?: string;
//   timeline?: string;
// };

// function makeQueryString(params: Record<string, unknown>) {
//   const qs = new URLSearchParams();
//   for (const [k, v] of Object.entries(params)) {
//     if (v === undefined || v === null || v === "") continue;
//     qs.set(k, String(v));
//   }
//   const s = qs.toString();
//   return s ? `?${s}` : "";
// }
// export default async function BuyersPage({

//     searchParams = {},   // ✅ plain object, NOT a Promise
// }: {
//   searchParams?: SearchParams;
// }) {
//   const user = await getCurrentUser();
//   if (!user) {
//     redirect("/login");
//   }

//   const {
//     page: pageStr = "1",
//     q = "",
//     city = "",
//     propertyType = "",
//     status = "",
//     timeline = "",
//   } = searchParams;

//   const page = Number(pageStr) || 1;
//   const pageSize = 10;

//   const where: SQL[] = [];
//   if (city) where.push(eq(buyers.city, city));
//   if (propertyType) where.push(eq(buyers.propertyType, propertyType));
//   if (status) where.push(eq(buyers.status, status));
//   if (timeline) where.push(eq(buyers.timeline, timeline));

//   if (q) {
//     where.push(
//       or(
//         ilike(buyers.fullName, `%${q}%`),
//         ilike(buyers.phone, `%${q}%`),
//         ilike(buyers.email, `%${q}%`)
//       )!
//     );
//   }

//   const condition: SQL | undefined = where.length > 0 ? and(...where) : undefined;

//   const rows: BuyerRow[] = await db
//     .select()
//     .from(buyers)
//     .where(condition)
//     .orderBy(desc(buyers.updatedAt))
//     .limit(pageSize)
//     .offset((page - 1) * pageSize);

//   const baseParams = { q, city, propertyType, status, timeline };

//   const exportHref = `/api/buyers/export${makeQueryString(baseParams)}`;
//   const prevPageQs = makeQueryString({ ...baseParams, page: Math.max(1, page - 1) });
//   const nextPageQs = makeQueryString({ ...baseParams, page: page + 1 });

//   return (
//     <main className="p-6 max-w-6xl mx-auto">
//       <header className="flex items-center justify-between mb-6">
//         <h1 className="text-2xl font-bold">Buyer List</h1>
//         <div className="flex gap-2">
//           <Link
//             href={exportHref}
//             className="px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700"
//           >
//             Export CSV
//           </Link>
//           <BuyersImport />
//         </div>
//       </header>

//       <form method="get" className="mb-4 flex gap-2">
//         <input
//           name="q"
//           defaultValue={q}
//           placeholder="Search by name, phone, email..."
//           className="border p-2 rounded flex-1"
//         />
//         <select name="city" defaultValue={city} className="border p-2 rounded">
//           <option value="">All cities</option>
//           <option>Chandigarh</option>
//           <option>Mohali</option>
//           <option>Panchkula</option>
//           <option>Zirakpur</option>
//           <option>Derabassi</option>
//         </select>
//         <select name="propertyType" defaultValue={propertyType} className="border p-2 rounded">
//           <option value="">All property types</option>
//           <option>Apartment</option>
//           <option>Villa</option>
//           <option>Plot</option>
//           <option>Office</option>
//           <option>Retail</option>
//         </select>
//         <select name="status" defaultValue={status} className="border p-2 rounded">
//           <option value="">All status</option>
//           <option>New</option>
//           <option>Qualified</option>
//           <option>Contacted</option>
//           <option>Visited</option>
//           <option>Negotiation</option>
//           <option>Converted</option>
//           <option>Dropped</option>
//         </select>
//         <select name="timeline" defaultValue={timeline} className="border p-2 rounded">
//           <option value="">Any timeline</option>
//           <option>0-3m</option>
//           <option>3-6m</option>
//           <option>{">6m"}</option>
//           <option>Exploring</option>
//         </select>

//         <button type="submit" className="px-3 py-2 bg-blue-600 text-white rounded">
//           Apply
//         </button>
//       </form>

//       {rows.length === 0 ? (
//         <p>No buyers found.</p>
//       ) : (
//         <table className="w-full border-collapse border">
//           <thead>
//             <tr className="bg-gray-100">
//               <th className="border p-2">Name</th>
//               <th className="border p-2">Phone</th>
//               <th className="border p-2">City</th>
//               <th className="border p-2">Property</th>
//               <th className="border p-2">BHK</th>
//               <th className="border p-2">Budget</th>
//               <th className="border p-2">Timeline</th>
//               <th className="border p-2">Status</th>
//               <th className="border p-2">Updated</th>
//               <th className="border p-2">Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {rows.map((b) => (
//               <tr key={b.id} className="hover:bg-gray-50">
//                 <td className="border p-2">{b.fullName}</td>
//                 <td className="border p-2">{b.phone}</td>
//                 <td className="border p-2">{b.city}</td>
//                 <td className="border p-2">{b.propertyType}</td>
//                 <td className="border p-2">{b.bhk ?? "-"}</td>
//                 <td className="border p-2">
//                   {b.budgetMin ?? "-"} – {b.budgetMax ?? "-"}
//                 </td>
//                 <td className="border p-2">{b.timeline}</td>
//                 <td className="border p-2">{b.status}</td>
//                 <td className="border p-2">
//                   {new Date(b.updatedAt).toLocaleString()}
//                 </td>
//                 <td className="border p-2 text-center">
//                   <Link href={`/buyers/${b.id}`} className="text-blue-600 hover:underline">
//                     Edit
//                   </Link>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       )}

//      <footer className="mt-4 flex items-center justify-between">
//       <div className="flex gap-2">
//         {page > 1 ? (
//           <Link
//             href={`/buyers${prevPageQs}`}
//             className="px-3 py-2 mr-2 bg-gray-200 rounded hover:bg-gray-300"
//           >
//             Previous
//           </Link>
//         ) : (
//           <button
//             disabled
//             className="px-3 py-2 mr-2 bg-gray-100 text-gray-400 rounded cursor-not-allowed"
//           >
//             Previous
//           </button>
//         )}

//         {rows.length === pageSize ? (
//           <Link
//             href={`/buyers${nextPageQs}`}
//             className="px-3 py-2 bg-gray-200 rounded hover:bg-gray-300"
//           >
//             Next
//           </Link>
//         ) : (
//           <button
//             disabled
//             className="px-3 py-2 bg-gray-100 text-gray-400 rounded cursor-not-allowed"
//           >
//             Next
//           </button>
//         )}
//       </div>
//       <div className="text-sm text-gray-600">Page {page}</div>
//     </footer>

//     </main>
//   );
// }




import Link from "next/link";
import BuyersImport from "@/components/BuyersImport"; 
import { db } from "../../../db";
import { buyers } from "../../../db/schema";
import { and, desc, eq, ilike, or, SQL } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

type BuyerRow = typeof buyers.$inferSelect;

type SearchParams = {
  page?: string;
  q?: string;
  city?: string;
  propertyType?: string;
  status?: string;
  timeline?: string;
};

function makeQueryString(params: Record<string, unknown>) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") continue;
    qs.set(k, String(v));
  }
  const s = qs.toString();
  return s ? `?${s}` : "";
}

// <-- only change: accept props as `any` then cast internally
export default async function BuyersPage(props: unknown) {
 const { searchParams = {} } =
    ((props ?? {}) as { searchParams?: Record<string, string | string[] | undefined> }) ??
    {};

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  // map to your stricter SearchParams
  const {
    page: pageStr = "1",
    q = "",
    city = "",
    propertyType = "",
    status = "",
    timeline = "",
  } = searchParams as SearchParams;

  const page = Number(pageStr) || 1;
  const pageSize = 10;

  const where: SQL[] = [];
  if (city) where.push(eq(buyers.city, city));
  if (propertyType) where.push(eq(buyers.propertyType, propertyType));
  if (status) where.push(eq(buyers.status, status));
  if (timeline) where.push(eq(buyers.timeline, timeline));

  if (q) {
    where.push(
      or(
        ilike(buyers.fullName, `%${q}%`),
        ilike(buyers.phone, `%${q}%`),
        ilike(buyers.email, `%${q}%`)
      )!
    );
  }

  const condition: SQL | undefined = where.length > 0 ? and(...where) : undefined;

  const rows: BuyerRow[] = await db
    .select()
    .from(buyers)
    .where(condition)
    .orderBy(desc(buyers.updatedAt))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  const baseParams = { q, city, propertyType, status, timeline };

  const exportHref = `/api/buyers/export${makeQueryString(baseParams)}`;
  const prevPageQs = makeQueryString({ ...baseParams, page: Math.max(1, page - 1) });
  const nextPageQs = makeQueryString({ ...baseParams, page: page + 1 });

  return (
    <main className="p-6 max-w-6xl mx-auto">
      <header className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Buyer List</h1>
        <div className="flex gap-2">
          <Link
            href={exportHref}
            className="px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Export CSV
          </Link>
          <BuyersImport />
        </div>
      </header>

      {/* Search form */}
      <form method="get" className="mb-4 flex gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search by name, phone, email..."
          className="border p-2 rounded flex-1"
        />
        <select name="city" defaultValue={city} className="border p-2 rounded">
          <option value="">All cities</option>
          <option>Chandigarh</option>
          <option>Mohali</option>
          <option>Panchkula</option>
          <option>Zirakpur</option>
          <option>Derabassi</option>
        </select>
        <select name="propertyType" defaultValue={propertyType} className="border p-2 rounded">
          <option value="">All property types</option>
          <option>Apartment</option>
          <option>Villa</option>
          <option>Plot</option>
          <option>Office</option>
          <option>Retail</option>
        </select>
        <select name="status" defaultValue={status} className="border p-2 rounded">
          <option value="">All status</option>
          <option>New</option>
          <option>Qualified</option>
          <option>Contacted</option>
          <option>Visited</option>
          <option>Negotiation</option>
          <option>Converted</option>
          <option>Dropped</option>
        </select>
        <select name="timeline" defaultValue={timeline} className="border p-2 rounded">
          <option value="">Any timeline</option>
          <option>0-3m</option>
          <option>3-6m</option>
          <option>{">6m"}</option>
          <option>Exploring</option>
        </select>

        <button type="submit" className="px-3 py-2 bg-blue-600 text-white rounded">
          Apply
        </button>
      </form>

      {/* Table */}
      {rows.length === 0 ? (
        <p>No buyers found.</p>
      ) : (
        <table className="w-full border-collapse border">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2">Name</th>
              <th className="border p-2">Phone</th>
              <th className="border p-2">City</th>
              <th className="border p-2">Property</th>
              <th className="border p-2">BHK</th>
              <th className="border p-2">Budget</th>
              <th className="border p-2">Timeline</th>
              <th className="border p-2">Status</th>
              <th className="border p-2">Updated</th>
              <th className="border p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((b) => (
              <tr key={b.id} className="hover:bg-gray-50">
                <td className="border p-2">{b.fullName}</td>
                <td className="border p-2">{b.phone}</td>
                <td className="border p-2">{b.city}</td>
                <td className="border p-2">{b.propertyType}</td>
                <td className="border p-2">{b.bhk ?? "-"}</td>
                <td className="border p-2">
                  {b.budgetMin ?? "-"} – {b.budgetMax ?? "-"}
                </td>
                <td className="border p-2">{b.timeline}</td>
                <td className="border p-2">{b.status}</td>
                <td className="border p-2">
                  {new Date(b.updatedAt).toLocaleString()}
                </td>
                <td className="border p-2 text-center">
                  <Link href={`/buyers/${b.id}`} className="text-blue-600 hover:underline">
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Pagination */}
      <footer className="mt-4 flex items-center justify-between">
        <div className="flex gap-2">
          {page > 1 ? (
            <Link
              href={`/buyers${prevPageQs}`}
              className="px-3 py-2 mr-2 bg-gray-200 rounded hover:bg-gray-300"
            >
              Previous
            </Link>
          ) : (
            <button
              disabled
              className="px-3 py-2 mr-2 bg-gray-100 text-gray-400 rounded cursor-not-allowed"
            >
              Previous
            </button>
          )}

          {rows.length === pageSize ? (
            <Link
              href={`/buyers${nextPageQs}`}
              className="px-3 py-2 bg-gray-200 rounded hover:bg-gray-300"
            >
              Next
            </Link>
          ) : (
            <button
              disabled
              className="px-3 py-2 bg-gray-100 text-gray-400 rounded cursor-not-allowed"
            >
              Next
            </button>
          )}
        </div>
        <div className="text-sm text-gray-600">Page {page}</div>
      </footer>
    </main>
  );
}
