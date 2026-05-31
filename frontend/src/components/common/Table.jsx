export function Table({ headers, children }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-500"><tr>{headers.map((header) => <th className="px-4 py-3" key={header}>{header}</th>)}</tr></thead>
        <tbody className="divide-y divide-slate-100">{children}</tbody>
      </table>
    </div>
  );
}

export const Row = ({ children }) => <tr className="odd:bg-white even:bg-slate-50 hover:bg-blue-50">{children}</tr>;
export const Cell = ({ children, className = "" }) => <td className={`px-4 py-3 ${className}`}>{children}</td>;
