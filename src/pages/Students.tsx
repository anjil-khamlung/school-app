import { useEffect, useState } from "react";
import { useSchoolStore } from "../store/useSchoolStore";
import { FiUsers } from "react-icons/fi";
import SearchInput from "../components/inputs/SearchInput";
import UsersTable from "../components/UsersTable";
import { useUsers } from "../store/useUsers";
import Loader from "../components/Loader";
import { useClasses } from "../store/useClasses";

const Students = () => {
  const { currentUser } = useSchoolStore();
  const { users, getUsers } = useUsers();
  const { classes, getClasses } = useClasses();
  const [search, setSearch] = useState("");
  const isAdmin = currentUser?.role === "admin";
  const [loading, setLoading] = useState(false);

  //Fetch users
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);

      try {
        await getUsers();
        await getClasses();
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [getUsers]);

  // Get all students
  const allStudents = users.filter((user) => user.role === "student");

  // Filter students based on current user's role
  const students = allStudents.filter((student) => {
    // Admin can see all students
    if (currentUser?.role === "admin") {
      return true;
    }

    //Teacher: Get classes belonging to the current user
    const userClasses = classes.filter((item) => {
      if (currentUser?.role === "teacher") {
        return item.teacherId === currentUser.id;
      }

      // Student: get classes they have joined
      return item.classesJoined?.some(
        (joined) => joined.studentId === currentUser?.id,
      );
    });

    // Check whether the student belongs to at least one of those classes
    return userClasses.some((classItem) =>
      classItem.classesJoined?.some(
        (joined) => joined.studentId === student.id,
      ),
    );
  });

  // Search
  const filteredStudents = students.filter((student) =>
    student.name.toLowerCase().includes(search.toLowerCase()),
  );

  // loading spinner
  if (loading) {
    return <Loader />;
  }

  return (
    <div className="mx-auto w-full max-w-7xl p-2 lg:p-4">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-teal-600">
            {isAdmin ? "Administration" : "Teacher Portal"}
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Students
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {isAdmin
              ? "View and manage all registered students."
              : "View students and their academic information."}
          </p>
        </div>

        {/* Student count */}
        <div className="flex w-fit items-center gap-2 rounded-xl bg-teal-50 px-4 py-3">
          <FiUsers size={18} className="text-teal-600" />

          <span className="text-sm font-semibold text-teal-700">
            {students.length} {students.length === 1 ? "Student" : "Students"}
          </span>
        </div>
      </div>

      {/* Search */}
      <SearchInput
        placeholder="Search students ..."
        value={search}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setSearch(e.target.value)
        }
      />

      {/* Students */}
      <UsersTable
        role={currentUser?.role}
        users={filteredStudents}
        totalUsers={students.length}
        forDisplay="student"
      />
    </div>
  );
};

export default Students;
