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

      {/* Header */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
            <FiBookOpen size={26} />
          </div>

          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-slate-900">
              {item.class?.className}
            </h1>
            <p className="mt-1 text-sm text-teal-500">
              {item.subject?.subjectName}
            </p>
          </div>
        </div>

        {/* Info */}
        <div className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <FiUser size={18} className="text-orange-500" />
            <div>
              <p className="text-xs text-slate-400">Teacher</p>
              <p className="text-sm font-semibold text-slate-700">
                {teacher?.name || "Teacher not assigned"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <FiClock size={18} className="text-orange-500" />
            <div>
              <p className="text-xs text-slate-400">Time</p>
              <p className="text-sm font-semibold text-slate-700">
                {item.time}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <FiUsers size={18} className="text-teal-500" />
            <div>
              <p className="text-xs text-slate-400">Enrolled</p>
              <p className="text-sm font-semibold text-slate-700">
                {students.length}{" "}
                {students.length === 1 ? "student" : "students"}
              </p>
            </div>
          </div>
        </div>
      </div>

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
