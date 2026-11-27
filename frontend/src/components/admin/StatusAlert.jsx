const StatusAlert = ({ alert, onClose }) => {
  if (!alert?.text) return null;

  const isSuccess = alert.type === "success";

  return (
    <div
      role="alert"
      className={`mb-5 flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-medium ${
        isSuccess
          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
          : "border-red-200 bg-red-50 text-red-700"
      }`}
    >
      <span>{alert.text}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar alerta"
          className="rounded-lg px-2 py-0.5 text-xs font-bold opacity-70 hover:opacity-100"
        >
          ✕
        </button>
      )}
    </div>
  );
};

export default StatusAlert;
