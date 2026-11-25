import { useState } from "react";
import { toast } from "react-toastify";
import type {
  AssignmentAnswer,
  AssignmentQuestion,
  SubmittedAssignment,
} from "../../type/AssignmentType";

interface SubmitAssignmentModalProps {
  answers?: Record<string, string>;
  setAnswers?: React.Dispatch<React.SetStateAction<Record<string, string>>>;

  submission?: SubmittedAssignment;
  onCancel: () => void;
  onSubmit?: (answers: Record<string, string>) => Promise<boolean> | void;
  onGrade?: (
    questionMarks: Record<string, number | string>,
  ) => Promise<boolean>;
  mode?: "submit" | "view";
  description?: string;
  assignmentQuestions?: AssignmentQuestion[];
  assignmentAnswers?: AssignmentAnswer[];
  isLoading: boolean;
}

const SubmitAssignmentModal = ({
  answers,
  setAnswers,
  submission,
  onCancel,
  onSubmit,
  onGrade,
  mode = "submit",
  description,
  assignmentQuestions,
  assignmentAnswers,
  isLoading,
}: SubmitAssignmentModalProps) => {
  const [questionMarks, setQuestionMarks] = useState<
    Record<string, number | string>
  >({});

  const isGraded =
    submission?.obtainedMarks !== null && submission?.obtainedMarks !== 0;

  // Validate the entered marks and send them to the parent for grading
  const handleGrade = async () => {
    // Make sure at least one mark is entered
    if (Object.keys(questionMarks).length === 0) {
      toast.error("Please enter marks");
      return;
    }

    // Validate each question's marks
    for (const item of assignmentQuestions ?? []) {
      const marks = item.id === undefined ? undefined : questionMarks[item.id];

      if (marks === undefined || marks === "") {
        toast.error(
          `Please enter marks for question no. ${item.questionNumber}`,
        );
        return;
      }

      if (Number(marks) < 0 || Number(marks) > Number(item.marks)) {
        toast.error(`Invalid marks for question no. ${item.questionNumber}`);
        return;
      }
    }

    await onGrade?.(questionMarks);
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
        <div className="flex items-start justify-between">
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-slate-900 text-center">
              {mode === "view" ? "Submit Marks" : "Submit Assignment"}
            </h2>

            {mode === "view" && (
              <div className="mt-3 grid grid-cols-2 ">
                {/* Column 1 */}
                <div className="space-y-1 text-sm text-slate-500">
                  <p>
                    <span className="font-medium text-slate-700">Class:</span>{" "}
                    {submission?.class}
                  </p>

                  <p>
                    <span className="font-medium text-slate-700">Subject:</span>{" "}
                    {submission?.subject}
                  </p>

                  <p>
                    <span className="font-medium text-slate-700">Title:</span>{" "}
                    {submission?.assignmentTitle}
                  </p>
                  <p>
                    <span className="font-medium text-slate-700">
                      Description:
                    </span>{" "}
                    {submission?.description}
                  </p>
                </div>

                {/* Column 2 */}
                <div className="text-right text-sm text-slate-500">
                  <p>
                    <span className="font-medium text-slate-700">
                      Full Marks:
                    </span>{" "}
                    {submission?.fullMarks}
                  </p>

                  <p className="mt-1">
                    <span className="font-medium text-slate-700">
                      Pass Marks:
                    </span>{" "}
                    {submission?.passMarks}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        {mode === "submit" ? (
          <>
            <p className="mt-1">Description: {description}</p>

            <p className="mt-2 text-sm text-slate-500">
              Answer each question below. Your answers will be submitted
              together.
            </p>

            <div className="mt-5 max-h-[60vh] space-y-4 overflow-y-auto pr-1">
              {assignmentQuestions?.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  {/* Question header */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-sm font-semibold text-teal-700">
                        {item.questionNumber}
                      </span>

                      <div>
                        <p className="font-medium leading-6 text-slate-800">
                          {item.question}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                      {item.marks} marks
                    </span>
                  </div>

                  {/* Answer */}
                  <div className="mt-4">
                    <label className="mb-2 block text-sm font-medium text-slate-600">
                      Your answer
                    </label>

                    <textarea
                      value={answers?.[item.id ?? ""] ?? ""}
                      onChange={(e) =>
                        setAnswers &&
                        setAnswers((prev) => ({
                          ...prev,
                          [item.id ?? ""]: e.target.value,
                        }))
                      }
                      placeholder="Write your answer here..."
                      rows={1}
                      className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10"
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          // View mode: display the questions and the student's submitted answers
          <div className="mt-6 max-h-[60vh] space-y-4 overflow-y-auto">
            {assignmentQuestions
              ?.slice()
              //sorting in ascending order of question number
              .sort((a, b) => (a.questionNumber ?? 0) - (b.questionNumber ?? 0))
              .map((item) => {
                // Find the student's answer that matches the current question ID
                const answer = assignmentAnswers?.find(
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
                      <span className="text-sm font-medium text-slate-600">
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
                            setQuestionMarks?.((prev) => ({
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
        )}

        {/* Input marks */}
        <div className="mt-4 flex justify-end gap-3">
          {mode === "view" && (
            <div className="mr-auto flex items-center ">
              <div className="flex gap-5 text-sm text-slate-500">
                <p>
                  <span className="font-medium text-slate-700">Student:</span>{" "}
                  {submission?.studentName}
                </p>

                <p>
                  <span className="font-medium text-slate-700">
                    Submitted At:
                  </span>{" "}
                  {submission?.date
                    ? new Date(submission.date).toLocaleDateString()
                    : "No date"}
                </p>
              </div>
            </div>
          )}

          <div className="flex gap-2">
            {/* Common Cancel button */}
            <button
              type="button"
              onClick={onCancel}
              className="btn bg-white rounded-xl border-slate-200 text-slate-700 transition-all duration-200 hover:scale-105 active:scale-95 hover:bg-slate-200"
            >
              Cancel
            </button>

            {mode === "submit" ? (
              <button
                type="button"
                onClick={() => {
                  const hasEmptyAnswer = assignmentQuestions?.some(
                    (q) => !answers || !answers[q.id ?? ""]?.trim(),
                  );

                  if (hasEmptyAnswer) {
                    toast.error("Please answer all questions");
                    return;
                  }

                  onSubmit?.(answers ?? {});
                }}
                className="btn rounded-xl bg-teal-600 border-none text-white transition-all duration-200 hover:scale-105 active:scale-95 hover:bg-teal-700"
              >
                {isLoading && (
                  <span className="loading loading-spinner loading-sm mr-2"></span>
                )}
                Submit Assignment
              </button>
            ) : (
              <button
                type="button"
                onClick={handleGrade}
                disabled={isGraded}
                className="px-4 rounded-xl bg-teal-600 border-none text-white transition-all duration-200 enabled:hover:scale-105 enabled:active:scale-95 enabled:hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoading && (
                  <span className="loading loading-spinner loading-sm mr-2"></span>
                )}
                {isGraded ? "Submitted" : "Submit"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubmitAssignmentModal;
