import { useState } from "react";
import { toast } from "react-toastify";
import type {
  AssignmentAnswer,
  AssignmentQuestion,
  SubmittedAssignment,
} from "../../type/AssignmentType";

interface GradeAssignmentModalProps {
  submission: SubmittedAssignment;
  onCancel: () => void;
  onGrade: (questionMarks: Record<string, number | string>) => Promise<boolean>;
  assignmentQuestions: AssignmentQuestion[];
  assignmentAnswers: AssignmentAnswer[];
  isLoading: boolean;
}

const GradeAssignmentModal = ({
  submission,
  onCancel,
  onGrade,
  assignmentQuestions,
  assignmentAnswers,
  isLoading,
}: GradeAssignmentModalProps) => {
  const [questionMarks, setQuestionMarks] = useState<
    Record<string, number | string>
  >({});

  const isGraded =
    submission.obtainedMarks !== null && submission.obtainedMarks !== undefined;

  // Validate marks and submit the grading results
  const handleGrade = async () => {
    if (isLoading || isGraded) return;

    if (Object.keys(questionMarks).length === 0) {
      toast.error("Please enter marks", {
        toastId: "empty-marks",
      });
      return;
    }

    for (const item of assignmentQuestions) {
      const marks = item.id ? questionMarks[item.id] : undefined;

      if (marks === undefined || marks === "") {
        toast.error(
          `Please enter marks for question no. ${item.questionNumber}`,
          { toastId: `missing-marks-${item.id}` },
        );
        return;
      }

      if (
        !Number.isFinite(Number(marks)) ||
        Number(marks) < 0 ||
        Number(marks) > Number(item.marks)
      ) {
        toast.error(`Invalid marks for question no. ${item.questionNumber}`, {
          toastId: `invalid-marks-${item.id}`,
        });
        return;
      }
    }

    await onGrade(questionMarks);
  };

  return (
    <div
      className="modal modal-open bg-black/30 backdrop-blur-xs"
      onClick={onCancel}
    >
      <div
        className="modal-box rounded-2xl max-h-[98vh] max-w-2xl overflow-y-auto bg-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <h2 className="text-xl font-bold text-slate-900 text-center">
          Grade Assignment
        </h2>

        {/* Assignment information */}
        <div className="mt-3 grid grid-cols-2">
          <div className="space-y-1 text-sm text-slate-500">
            <p>
              <span className="font-medium text-slate-700">Class:</span>{" "}
              {submission.class}
            </p>

            <p>
              <span className="font-medium text-slate-700">Subject:</span>{" "}
              {submission.subject}
            </p>

            <p>
              <span className="font-medium text-slate-700">Title:</span>{" "}
              {submission.assignmentTitle}
            </p>

            <p>
              <span className="font-medium text-slate-700">Description:</span>{" "}
              {submission.description}
            </p>
          </div>

          <div className="text-right text-sm text-slate-500">
            <p>
              <span className="font-medium text-slate-700">Full Marks:</span>{" "}
              {submission.fullMarks}
            </p>

            <p className="mt-1">
              <span className="font-medium text-slate-700">Pass Marks:</span>{" "}
              {submission.passMarks}
            </p>
          </div>
        </div>

        {/* Questions and student answers */}
        <div className="mt-6 max-h-[60vh] space-y-4 overflow-y-auto">
          {assignmentQuestions
            .slice()
            .sort((a, b) => (a.questionNumber ?? 0) - (b.questionNumber ?? 0))
            .map((item) => {
              const answer = assignmentAnswers.find(
                (itemAnswer) => itemAnswer.questionId === item.id,
              );

              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-sm font-semibold text-teal-700">
                        {item.questionNumber}
                      </span>

                      <p className="font-medium leading-6 text-slate-800">
                        {item.question}
                      </p>
                    </div>

                    <span className="shrink-0 text-xs font-medium text-slate-500">
                      {item.marks} marks
                    </span>
                  </div>

                  {/* Student answer */}
                  <div className="mt-2 rounded-xl bg-white px-4 py-2">
                    <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">
                      Answer
                    </p>

                    <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
                      {answer?.answer || "No answer provided"}
                    </p>
                  </div>

                  {/* Marks input */}
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-sm ml-2 font-medium text-slate-600">
                      Marks obtained
                    </span>

                    {isGraded ? (
                      <span className="rounded-lg bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-700">
                        {answer?.marksObtained ?? 0} / {item.marks}
                      </span>
                    ) : (
                      <input
                        type="number"
                        min={0}
                        max={item.marks}
                        value={questionMarks[item.id ?? ""] ?? ""}
                        onChange={(e) =>
                          setQuestionMarks((prev) => ({
                            ...prev,
                            [item.id ?? ""]: e.target.value,
                          }))
                        }
                        className="w-20 rounded-lg border border-slate-200 bg-white px-3 py-2 text-center text-sm outline-none focus:border-teal-500 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      />
                    )}
                  </div>
                </div>
              );
            })}
        </div>

        {/* Footer */}
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {/* Student information */}
          <div className="flex flex-col gap-2 ml-2 text-sm text-slate-500 sm:flex-row sm:gap-5">
            <p>
              <span className="font-medium text-slate-700">Student:</span>{" "}
              {submission.studentName}
            </p>

            <p>
              <span className="font-medium text-slate-700">Submitted At:</span>{" "}
              {submission.date
                ? new Date(submission.date).toLocaleDateString()
                : "No date"}
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={isLoading}
              className="btn rounded-xl border-slate-200 bg-white text-slate-700 transition-all hover:scale-105 active:scale-95 hover:bg-slate-200 disabled:opacity-50 "
            >
              Cancel
            </button>

            {!isGraded && (
              <button
                type="button"
                onClick={handleGrade}
                disabled={isLoading || isGraded}
                className="btn rounded-xl border-none bg-teal-600 text-white transition-all hover:scale-105 active:scale-95 hover:bg-teal-700 disabled:opacity-50 "
              >
                {isLoading && (
                  <span className="loading loading-spinner loading-sm mr-2" />
                )}
                Submit Marks
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};;;

export default GradeAssignmentModal;
