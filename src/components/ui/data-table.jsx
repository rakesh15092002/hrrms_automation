export function Table({ children }) {
  return (
    <div className="rounded-xl border border-gray-200 overflow-hidden">
      <table className="w-full text-sm">{children}</table>
    </div>
  );
}

export function TableHead({ children }) {
  return (
    <thead>
      <tr className="border-b border-gray-200">{children}</tr>
    </thead>
  );
}

export function Th({ children, align = "left" }) {
  return (
    <th
      className={`px-5 py-3 text-xs font-medium text-gray-500 ${
        align === "right" ? "text-right" : "text-left"
      }`}
    >
      {children}
    </th>
  );
}

export function TableBody({ children }) {
  return <tbody>{children}</tbody>;
}

export function Tr({ children }) {
  return (
    <tr className="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors">
      {children}
    </tr>
  );
}

export function Td({ children, align = "left" }) {
  return (
    <td
      className={`px-5 py-4 text-gray-700 ${
        align === "right" ? "text-right" : "text-left"
      }`}
    >
      {children}
    </td>
  );
}