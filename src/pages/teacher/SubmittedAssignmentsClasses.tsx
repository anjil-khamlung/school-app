import { FiBookOpen } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useSchoolStore } from "../../store/useSchoolStore";
import { useAssignments } from "../../store/useAssignments";
import { useClasses } from "../../store/useClasses";
import DashboardCard from "../../components/cards/DashboardCard";
import { useEffect, useState } from "react";
import type { SubmittedAssignment } from "../../type/AssignmentType";
import Loader from "../../components/Loader";

const SubmittedAssignmentClasses = () => {
  const navigate = useNavigate();

  const { currentUser } = useSchoolStore();
  const { assignments, getAssignments, getSubmittedAssignmentsForTeacher } =
    useAssignments();
  const { classes, getClasses } = useClasses();
  const [submissions, setSubmissions] = useState<SubmittedAssignment[]>([]);
  const [loading, setLoading] = useState(false);

  //fetch classes, assignments and submitedAssignments of teacher
  useEffect(() => {
    setLoading(true);

    const loadData = async () => {
      try {
        await getClasses();
        await getAssignments();

        if (currentUser) {
          const data = await getSubmittedAssignmentsForTeacher(currentUser.id);

          setSubmissions(data);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [
    currentUser,
    getClasses,
    getAssignments,
    getSubmittedAssignmentsForTeacher,
  ]);

  if (!currentUser) return null;

  // Only assignments created by the current teacher
  const myAssignments = assignments.filter(
    (assignment) => assignment.teacherId === currentUser.id,
  );

  // Find the actual class objects
  const myClasses = [
    ...new Map(
      myAssignments
        .map((assignment) =>
          classes.find((item) => item.id === assignment.classSubjectId),
        )
        .filter(Boolean)
        .map((classSubject) => [classSubject!.id, classSubject]),
    ).values(),
  ];

  // loading spinner
  if (loading) {
    return <Loader />;
  }

  return (
    <div className="mx-auto w-full max-w-7xl p-2 lg:p-4">
      {/* Header */}
      <div className="mb-6">
        <p className="text-sm font-semibold text-teal-600">Teacher Portal</p>

        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Available Assignments
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Select a class to view submitted assignments.
        </p>
      </div>

      {/* Classes */}
      {myClasses.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <FiBookOpen size={40} className="mx-auto text-slate-300" />

          <h2 className="mt-4 text-lg font-semibold text-slate-700">
            No classes found
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            You haven't created any assignments yet.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {myClasses.map((classItem) => {
            if (!classItem) return null;

            const totalSubmissions = submissions.filter((submission) =>
              assignments.some(
                (assignment) =>
                  assignment.id === submission.assignmentId &&
                  assignment.classSubjectId === classItem.id &&
                  assignment.teacherId === currentUser.id,
              ),
            ).length;

            return (
              <DashboardCard
                key={classItem.id}
                title={classItem.class?.className ?? "No class name"}
                subject={classItem.subject?.subjectName}
                value={totalSubmissions}
                icon={FiBookOpen}
                iconStyle="bg-teal-50 text-teal-600"
                textStyle="text-teal-600"
                buttonText="View submissions"
                onClick={() =>
                  navigate(`/teacher/submittedAssignments/${classItem.id}`)
                }
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SubmittedAssignmentClasses;
