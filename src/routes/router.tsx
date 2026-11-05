import { createBrowserRouter } from "react-router-dom";
import AppLayout from "../components/layouts/AppLayout";
// import Register from "../pages/auth/Register";
// import Login from "../pages/auth/Login";
import ErrorPage from "../pages/ErrorPage";
// import Home from "../pages/Home";
import GuestRoute from "./GuestRoute";
import ProtectedRoute from "./ProtectedRoute";
import DashboardLayout from "../components/layouts/DashboardLayout";
import { lazy, Suspense } from "react";
// import AdminDashboard from "../pages/admin/AdminDashboard";
// import TeacherDashboard from "../pages/teacher/TeacherDashboard";
// import StudentDashboard from "../pages/student/StudentDashboard";
// import Settings from "../pages/Settings";
// import Report from "../pages/admin/Report";
// import Teachers from "../pages/admin/Teachers";
// import Students from "../pages/Students";
// import Classes from "../pages/teacher/Classes";
// import Assignments from "../pages/teacher/Assignments";
// import About from "../pages/About";
// import Contact from "../pages/Contact";
// import Announcements from "../pages/admin/Announcements";
// import SubmittedAssignments from "../pages/teacher/SubmittedAssignments";
// import SubmittedAssignmentClasses from "../pages/teacher/SubmittedAssignmentsClasses";
// import ClassDetails from "../pages/ClassDetails";
// import AssignmentsDetails from "../pages/AssignmentsDetails";


const Home = lazy(() => import("../pages/Home"));
const Login = lazy(() => import("../pages/auth/Login"));
const Register = lazy(() => import("../pages/auth/Register"));
const Settings = lazy(() => import("../pages/Settings"));
const Assignments = lazy(() => import("../pages/teacher/Assignments"));
const ClassDetails = lazy(() => import("../pages/ClassDetails"));

const AdminDashboard = lazy(() => import("../pages/admin/AdminDashboard"));
const TeacherDashboard = lazy(
  () => import("../pages/teacher/TeacherDashboard"),
);
const StudentDashboard = lazy(
  () => import("../pages/student/StudentDashboard"),
);

const Report = lazy(() => import("../pages/admin/Report"));
const Teachers = lazy(() => import("../pages/admin/Teachers"));
const Students = lazy(() => import("../pages/Students"));

const Classes = lazy(() => import("../pages/teacher/Classes"));
const Announcements = lazy(() => import("../pages/admin/Announcements"));

const SubmittedAssignments = lazy(
  () => import("../pages/teacher/SubmittedAssignments"),
);

const SubmittedAssignmentClasses = lazy(
  () => import("../pages/teacher/SubmittedAssignmentsClasses"),
);

const AssignmentsDetails = lazy(() => import("../pages/AssignmentsDetails"));

const About = lazy(() => import("../pages/About"));
const Contact = lazy(() => import("../pages/Contact"));

const sharedRoutes = [
  { path: "settings", element: <Settings /> },
  { path: "announcements", element: <Announcements /> },
  { path: "classes", element: <Classes /> },
  { path: "classes/:classId", element: <ClassDetails /> },
  { path: "assignments", element: <Assignments /> },
  { path: "assignments/:assignmentId", element: <AssignmentsDetails /> },
];

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <Suspense
  fallback={
    <div className="flex min-h-screen items-center justify-center">
      <h1 className="text-3xl font-bold text-teal-500">
        LOADING PAGE...
      </h1>
    </div>
  }
>

        <AppLayout />
      </Suspense>
    ),
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "about",
        element: <About />,
      },
      {
        path: "contact",
        element: <Contact />,
      },
      {
        element: <GuestRoute />,
        children: [
          {
            path: "register",
            element: <Register />,
          },
          {
            path: "login",
            element: <Login />,
          },
        ],
      },

      {
        element: <ProtectedRoute role="admin" />,
        children: [
          {
            path: "admin",
            element: <DashboardLayout />,
            children: [
              {
                index: true,
                element: <AdminDashboard />,
              },

              {
                path: "reports",
                element: <Report />,
              },
              {
                path: "teachers",
                element: <Teachers />,
              },
              {
                path: "students",
                element: <Students />,
              },

              ...sharedRoutes,
            ],
          },
        ],
      },

      {
        element: <ProtectedRoute role="teacher" />,
        children: [
          {
            path: "teacher",
            element: <DashboardLayout />,
            children: [
              {
                index: true,
                element: <TeacherDashboard />,
              },

              {
                path: "teachers",
                element: <Teachers />,
              },
              {
                path: "students",
                element: <Students />,
              },

              {
                path: "submittedAssignments/:classSubjectId",
                element: <SubmittedAssignments />,
              },
              {
                path: "submittedAssignments",
                element: <SubmittedAssignmentClasses />,
              },
              ...sharedRoutes,
            ],
          },
        ],
      },

      {
        element: <ProtectedRoute role="student" />,
        children: [
          {
            path: "student",
            element: <DashboardLayout />,
            children: [
              {
                index: true,
                element: <StudentDashboard />,
              },

              ...sharedRoutes,
            ],
          },
        ],
      },
    ],
  },
]);

export default router;
