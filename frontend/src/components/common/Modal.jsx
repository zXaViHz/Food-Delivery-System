export default function Modal({ children }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-slate-950/40 p-4">
      <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-lg">{children}</div>
    </div>
  );
}
