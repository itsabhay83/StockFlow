export const Button = ({ children, className = "", variant = "primary", ...props }) => {
  const styles = variant === "danger" ? "bg-red-600 hover:bg-red-700" : variant === "secondary" ? "bg-slate-200 text-slate-800 hover:bg-slate-300" : "bg-blue-600 hover:bg-blue-700";
  return <button className={`rounded-lg px-4 py-2 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${className}`} {...props}>{children}</button>;
};
export const Spinner = () => <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />;
export const Empty = ({ text }) => <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">{text}</div>;
export const IconButton = ({ children, danger = false, ...props }) => <button className={`rounded-md p-2 transition ${danger ? "text-red-600 hover:bg-red-50" : "text-blue-600 hover:bg-blue-50"}`} {...props}>{children}</button>;
