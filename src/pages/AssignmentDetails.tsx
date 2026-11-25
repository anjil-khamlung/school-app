import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { FiAward, FiCalendar, FiFileText, FiUser } from "react-icons/fi";
import { useClasses } from "../store/useClasses";
import { useAssignments } from "../store/useAssignments";
import BackLink from "../components/BackLink";
import { useSchoolStore } from "../store/useSchoolStore";
import SubmitAssignmentModal from "../components/modals/SubmitAssignmentsModal";
import { toast } from "react-toastify";

const AssignmentDetails = () => {
  const { assignmentId } = useParams();
  const {
    assignments,
    getAssignments,
    submitAssignment,
    getSubmittedAssignmentsForStudent,
  } = useAssignments();
  const { classes, getClasses } = useClasses();
  const { currentUser } = useSchoolStore();

  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<
    string | null
  >(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const isSubmitting = useRef(false);
  const isSubmittedRef = useRef(false);

  const storageKey = `assignment-draft-${assignmentId}`;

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

  // Automatically save answers whenever they change
  useEffect(() => {
    // Don't save drafts after successful submission
    if (isSubmittedRef.current) return;

    localStorage.setItem(storageKey, JSON.stringify(answers));
  }, [answers, storageKey]);

  const assignment = assignments.find(
    (assignment) => assignment.id === assignmentId,
  );

  //Check whether the student has already submitted
  useEffect(() => {
    if (!currentUser) return;

    const checkSubmission = async () => {
      const submissions = await getSubmittedAssignmentsForStudent(
        currentUser.id,
      );

      const submitted = submissions.some(
        (submission) => submission.assignmentId === assignmentId,
      );

      setIsSubmitted(submitted);

      if (submitted) {
        isSubmittedRef.current = true;
        localStorage.removeItem(storageKey);
      }
    };

    checkSubmission();
  }, [currentUser, assignmentId, storageKey]);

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
    if (!currentUser) return false;

    const assignment = assignments.find(
      (assignment) => assignment.id === assignmentId,
    );

    if (!assignment) return false;

    const success = await submitAssignment(
      assignmentId,
      currentUser.id,
      answers,
    );

    if (success) {
      // Prevent the auto-save effect from recreating the draft
      isSubmittedRef.current = true;

      setIsSubmitted(true);
      setAnswers({});

      // Completely remove the current assignment's draft
      localStorage.removeItem(storageKey);

      setShowSubmitForm(false);
      toast.success("Assignment submitted successfully");
    } else {
      toast.error("Failed to submit assignment");
    }

    return success;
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

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:p-8">
          <h2 className="text-lg font-bold text-slate-900">
            Questions ({questions.length})
          </h2>

          {questions.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              This assignment has no questions.
            </p>
          ) : (
            <>
              <ol className="mt-4 space-y-3">
                {questions.map((q, index) => (
                  <li
                    key={q.id ?? index}
                    className="flex gap-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-700"
                  >
                    <span className="font-bold text-teal-600">
                      {index + 1}.
                    </span>
                    <span>{q.question}</span>
                  </li>
                ))}
              </ol>
              {currentUser?.role === "student" && (
                <>
                  {isSubmitted ? (
                    <button
                      disabled
                      className="mt-6 flex cursor-not-allowed items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-600 "
                    >
                      Already Submitted
                    </button>
                  ) : (
                    !isPastDueDate && (
                      <button
                        onClick={() => {
                          setSelectedAssignmentId(assignment.id);
                          setShowSubmitForm(true);
                        }}
                        className="btn  border-none mt-4 rounded-xl bg-teal-600 text-white transition-all duration-200 hover:scale-105 active:scale-95 hover:bg-teal-700"
                      >
                        Give Answers
                      </button>
                    )
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>

      {showSubmitForm && (
        <SubmitAssignmentModal
          mode="submit"
          answers={answers}
          setAnswers={setAnswers}
          description={assignment.description}
          isLoading={isLoading}
          assignmentQuestions={assignment.assignmentQuestions}
          onCancel={() => {
            setShowSubmitForm(false);
          }}
          onSubmit={async (answers) => {
            if (!selectedAssignmentId) return false;

            // Prevent rapid clicks
            if (isSubmitting.current) return false;

            isSubmitting.current = true;
            setIsLoading(true);

            try {
              const success = await handleSubmit(selectedAssignmentId, answers);

              if (!success) return false;

              setShowSubmitForm(false);
              setSelectedAssignmentId(null);

              return true;
            } catch (error) {
              console.error(error);
              toast.error("Something went wrong");
              return false;
            } finally {
              isSubmitting.current = false;
              setIsLoading(false);
            }
          }}
        />
      )}
    </>
  );
};

export default AssignmentDetails;
