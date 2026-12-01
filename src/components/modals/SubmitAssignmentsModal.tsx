import { useState } from "react";
import { toast } from "react-toastify";
import type {
  AssignmentAnswer,
  AssignmentQuestion,
  SubmittedAssignment,
} from "../../type/AssignmentType";
import QuestionAnswerCard from "../cards/QuestionAnswerCard";

interface GradeAssignmentModalProps {
  submission: SubmittedAssignment;
  onCancel: () => void;
  onGrade: (questionMarks: Record<string, string>) => Promise<boolean>;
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
  const [questionMarks, setQuestionMarks] = useState<Record<string, string>>({});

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
        <QuestionAnswerCard
          questions={assignmentQuestions}
          mode="teacher"
          assignmentAnswers={assignmentAnswers}
          questionMarks={questionMarks}
          setQuestionMarks={setQuestionMarks}
          isGraded={isGraded}
        />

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
