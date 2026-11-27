import { FiTrash, FiSend } from "react-icons/fi";

interface ConfirmModalProps {
  title: string;
  message: string;
  onCancel: () => void;
  onConfirm: () => void;
  confirmButtonText: string;
  isLoading?: boolean;
  type: "delete" | "submit";
}

const ConfirmModal = ({
  title,
  message,
  onCancel,
  onConfirm,
  confirmButtonText,
  isLoading = false,
  type,
}: ConfirmModalProps) => {
  const isDelete = type === "delete";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-xs"
      onClick={() => !isLoading && onCancel()}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Icon */}
        <div
          className={`mb-4 flex h-12 w-12 items-center justify-center rounded-full ${
            isDelete ? "bg-red-100" : "bg-emerald-100"
          }`}
        >
          {isDelete ? (
            <FiTrash size={22} className="text-red-600" />
          ) : (
            <FiSend size={22} className="text-emerald-600" />
          )}
        </div>

        {/* Title and message */}
        <h2 className="text-xl font-bold text-slate-900">{title}</h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">{message}</p>

        {/* Buttons */}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="btn rounded-xl border-slate-200 bg-white text-slate-700 transition-all duration-200 hover:scale-105 hover:bg-slate-200 active:scale-95 disabled:opacity-70"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`btn rounded-xl border-none text-white transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-70 ${
              isDelete
                ? "bg-red-600 hover:bg-red-700"
                : "bg-emerald-600 hover:bg-emerald-700"
            }`}
          >
            {isLoading ? (
              <>
                <span className="loading loading-spinner loading-sm"></span>
                {confirmButtonText}
              </>
            ) : (
              confirmButtonText
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
