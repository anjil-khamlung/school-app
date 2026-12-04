import {
  FiUsers,
  FiBookOpen,
  FiCalendar,
  FiFileText,
  FiBarChart2,
  FiSettings,
  FiCheckCircle,
  FiGrid,
} from "react-icons/fi";
import { TfiAnnouncement } from "react-icons/tfi";
import { FaUserGraduate } from "react-icons/fa";
import type { SidebarLink } from "../type/type";

export const adminLinks: SidebarLink[] = [
  {
    name: "Overview",
    path: "/admin",
    icon: FiGrid,
    end: true,
  },
  {
    name: "Students",
    path: "/admin/students",
    icon: FiUsers,
  },
  {
    name: "Teachers",
    path: "/admin/teachers",
    icon: FaUserGraduate,
  },
  {
    name: "Classes",
    path: "/admin/classes",
    icon: FiCalendar,
  },
  {
    name: "Assignments",
    path: "/admin/assignments",
    icon: FiFileText,
  },
  {
    name: "Announcements",
    path: "/admin/announcements",
    icon: TfiAnnouncement,
  },
  {
    name: "Reports",
    path: "/admin/reports",
    icon: FiBarChart2,
  },
  {
    name: "Settings",
    path: "/admin/settings",
    icon: FiSettings,
  },
];

export const teacherLinks: SidebarLink[] = [
  {
    name: "Overview",
    path: "/teacher",
    icon: FiGrid,
    end: true,
  },
  {
    name: "Students",
    path: "/teacher/students",
    icon: FiUsers,
  },
  {
    name: "Teachers",
    path: "/teacher/teachers",
    icon: FaUserGraduate,
  },
  {
    name: " Classes",
    path: "/teacher/classes",
    icon: FiBookOpen,
  },

  {
    name: "Assignments",
    path: "/teacher/assignments",
    icon: FiFileText,
  },
  {
    name: "Assignments Submitted",
    path: "/teacher/submittedAssignments",
    icon: FiCheckCircle,
  },
  {
    name: "Announcements",
    path: "/teacher/announcements",
    icon: TfiAnnouncement,
  },
  {
    name: "Settings",
    path: "/teacher/settings",
    icon: FiSettings,
  },
];

export const studentLinks: SidebarLink[] = [
  {
    name: "Overview",
    path: "/student",
    icon: FiGrid,
    end: true,
  },
  {
    name: "Students",
    path: "/student/students",
    icon: FiUsers,
  },
  {
    name: "Teachers",
    path: "/student/teachers",
    icon: FaUserGraduate,
  },
  {
    name: "My Classes",
    path: "/student/classes",
    icon: FiBookOpen,
  },

  {
    name: "Assignments",
    path: "/student/assignments",
    icon: FiFileText,
  },
  {
    name: "Announcements",
    path: "/student/announcements",
    icon: TfiAnnouncement,
  },
  {
    name: "Settings",
    path: "/student/settings",
    icon: FiSettings,
  },
];
