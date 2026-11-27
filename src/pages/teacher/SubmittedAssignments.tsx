import { useEffect, useRef, useState } from "react";
import {  useParams } from "react-router-dom";
import {
  FiBookOpen,
  FiCalendar,
  FiCircle,
  FiFileText,
  FiUser,
} from "react-icons/fi";

import { useAssignments } from "../../store/useAssignments";
import { useSchoolStore } from "../../store/useSchoolStore";

import type { SubmittedAssignment } from "../../type/AssignmentType";
import SubmitAssignmentModal from "../../components/modals/SubmitAssignmentsModal";
import { toast } from "react-toastify";
import { useClasses } from "../../store/useClasses";
import Loader from "../../components/Loader";
import BackLink from "../../components/BackLink";

const SubmittedAssignments = () => {
  const { classSubjectId } = useParams();

  const {
    assignments,
    getSubmittedAssignmentsForTeacher,
    getAssignments,
    updateAnswerMarks,
  } = useAssignments();

  const { classes, getClasses } = useClasses();

  const { currentUser } = useSchoolStore();

  const [selectedSubmission, setSelectedSubmission] =
    useState<SubmittedAssignment | null>(null);

  const [submissions, setSubmissions] = useState<SubmittedAssignment[]>([]);
  const isSubmitting = useRef(false);
  const [isLoading, setIsLoading] = useState(false);

  // fetch classes,assignments
  useEffect(() => {
    getClasses();
    getAssignments();
  }, [getClasses, getAssignments]);

  // filter submissions
  useEffect(() => {
    const loadSubmissions = async () => {
      if (!currentUser || !classSubjectId) {
        setSubmissions([]);
        return;
      }

      setIsLoading(true);

      try {
        const data = await getSubmittedAssignmentsForTeacher(currentUser.id);

        const classSubjectIds = classes
          .filter((item) => item.id === classSubjectId)
          .map((item) => item.id);

        const assignmentIds = assignments
          .filter((assignment) =>
            classSubjectIds.includes(assignment.classSubjectId),
          )
          .map((assignment) => assignment.id);

        const filteredSubmissions = data.filter((submission) =>
          assignmentIds.includes(submission.assignmentId),
        );

        setSubmissions(filteredSubmissions);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    loadSubmissions();
  }, [
    currentUser,
    classSubjectId,
    assignments,
    classes,
    getSubmittedAssignmentsForTeacher,
  ]);

  const currentClass = classes.find((cls) => cls.id === classSubjectId);
  const className = currentClass?.class?.className;
  const subject = currentClass?.subject?.subjectName;

  return (
    <div className="mx-auto w-full max-w-7xl p-3 sm:p-4 lg:p-6">
      {/* Header */}
      <div className="mb-6">
        <BackLink text="Back to available assignments" />

        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mr-2 sm:mr-4">
            Submitted Assignments
          </h1>
          <FiCircle size={7} className="fill-orange-400 text-orange-400" />

          <span className="rounded-lg  text-md font-semibold text-orange-600 mr-2">
            {className}
          </span>

          <FiCircle size={7} className="fill-teal-400 text-teal-400" />

          <span className="text-md font-medium text-teal-600">{subject}</span>
        </div>

        <p className="mt-2 text-sm text-slate-500">
          View assignments submitted by students for this class.
        </p>
      </div>

      {/* Submissions */}
      {isLoading ? (
        <Loader />
      ) : submissions.length === 0 ? (
        <div className="flex min-h-87.5 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-teal-50">
            <FiFileText className="text-2xl text-teal-600 " />
          </div>

          <h2 className="mt-5 text-lg font-semibold text-slate-900">
            No submissions yet
          </h2>

          <p className="mt-2 max-w-md text-sm text-slate-500">
            Students have not submitted any assignments for this class yet.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {submissions.map((submission) => (
            <div
              key={submission.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-semibold text-slate-900 wrap-break-word">
                    {submission.assignmentTitle}
                  </h2>

                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-500">
                    <span className="flex items-center gap-1 min-w-0">
                      <FiUser className="shrink-0" />
                      <span className="wrap-break-word">
                        {submission.studentName}
                      </span>
                    </span>

                    <span className="flex items-center gap-1">
                      <FiFileText className="shrink-0" />
                      {submission.class}
                    </span>

                    <span className="flex items-center gap-1">
                      <FiBookOpen className="shrink-0" />
                      {submission.subject}
                    </span>

                    <span className="flex items-center gap-1">
                      <FiCalendar className="shrink-0" />
                      {submission.date
                        ? new Date(submission.date).toLocaleDateString()
                        : "No date"}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedSubmission(submission)}
                  className="shrink-0 rounded-lg bg-teal-50 p-2"
                  aria-label="View submission"
                >
                  <FiFileText className="text-xl text-teal-600" />
                </button>
              </div>

              {/* Submission preview */}
              <div className="mt-5 min-w-0 rounded-xl bg-slate-50 p-3 sm:p-4">
                <p className="line-clamp-2 wrap-break-word text-sm leading-6 text-slate-700">
                  {submission.content}
                </p>

                <button
                  type="button"
                  onClick={() => setSelectedSubmission(submission)}
                  className="mt-3 cursor-pointer text-sm font-semibold text-teal-600 hover:text-teal-700 active:scale-95"
                >
                  Check assignment
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* View submission modal */}
      {selectedSubmission && (
        <SubmitAssignmentModal
          mode="view"
          isLoading={isLoading}
          submission={selectedSubmission}
          assignmentQuestions={selectedSubmission.assignmentQuestions}
          assignmentAnswers={selectedSubmission.assignmentAnswers}
          onCancel={() => setSelectedSubmission(null)}
          onGrade={async (questionMarks) => {
            // Prevent rapid clicks
            if (isSubmitting.current) return false;

            isSubmitting.current = true;
            setIsLoading(true);

            try {
              const success = await updateAnswerMarks(
                questionMarks,
                selectedSubmission.assignmentAnswers,
              );

              if (!success) {
                toast.error("Failed to update marks");
                return false;
              }

              toast.success("Marks updated successfully");
              setSelectedSubmission(null);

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
    </div>
  );
};

export default SubmittedAssignments;
