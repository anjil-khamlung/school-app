import { FiBookOpen, FiEdit2, FiTrash2, FiUser, FiUsers } from "react-icons/fi";
import type { User } from "../../type/type";
import type { Class } from "../../type/classType";
import { useUsers } from "../../store/useUsers";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

interface ClassCardProps {
  item: Class;
  handleEdit: (classId: string) => void;
  handleDelete: (classId: string) => void;
  handleJoinClass: (classId: string) => void;
  user: User;
}

const ClassCard = ({
  item,
  handleEdit,
  handleDelete,
  handleJoinClass,
  user,
}: ClassCardProps) => {
  const { users, getUsers } = useUsers();

  const isTeacher = user.role === "teacher";
  const isStudent = user.role === "student";
  const navigate = useNavigate();

  useEffect(() => {
    getUsers();
  }, []);

  const teacher = users.find((user) => user.id === item.teacherId);

  //has this student joined this class
  const studentJoined =
    isStudent &&
    item.classesJoined?.some((student) => student.studentId === user.id);

  //has any student joined this class
  const hasStudents = (item.classesJoined?.length ?? 0) > 0;

  const totalStudents = item.classesJoined?.length ?? 0;

  return (
    <div className="group rounded-2xl border  border-slate-200 bg-white p-5 xl:p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-teal-200 hover:shadow-xl">
      {/* Top */}
      <div className="flex items-start justify-between">
        <button
          onClick={() => navigate(`/${user.role}/classes/${item.id}`)}
          aria-label="Open class details"
          className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl bg-teal-50 text-teal-600 transition-all active:scale-95 group-hover:bg-teal-600 group-hover:text-white hover:scale-105"
        >
          <FiBookOpen size={23} />
        </button>
      </div>

      {/* Name */}
      <h2 className="mt-5 text-xl font-bold text-slate-900">
        {item.class?.className}
      </h2>

      {/* Subject */}
      <p className="mt-2 text-sm text-teal-500">{item.subject?.subjectName}</p>

      {/* Teacher */}
      <div className="mt-3 flex items-center gap-2 text-sm text-orange-500">
        <FiUser size={16} />
        <span>{teacher?.name || "Teacher not assigned"}</span>
      </div>

      {/* Time */}
      <p className="mt-2 text-sm font-bold text-slate-500">{item.time}</p>

      {/* Students */}
      <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-sm text-teal-500">
        <FiUsers size={16} />

        <span>
          {totalStudents} {totalStudents === 1 ? "Student" : "Students"}
        </span>
      </div>

      {/* Teacher controls */}
      {isTeacher && (
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <button
            onClick={() => handleEdit(item.id)}
            disabled={hasStudents}
            title={hasStudents ? "Cannot edit because students have already joined":""}
            className="btn  min-w-0 flex-1  rounded-xl border-none bg-orange-50 text-orange-600 transition-all duration-200 enabled:hover:scale-105 enabled:active:scale-95 enabled:hover:bg-orange-200 disabled:cursor-not-allowed! disabled:opacity-70 disabled:pointer-events-auto "
          >
            <FiEdit2 size={16} className="shrink-0" />
            Edit
          </button>

          <button
            type="button"
            onClick={() => handleDelete(item.id)}
            className="btn min-w-0 flex-1 border-none rounded-xl bg-red-50  text-red-600 transition-all duration-200 hover:scale-105 active:scale-95 hover:bg-red-200 "
          >
            <FiTrash2 size={16} className="shrink-0" />
            Delete
          </button>
        </div>
      )}

      {/* Student controls */}
      {isStudent && (
        <div className="mt-5">
          {studentJoined ? (
            <div className="rounded-xl bg-emerald-50 px-4 py-3 text-center text-sm font-semibold text-emerald-600">
              Joined
            </div>
          ) : (
            <button
              onClick={() => handleJoinClass(item.id)}
              className="w-full cursor-pointer rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
            >
              Join Class
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ClassCard;
