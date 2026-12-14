import { useClasses } from "../../store/useClasses";
import { useUsers } from "../../store/useUsers";
import { useEffect } from "react";
import UserDistributionChart from "../../components/charts/UserDistributionChart ";
import ClassOverviewChart from "../../components/charts/ClassOverviewChart";
import TeacherWorkloadChart from "../../components/charts/TeacherWorkloadChart";

const Report = () => {
  const { classes, getClasses } = useClasses();
  const { users, getUsers } = useUsers();

  //fetching users and classes
  useEffect(() => {
    getUsers();
    getClasses();
  }, [getUsers, getClasses]);

  const students = users.filter((user) => user.role === "student").length;

  const teachers = users.filter((user) => user.role === "teacher").length;

  const admins = users.filter((user) => user.role === "admin").length;

  const totalClasses = classes.length;

  const classesWithStudents = classes.filter(
    (item) => (item.classesJoined?.length ?? 0) > 0,
  ).length;

  const emptyClasses = classes.filter(
    (item) => (item.classesJoined?.length ?? 0) === 0,
  ).length;

  return (
    <div className="p-2 lg:4">
      {/* Header */}
      <div>
        <p className="text-sm font-semibold text-teal-600">Administration</p>

        <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
          Reports
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Overview of your school's current data.
        </p>
      </div>

      {/* Detailed Reports */}
      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-2">
        {/* User Distribution chart */}
        <UserDistributionChart
          students={students}
          teachers={teachers}
          admins={admins}
        />

        {/* Class Overview chart */}
        <ClassOverviewChart
          totalClasses={totalClasses}
          joinedClasses={classesWithStudents}
          emptyClasses={emptyClasses}
        />

        {/* Teacher Workload chart */}
        <TeacherWorkloadChart
          teachers={users.filter((user) => user.role === "teacher")}
          classes={classes}
        />
      </div>
    </div>
  );
};

export default Report;
