import { FiUsers } from "react-icons/fi";
import { useSchoolStore } from "../../store/useSchoolStore";
import SearchInput from "../../components/inputs/SearchInput";
import { useEffect, useState } from "react";
import UsersTable from "../../components/UsersTable";
import { useUsers } from "../../store/useUsers";
import { useClasses } from "../../store/useClasses";

const Teachers = () => {
  const { currentUser } = useSchoolStore();
  const { classes, getClasses } = useClasses();
  const { users, getUsers } = useUsers();

  const [search, setSearch] = useState("");

  const isAdmin = currentUser?.role === "admin";

  useEffect(() => {
    const loadData = async () => {
      try {
        await getClasses();
        await getUsers();
      } catch (error) {
        console.log(error);
      }
    };

    loadData();
  }, [getClasses, getUsers]);

  // Get teachers
  const teachers = users.filter((teacher) => {
    // Only show teacher accounts
    if (teacher.role !== "teacher") return false;

    // Admin and teachers can see all teachers
    if (currentUser?.role === "admin" || currentUser?.role === "teacher")
      return true;

    // Student can see teachers of their joined classes
    const studentClasses = classes.filter((item) =>
      item.classesJoined?.some(
        (joined) => joined.studentId === currentUser?.id,
      ),
    );

    return studentClasses.some((item) => item.teacherId === teacher.id);
  });

  // Search teachers
  const searchedTeachers = teachers.filter((teacher) =>
    teacher.name.toLowerCase().includes(search.toLowerCase()),
  );

  // Add classes to each teacher
  const filteredTeachers = searchedTeachers.map((teacher) => {
    // Get classes belonging to this teacher
    const teacherClasses = classes.filter(
      (item) => item.teacherId === teacher.id,
    );

    // Get class names
    const classNames = teacherClasses.map((item) => item.class?.className);

    // Remove undefined or empty class names
    const validClassNames = classNames.filter((name): name is string =>
      Boolean(name),
    );

    // Remove duplicate class names
    const uniqueClassNames = [...new Set(validClassNames)];

    // Sort class names in ascending order
    const sortedClassNames = uniqueClassNames.sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true }),
    );

    return {
      ...teacher,
      classes: sortedClassNames,
    };
  });

  return (
    <div className="p-2 lg:p-4 ">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-teal-600">
            {isAdmin ? "Administration" : "Teacher Portal"}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Teachers
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {isAdmin
              ? "View and manage all registered teachers."
              : "View teachers and their academic information."}
          </p>
        </div>

        {/* Total teachers */}
        <div className="flex w-fit items-center gap-2 rounded-xl bg-teal-50 px-4 py-3">
          <FiUsers size={18} className="text-teal-600" />

          <span className="text-sm font-semibold text-teal-700">
            {teachers.length} {teachers.length === 1 ? "Teacher" : "Teachers"}
          </span>
        </div>
      </div>

      {/* Search */}
      <SearchInput
        placeholder="Search teachers ..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Teachers */}
      <UsersTable
        role={currentUser?.role}
        users={filteredTeachers}
        totalUsers={teachers.length}
        forDisplay="teacher"
      />
    </div>
  );
};

export default Teachers;
