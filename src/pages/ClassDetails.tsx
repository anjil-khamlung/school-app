import { useEffect } from "react";
import {  useParams } from "react-router-dom";
import {
  FiBookOpen,
  FiClock,
  FiUser,
  FiUsers,
} from "react-icons/fi";
import { useUsers } from "../store/useUsers";
import { useClasses } from "../store/useClasses";
import BackLink from "../components/BackLink";
import DetailsCard from "../components/cards/DetailsCard";

const ClassDetails = () => {
  const { classId } = useParams();
  const { users, getUsers } = useUsers();
  const { classes, getClasses } = useClasses();

  useEffect(() => {
    getUsers();
    getClasses();
  }, []);

  const item = classes.find((cls) => cls.id === classId);

  if (!item) {
    return (
      <div className="mx-auto max-w-3xl p-8">
      <BackLink text="Back to classes" />
        <p className="mt-10 text-center text-slate-500">Class not found.</p>
      </div>
    );
  }

  const teacher = users.find((user) => user.id === item.teacherId);

  // Resolve each joined student's id to a user record
  const students = (item.classesJoined ?? []).map((joined) => ({
    id: joined.studentId,
    name:
      users.find((user) => user.id === joined.studentId)?.name ?? "Unknown student",
  }));

  return (
    <div className="mx-auto max-w-4xl p-6 xl:p-8">
      <BackLink text="Back to classes" />

      {/* Header  */}
      <DetailsCard
        icon={<FiBookOpen size={26} />}
        title={item.class?.className || "Unknown Class"}
        subtitle={item.subject?.subjectName || "Unknown Subject"}
        info={[
          {
            icon: <FiUser size={18} />,
            label: "Teacher",
            value: teacher?.name || "Teacher not assigned",
            color: "text-orange-500",
          },
          {
            icon: <FiClock size={18} />,
            label: "Time",
            value: item.time,
            color: "text-orange-500",
          },
          {
            icon: <FiUsers size={18} />,
            label: "Enrolled",
            value: `${students.length} ${
              students.length === 1 ? "student" : "students"
            }`,
            color: "text-teal-500",
          },
        ]}
      />

      {/* Students */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:p-8">
        <h2 className="text-lg font-bold text-slate-900">Enrolled Students</h2>

        {students.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            No students have joined this class yet.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {students.map((student) => (
              <li key={student.id} className="flex items-center gap-3 py-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-50 text-sm font-semibold text-teal-600">
                  {student.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium text-slate-700">
                  {student.name}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default ClassDetails;
