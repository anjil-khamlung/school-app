import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { FiAward, FiCalendar, FiFileText, FiUser } from "react-icons/fi";
import { useClasses } from "../store/useClasses";
import { useAssignments } from "../store/useAssignments";
import BackLink from "../components/BackLink";
import { useSchoolStore } from "../store/useSchoolStore";

import { toast } from "react-toastify";
import ConfirmModal from "../components/modals/ConfirmModal";

const AssignmentDetails = () => {
  const { assignmentId } = useParams();
  const {
    assignments,
    getAssignments,
    submitAssignment,
    getAssignmentAnswers,
    getSubmittedAssignmentsForStudent,
  } = useAssignments();
  const { classes, getClasses } = useClasses();
  const { currentUser } = useSchoolStore();
  const isSubmitting = useRef(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const isStudent = currentUser?.role === "student";

  const storageKey = `assignment-draft-${assignmentId}`;

  const [isSubmissionChecked, setIsSubmissionChecked] = useState(false);

  // Load previously saved answers
  const [answers, setAnswers] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || "{}");
    } catch {
      return {};
    }
  });

  useEffect(() => {
    getAssignments();
    getClasses();
  }, []);

  // Check whether the student has already submitted
  useEffect(() => {
    if (!currentUser) return;

    if (!isStudent) {
      setIsSubmissionChecked(true);
      return;
    }

    let isActive = true;

    const checkSubmission = async () => {
      setIsSubmissionChecked(false);

      try {
        const submissions = await getSubmittedAssignmentsForStudent(
          currentUser.id,
        );

        const submission = submissions.find(
          (item) => item.assignmentId === assignmentId,
        );

        if (!isActive) return;

        if (!submission) {
          setIsSubmitted(false);
          return;
        }

        setIsSubmitted(true);

        // Remove saved draft because the assignment is already submitted
        localStorage.removeItem(storageKey);

        // Fetch previously submitted answers
        const submittedAnswers = await getAssignmentAnswers(submission.id);

        if (!isActive) return;

        const formattedAnswers = Object.fromEntries(
          submittedAnswers.map((item) => [item.questionId, item.answer ?? ""]),
        );

        setAnswers(formattedAnswers);
      } catch (error) {
        console.error("Error checking submission:", error);
      } finally {
        if (isActive) {
          setIsSubmissionChecked(true);
        }
      }
    };

    checkSubmission();

    return () => {
      isActive = false;
    };
  }, [
    currentUser?.id,
    assignmentId,
    isStudent,
    storageKey,
    getSubmittedAssignmentsForStudent,
    getAssignmentAnswers,
  ]);

  // Automatically save answers whenever they change
  useEffect(() => {
    if (!currentUser || !isStudent) return;

    // Wait until the submission status has been checked
    if (!isSubmissionChecked || isSubmitted) return;

    localStorage.setItem(storageKey, JSON.stringify(answers));
  }, [
    answers,
    storageKey,
    currentUser,
    isStudent,
    isSubmitted,
    isSubmissionChecked,
  ]);

  // Reset submission status and load the saved draft when switching assignments
  useEffect(() => {
    setIsSubmitted(false);
    setIsSubmissionChecked(false);

    try {
      setAnswers(JSON.parse(localStorage.getItem(storageKey) || "{}"));
    } catch {
      setAnswers({});
    }
  }, [assignmentId]);

  // Find the assignment matching the current URL parameter
  const assignment = assignments.find(
    (assignment) => assignment.id === assignmentId,
  );

  if (!assignment) {
    return (
      <div className="mx-auto max-w-3xl p-8">
        <BackLink text="Back to assignments" />

        <p className="mt-10 text-center text-slate-500">
          Assignment not found.
        </p>
      </div>
    );
  }

  const selectedClass = classes.find(
    (cls) => cls.id === assignment.classSubjectId,
  );

  const dueDate = new Date(assignment.dueDate);
  const isPastDueDate = new Date() > dueDate;
  const questions = assignment.assignmentQuestions ?? [];

  // submit assignment
  const handleSubmit = async (
    assignmentId: string,
    answers: Record<string, string>,
  ) => {
    if (!currentUser || isSubmitting.current || isSubmitted) return;

    isSubmitting.current = true;
    setIsLoading(true);

    try {
      const success = await submitAssignment(
        assignmentId,
        currentUser.id,
        answers,
      );

      if (!success) {
        toast.error("Failed to submit assignment");
        return;
      }

      setIsSubmitted(true);
      localStorage.removeItem(storageKey);

      toast.success("Assignment submitted successfully");
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    } finally {
      isSubmitting.current = false;
      setIsLoading(false);
      setShowConfirmModal(false);
    }
  };

  return (
    <>
      <div className="mx-auto max-w-4xl p-6 xl:p-8">
        <BackLink text="Back to assignments" />

        {/* Header */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
              <FiFileText size={26} />
            </div>

            <div className="min-w-0">
              <h1 className="text-2xl font-bold text-slate-900">
                {assignment.title}
              </h1>
              <p className="mt-1 text-sm font-medium text-teal-600">
                {selectedClass?.subject?.subjectName || "Unknown Subject"}
                {" • "}
                {selectedClass?.class?.className || "Unknown Class"}
              </p>
            </div>
          </div>

          {assignment.description && (
            <p className="mt-5 text-sm leading-6 text-slate-600">
              {assignment.description}
            </p>
          )}

          {/* Info */}
          <div className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-3">
            <div className="flex items-center gap-3">
              <FiUser size={18} className="text-teal-500" />
              <div>
                <p className="text-xs text-slate-400">Teacher</p>
                <p className="text-sm font-semibold text-slate-700">
                  {assignment.users?.name || "Unknown"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <FiCalendar size={18} className="text-orange-500" />
              <div>
                <p className="text-xs text-slate-400">Due date</p>
                <p className="text-sm font-semibold text-slate-700">
                  {dueDate.toLocaleDateString()}
                </p>
                <p
                  className={`text-xs font-medium ${
                    isPastDueDate ? "text-red-500" : "text-emerald-600"
                  }`}
                >
                  {isPastDueDate ? "Deadline passed" : "Open for submission"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <FiAward size={18} className="text-teal-500" />
              <div>
                <p className="text-xs text-slate-400">Marks</p>
                <p className="text-sm font-semibold text-slate-700">
                  Full {assignment.fullMarks ?? 0} • Pass{" "}
                  {assignment.passMarks ?? 0}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-3 sm:p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Questions ({questions.length})
          </h2>

          <div className="mt-5 max-h-[60vh] space-y-4 overflow-y-auto pr-1">
            {questions.map((q, index) => (
              <div
                key={q.id ?? index}
                className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm"
              >
                {/* Question header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-sm font-semibold text-teal-700">
                      {index + 1}
                    </span>

                    <p className="min-w-0 wrap-break-word pt-1 font-medium leading-6 text-slate-800">
                      {q.question}
                    </p>
                  </div>

                  {/* Marks */}
                  <span className="shrink-0 rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
                    {q.marks} marks
                  </span>
                </div>
                {/* Answer - Only for students who haven't submitted and are before deadline */}
                {isStudent && (
                  <div className="mt-4">
                    <label className="mb-2 block text-sm font-medium text-slate-600">
                      Your answer
                    </label>

                    <textarea
                      value={answers?.[q.id ?? ""] ?? ""}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          [q.id ?? ""]: e.target.value,
                        }))
                      }
                      disabled={isSubmitted || isPastDueDate}
                      placeholder="Write your answer here..."
                      rows={2}
                      className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          {isStudent && (
            <div className="mt-5 flex justify-end">
              {isSubmitted ? (
                <span className="rounded-xl bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-600">
                  Submitted
                </span>
              ) : isPastDueDate ? (
                <span className="rounded-xl bg-red-50 px-4 py-2 text-sm font-semibold text-red-600">
                  Deadline Passed
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    // Prevent submission if all answers are empty
                    if (
                      questions.some(
                        (question) =>
                          question.id == null || !answers[question.id]?.trim(),
                      )
                    ) {
                      toast.error(
                        "Please answer all questions before submitting",
                        {
                          toastId: "incomplete-answers",
                        }
                      );
                      return;
                    }
                    setShowConfirmModal(true);
                  }}
                  disabled={isLoading}
                  className="btn rounded-xl border-none bg-teal-600 text-white transition-all duration-200 hover:scale-105 active:scale-95 hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Submit Assignment
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      {/* Confirm modal for submission confirmation */}
      {showConfirmModal && (
        <ConfirmModal
          type="submit"
          title="Confirm Submission"
          message="Are you sure you want to submit your answers? You won't be able to edit them after submission."
          onCancel={() => {
            setShowConfirmModal(false);
          }}
          onConfirm={() => handleSubmit(assignment.id, answers)}
          confirmButtonText="Submit"
          isLoading={isLoading}
        />
      )}
    </>
  );
};

export default AssignmentDetails;
