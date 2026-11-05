import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FiArrowLeft,
  FiAward,
  FiCalendar,
  FiFileText,
  FiUser,
} from "react-icons/fi";
import { useClasses } from "../store/useClasses";
import { useAssignments } from "../store/useAssignments";


const AssignmentDetails = () => {
  const { assignmentId } = useParams();
  const navigate = useNavigate();

  const { assignments, getAssignments } = useAssignments();
  const { classes, getClasses } = useClasses();

  useEffect(() => {
    getAssignments();
    getClasses();
  }, []);

  const assignment = assignments.find((a) => (a.id) === assignmentId);

  if (!assignment) {
    return (
      <div className="mx-auto max-w-3xl p-8">
        <button
          onClick={() => navigate(-1)}
          className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-500 hover:text-teal-600"
        >
          <FiArrowLeft size={16} />
          Back to assignments
        </button>
        <p className="mt-10 text-center text-slate-500">
          Assignment not found.
        </p>
      </div>
    );
  }

  const selectedClass = classes.find((c) => c.id === assignment.classSubjectId);
  const dueDate = new Date(assignment.dueDate);
  const isPastDueDate = new Date() > dueDate;


  const questions = assignment.assignmentQuestions ?? [];

  return (
    <div className="mx-auto max-w-4xl p-6 xl:p-8">
      <button
        onClick={() => navigate(-1)}
        className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-teal-600"
      >
        <FiArrowLeft size={16} />
        Back to assignments
      </button>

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
            <ol className="mt-4 space-y-3">
              {questions.map((q, index) => (
                <li
                  key={q.id ?? index}
                  className="flex gap-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-700"
                >
                  <span className="font-bold text-teal-600">{index + 1}.</span>
                  <span>{q.question}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      
    </div>
  );
};

export default AssignmentDetails;
