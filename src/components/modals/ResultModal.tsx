import type { Result } from "../../type/AssignmentType";

interface ResultModalProps {
  obtainedMarks: number | null | undefined;
  result: Result | undefined;
  fullMarks: number;
  passMarks: number;
  isOpen: boolean;
  onClose: () => void;
}

const ResultModal = ({
  obtainedMarks,
  result,
  fullMarks,
  passMarks,
  isOpen,
  onClose,
}: ResultModalProps) => {
  if (!isOpen) return null;

  return (
    <div
      className="modal modal-open bg-black/30 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="modal-box max-w-md rounded-2xl bg-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <h3 className="text-center text-xl font-bold text-slate-800">
          Assignment Result
        </h3>

        {/* Full and Pass Marks */}
        <div className="mt-4">
          <p className="mt-1 text-base font-bold text-slate-500">
            Full Marks: {fullMarks}
          </p>

          <p className="text-base font-bold text-slate-500">
            Pass Marks: {passMarks}
          </p>
        </div>

        {/* Obtained Marks */}
        <div className="mt-6 rounded-xl bg-slate-50 p-5 text-center">
          <p className="text-sm text-slate-500">Obtained Marks</p>

          <p className="mt-1 text-3xl font-bold text-slate-800">
            {obtainedMarks ?? "Not graded"}
          </p>
        </div>

        {/* Result */}
        <div
          className={`mt-4 rounded-xl p-5 text-center ${
            result === "Pass"
              ? "bg-emerald-50"
              : result === "Fail"
                ? "bg-red-50"
                : "bg-orange-50"
          }`}
        >
          <p className="text-sm text-slate-500">Result</p>

          <p
            className={`mt-1 text-xl font-bold ${
              result === "Pass"
                ? "text-emerald-600"
                : result === "Fail"
                  ? "text-red-600"
                  : "text-orange-600"
            }`}
          >
            {result ?? "Pending"}
          </p>
        </div>

        {/* Close */}
        <div className="modal-action">
          <button
            type="button"
            onClick={onClose}
            className="btn rounded-xl border-none bg-teal-600 text-white transition-all duration-200 hover:scale-105 active:scale-95 hover:bg-teal-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultModal;
