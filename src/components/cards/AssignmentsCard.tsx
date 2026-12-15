import {
  FiCalendar,
  FiCheck,
  FiEdit2,
  FiFileText,
  FiTrash2,
  FiUser,
  FiX,
} from "react-icons/fi";
import type { User } from "../../type/type";
import type { Assignment, Result } from "../../type/AssignmentType";
import type { Class } from "../../type/classType";
import ResultModal from "../modals/ResultModal";
import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useAssignments } from "../../store/useAssignments";
import { toast } from "react-toastify";
import ConfirmModal from "../modals/ConfirmModal";

interface AssignmentCardProps {
  assignment: Assignment;
  classes: Class[];
  isSubmitted: boolean;
  submittedCount: number;
  handleDelete: (assignmentId: string) => void;
  handleEdit: (assignmentId: string) => void;
  user: User;
  result: Result | undefined;
  obtainedMarks: number | null | undefined;
  refreshData: () => Promise<void>;
}

const AssignmentCard = ({
  assignment,
  classes,
  isSubmitted,
  submittedCount,
  handleDelete,
  handleEdit,
  user,
  result,
  obtainedMarks,
  refreshData,
}: AssignmentCardProps) => {
  const [isResultOpen, setIsResultOpen] = useState(false);
  const { submitAssignment, checkAssignmentSubmissions } = useAssignments();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const isSubmittingRef = useRef(false);
  const navigate = useNavigate();
  const isTeacher = user?.role === "teacher";
  const isStudent = user?.role === "student";

  const today = new Date();
  const dueDate = new Date(assignment.dueDate);

  //check if submission date is over
  const isPastDueDate = today > dueDate;


  const [hasSubmissions, setHasSubmissions] = useState<boolean | null>(null);

  useEffect(() => {
    const check = async () => {
      const result = await checkAssignmentSubmissions(assignment.id);
      setHasSubmissions(result);
    };

    check();
  }, [assignment.id]);

  const selectedClass = classes.find(
    (item) => item.id === assignment.classSubjectId,
  );

  // Validate the student's answers and open the confirmation modal before submitting
  const handleSubmit = () => {
    if (isSubmitted || isPastDueDate) return;

    const storageKey = `assignment-draft-${assignment.id}`;

    let answers: Record<string, string>;

    try {
      answers = JSON.parse(localStorage.getItem(storageKey) || "{}");
    } catch {
      toast.error("Unable to load saved answers");
      return;
    }

    const questions = assignment.assignmentQuestions ?? [];

    if (
      questions.length === 0 ||
      questions.some(
        (question) => !question.id || !answers[question.id]?.trim(),
      )
    ) {
      toast.error("Please answer all questions before submitting", {
        toastId: "incomplete-answers",
      });
      return;
    }

    setShowConfirmModal(true);
  };

  // Submit the assignment after the student confirms, then refresh the submission data
  const handleConfirmSubmit = async () => {
    if (isSubmittingRef.current || isSubmitted) return;

    const storageKey = `assignment-draft-${assignment.id}`;

    try {
      const answers = JSON.parse(localStorage.getItem(storageKey) || "{}");

      isSubmittingRef.current = true;
      setIsSubmitting(true);

      const success = await submitAssignment(assignment.id, user.id, answers);

      if (!success) {
        toast.error("Failed to submit assignment");
        return;
      }

      localStorage.removeItem(storageKey);

      // Refresh parent data so the card receives the updated isSubmitted prop
      await refreshData();

      toast.success("Assignment submitted successfully");
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      setShowConfirmModal(false);
    }
  };

  return (
    <>
      <div className="group rounded-2xl border border-slate-200 bg-white p-5 xl:p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-teal-200 hover:shadow-xl">
        {/* Top */}
        <div className="flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={() =>
              navigate(`/${user.role}/assignments/${assignment.id}`)
            }
            className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl bg-teal-50 text-teal-600 transition-all duration-200 active:scale-95 hover:scale-105 group-hover:bg-teal-600 group-hover:text-white"
          >
            <FiFileText size={23} />
          </button>

          {/* Teacher Submission Count */}
          {isTeacher ? (
            <div className="rounded-xl bg-emerald-50 p-2">
              <p className="text-xs font-medium text-slate-500">Submitted</p>
              <p className="text-center text-base font-bold text-emerald-600">
                {submittedCount}
              </p>
            </div>
          ) : isStudent && isSubmitted ? (
            <button
              type="button"
              onClick={() => setIsResultOpen(true)}
              className="rounded-xl bg-slate-50 px-3 py-2 cursor-pointer hover:bg-slate-200"
            >
              <p className="text-xs font-medium text-emerald-600 active:scale-95">
                See Result
              </p>
            </button>
          ) : isStudent && isPastDueDate ? (
            <p className="rounded-xl bg-red-50 px-3 py-1 text-xs font-medium text-red-600">
              Fail
            </p>
          ) : null}
        </div>

        {/* Title */}
        <h2 className="mt-5 min-h-7 line-clamp-1 text-xl font-bold text-slate-900">
          {assignment.title}
        </h2>

        {/* Subject */}
        <p className="mt-1 min-h-5 text-sm font-medium text-teal-600">
          {selectedClass?.subject?.subjectName || "Unknown Subject"}
        </p>

        {/* Description */}
        <p className="mt-3 min-h-10 line-clamp-2 text-sm leading-6 text-slate-600">
          {assignment.description}
        </p>

        {/* Class */}
        <div className="mt-5 flex min-h-5 items-center gap-2 text-sm text-orange-500">
          <FiFileText size={16} />
          <span>{selectedClass?.class?.className || "Unknown Class"}</span>
        </div>

        {/* Teacher */}
        <div className="mt-3 flex min-h-5 items-center gap-2 text-sm text-teal-500">
          <FiUser size={16} />
          <span>{assignment.users?.name}</span>
        </div>

        {/* Due Date */}
        <div className="mt-4 flex min-h-6 items-center gap-2 border-t border-slate-100 pt-4 text-sm font-bold text-slate-500">
          <FiCalendar size={16} />
          <span>Due: {new Date(assignment.dueDate).toLocaleDateString()}</span>
        </div>

        {/* Teacher Edit + Delete */}
        {isTeacher && assignment.teacherId === user?.id && (
          <div className="mt-5 flex gap-2">
            <button
              type="button"
              onClick={() => handleEdit(assignment.id)}
              disabled={hasSubmissions !== false}
              title={
                hasSubmissions
                  ? "Cannot edit because students haveb submitted"
                  : ""
              }
              className="btn min-w-0 flex-1  rounded-xl border-none bg-orange-50 text-orange-600 transition-all duration-200 enabled:hover:scale-105 enabled:active:scale-95 enabled:hover:bg-orange-200 disabled:cursor-not-allowed! disabled:opacity-70 disabled:pointer-events-auto"
            >
              <FiEdit2 size={16} className="shrink-0" />
              Edit
            </button>

            <button
              type="button"
              onClick={() => handleDelete(assignment.id)}
              className="btn min-w-0 flex-1 border-none rounded-xl bg-red-50  text-red-600 transition-all duration-200 hover:scale-105 active:scale-95  hover:bg-red-200"
            >
              <FiTrash2 size={16} className="shrink-0" />
              Delete
            </button>
          </div>
        )}

        {/* Student Submit */}
        {isStudent && (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitted || isPastDueDate || isSubmitting}
            className={`mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-all hover:scale-105 active:scale-95 ${
              isSubmitted
                ? "cursor-not-allowed bg-emerald-50 text-emerald-600 "
                : isPastDueDate
                  ? "cursor-not-allowed bg-red-50 text-red-600"
                  : "bg-teal-600 text-white hover:bg-teal-700"
            }`}
          >
            {isSubmitting ? (
              <span className="loading loading-spinner loading-sm" />
            ) : isSubmitted ? (
              <FiCheck size={17} />
            ) : isPastDueDate ? (
              <FiX size={17} />
            ) : (
              <FiCheck size={17} />
            )}

            {isSubmitting
              ? "Submitting..."
              : isSubmitted
                ? "Submitted"
                : isPastDueDate
                  ? "Deadline Passed"
                  : "Submit"}
          </button>
        )}
      </div>

      {/* See result  */}
      <ResultModal
        isOpen={isResultOpen}
        onClose={() => setIsResultOpen(false)}
        obtainedMarks={obtainedMarks}
        result={result}
        fullMarks={assignment.fullMarks ?? 0}
        passMarks={assignment.passMarks ?? 0}
      />

      {/* Confirm modal for submission confirmation */}
      {showConfirmModal && (
        <ConfirmModal
          type="submit"
          title="Confirm Submission"
          message="Are you sure you want to submit your answers? You won't be able to edit them after submission."
          onCancel={() => setShowConfirmModal(false)}
          onConfirm={handleConfirmSubmit}
          confirmButtonText="Submit"
          isLoading={isSubmitting}
        />
      )}
    </>
  );
};

export default AssignmentCard;
