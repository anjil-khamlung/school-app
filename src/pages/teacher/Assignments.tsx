import { useEffect, useRef, useState } from "react";
import { useSchoolStore } from "../../store/useSchoolStore";
import { FiFileText, FiPlus } from "react-icons/fi";
import DashboardCard from "../../components/cards/DashboardCard";
import SearchInput from "../../components/inputs/SearchInput";
import AssignmentCard from "../../components/cards/AssignmentsCard";
import ConfirmModal from "../../components/modals/ConfirmModal";
import { toast } from "react-toastify";
import { useAssignments } from "../../store/useAssignments";
import { useNavigate } from "react-router-dom";
import { useClasses } from "../../store/useClasses";
import AssignmentModal from "../../components/modals/AssignmentsModal";
import type {
  Result,
  Assignment,
  AssignmentQuestion,
} from "../../type/AssignmentType";
import Loader from "../../components/Loader";

const Assignments = () => {
  const { currentUser } = useSchoolStore();
  const { classes, getClasses } = useClasses();
  const {
    assignments,
    getAssignments,
    deleteAssignment,
    getSubmittedAssignmentsForStudent,
    getSubmissionCounts,
    getTeacherAssignmentStats,
    getAssignmentQuestions,
    checkAssignmentSubmissions,
  } = useAssignments();
  if (!currentUser) return null;

  const isAdmin = currentUser?.role === "admin";
  const isTeacher = currentUser?.role === "teacher";
  const isStudent = currentUser?.role === "student";

  const [search, setSearch] = useState("");
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<
    null | string
  >(null);
  const [editingAssignmentId, setEditingAssignmentId] = useState<string | null>(
    null,
  );
  const [submittedAssignmentIds, setSubmittedAssignmentIds] = useState<
    string[]
  >([]);
  const [submissionCounts, setSubmissionCounts] = useState<
    Record<string, number>
  >({});

  const [stats, setStats] = useState<{
    teacherAssignments: Assignment[];
    totalSubmissions: number;
  }>({
    teacherAssignments: [],
    totalSubmissions: 0,
  });

  const [submittedAssignments, setSubmittedAssignments] = useState<
    {
      assignmentId: string;
      obtainedMarks: number | null;
      result: Result;
    }[]
  >([]);

  const initialQuestions = {
    question: "",
    marks: 25,
  };
  const [questions, setQuestions] = useState<AssignmentQuestion[]>([
    initialQuestions,
  ]);
  const [loading, setLoading] = useState(false);
  const [isAssignmentModalOpen, setIsAssignmentModalOpen] = useState(false);

  const initial = {
    title: "",
    classId: "",
    subjectId: "",
    description: "",
    dueDate: "",
  };
  const [formData, setFormData] = useState(initial);
  const [isDeleting, setIsDeleting] = useState(false);
  const isDeletingRef = useRef(false);

  const isEditing = useRef(false);

  const navigate = useNavigate();

  const loadData = async () => {
    await getAssignments();
    await getClasses();

    if (!currentUser) return;

    if (currentUser.role === "student") {
      const data = await getSubmittedAssignmentsForStudent(currentUser.id);

      setSubmittedAssignments(data);
      setSubmittedAssignmentIds(
        data.map((submission) => submission.assignmentId),
      );
    }

    if (currentUser.role === "teacher") {
      const counts = await getSubmissionCounts();
      setSubmissionCounts(counts);

      const data = await getTeacherAssignmentStats(currentUser.id);
      setStats(data);
    }
  };

  //fetching assignemnts,classes and submitted assignments
  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);

      try {
        await loadData();
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, [
    currentUser,
    getAssignments,
    getClasses,
    getSubmittedAssignmentsForStudent,
    getSubmissionCounts,
    getTeacherAssignmentStats,
  ]);

  // Fetch the student's submitted assignments and store their assignment IDs
  // to track which assignments have already been submitted
  useEffect(() => {
    const loadSubmittedAssignments = async () => {
      const submissions = await getSubmittedAssignmentsForStudent(
        currentUser.id,
      );

      setSubmittedAssignmentIds(
        submissions.map((submission) => submission.assignmentId),
      );
    };

    loadSubmittedAssignments();
  }, [currentUser.id]);

  //Students class joined assignments
  const studentAssignments = assignments.filter((assignment) =>
    classes.some(
      (item) =>
        item.id === assignment.classSubjectId &&
        item.classesJoined?.some(
          (joined) => joined.studentId === currentUser?.id,
        ),
    ),
  );

  //current student joined class ids
  const joinedClassSubjectIds = new Set(
    classes
      .filter((cls) =>
        cls.classesJoined?.some(
          (joined) => joined.studentId === currentUser.id,
        ),
      )
      .map((cls) => cls.id),
  );

  //Assignments according to role
  const visibleAssignments = isTeacher
    ? assignments.filter(
        (assignment) => assignment.teacherId === currentUser.id,
      )
    : isStudent
      ? assignments.filter((assignment) =>
          joinedClassSubjectIds.has(assignment.classSubjectId),
        )
      : assignments;
  
  const totalAvailableAssignments = visibleAssignments.filter(
    (assignment) => new Date(assignment.dueDate) >= new Date(),
  ).length;

  //Search
  const filteredAssignments = visibleAssignments.filter((assignment) => {
    const value = search.trim().toLowerCase().replace(/\s/g, "");

    if (!value) return true;

    return (
      assignment.classes?.class?.className
        ?.toLowerCase()
        .replace(/\s/g, "")
        .includes(value) ||
      assignment.classes?.subject?.subjectName?.toLowerCase().includes(value) ||
      assignment.title?.toLowerCase().includes(value) ||
      assignment.description?.toLowerCase().includes(value) ||
      assignment.users?.name?.toLowerCase().includes(value)
    );
  });

  //Edit assignment
  const handleEdit = async (assignmentId: string) => {
    // Prevent multiple edit clicks
    if (isEditing.current) return;

    isEditing.current = true;

    const hasSubmissions = await checkAssignmentSubmissions(assignmentId);

    if (hasSubmissions === null) {
      isEditing.current = false;
      return;
    }

    if (hasSubmissions) {
      toast.error("Cannot edit because students have submitted assignments.", {
        autoClose: 2000,
        onClose: () => {
          isEditing.current = false;
        },
      });

      return;
    }

    const selectedAssignment = assignments.find(
      (item) => item.id === assignmentId,
    );

    if (!selectedAssignment) {
      isEditing.current = false;
      return;
    }

    setEditingAssignmentId(assignmentId);

    setFormData({
      classId: selectedAssignment.classes?.classId ?? "",
      subjectId: selectedAssignment.classes?.subjectId ?? "",
      title: selectedAssignment.title,
      dueDate: selectedAssignment.dueDate,
      description: selectedAssignment.description,
    });

    // Get questions from Supabase
    const data = await getAssignmentQuestions(assignmentId);

    setQuestions(
      data.map((item) => ({
        id: item.id,
        question: item.question,
        marks: item.marks,
      })),
    );

    // Open modal
    setIsAssignmentModalOpen(true);

    isEditing.current = false;
  };

  //delete assignment
  const handleconfirmDelete = async () => {
    if (isDeletingRef.current || selectedAssignmentId === null || !currentUser) return;

    isDeletingRef.current = true;
    setIsDeleting(true);

    try {
      const success = await deleteAssignment(
        selectedAssignmentId,
        currentUser.id,
    );

    if (!success) {
      toast.error("Failed to Delete Assignment");
      return;
    }

      setSelectedAssignmentId(null);
      toast.success("Assignment deleted successfully");
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    } finally {
      isDeletingRef.current = false;
      setIsDeleting(false);
    }
  };

  //Total assignments submitted by a student
  const submittedCount = assignments.filter((assignment) =>
    submittedAssignmentIds.includes(assignment.id),
  ).length;

  // loading spinner
  if (loading) {
    return <Loader />;
  }

  return (
    <>
      <div className="mx-auto w-full max-w-7xl p-2 lg:p-4">
        {/* Header */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-teal-600">
              {isAdmin
                ? "Administration"
                : isTeacher
                  ? "Teacher Portal"
                  : "Student Portal"}
            </p>

            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {isStudent ? "My Assignments" : "Assignments"}
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              {isAdmin
                ? "View all assignments in the school."
                : isTeacher
                  ? "Create and manage assignments for your classes."
                  : "View and submit your assigned coursework."}
            </p>
          </div>

          {/* Teacher Create button*/}
          {isTeacher && (
            <button
              type="button"
              onClick={() => setIsAssignmentModalOpen(true)}
              className="btn rounded-xl border-none bg-teal-600 text-white transition-all duration-200 hover:scale-105 active:scale-95 hover:bg-teal-700 "
            >
              <FiPlus size={18} />
              Create
            </button>
          )}
        </div>

        {/* Create Assignment modal */}
        <AssignmentModal
          isAssignmentModalOpen={isAssignmentModalOpen}
          setIsAssignmentModalOpen={setIsAssignmentModalOpen}
          formData={formData}
          setFormData={setFormData}
          editingAssignmentId={editingAssignmentId}
          currentUser={currentUser}
          setEditingAssignmentId={setEditingAssignmentId}
          loadData={loadData}
          initial={initial}
          setSearch={setSearch}
          questions={questions}
          setQuestions={setQuestions}
          initialQuestions={initialQuestions}
        />

        {/* Statistics */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <DashboardCard
            title="Total Assignments"
            icon={FiFileText}
            iconStyle="bg-teal-50 text-teal-600"
            textStyle="text-teal-600 hover:text-teal-700"
            value={
              isTeacher
                ? stats.teacherAssignments.length
                : isStudent
                  ? studentAssignments.length
                  : assignments.length
            }
          />

          <DashboardCard
            title={
              isStudent || isTeacher ? "Submitted Assignments" : "Available"
            }
            icon={FiFileText}
            iconStyle="bg-teal-50 text-teal-600"
            textStyle="text-teal-600 hover:text-teal-700"
            value={
              isStudent
                ? submittedCount
                : isTeacher
                  ? stats.totalSubmissions
                  : totalAvailableAssignments
            }
            buttonText={isTeacher ? "See assignments" : ""}
            onClick={
              isTeacher
                ? () => navigate("/teacher/submittedAssignments")
                : undefined
            }
          />
        </div>

        {/* Search */}
        <SearchInput
          value={search}
          placeholder="Search assignments ..."
          onChange={(e) => setSearch(e.target.value)}
        />

        {/* Assignment Count */}
        <div className="mt-6 flex items-center gap-2 text-sm text-slate-500">
          <FiFileText size={17} />

          <span>
            {filteredAssignments.length}{" "}
            {filteredAssignments.length === 1 ? "Assignment" : "Assignments"}
          </span>
        </div>

        {/* Assignment Card */}
        {filteredAssignments.length > 0 ? (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
            {filteredAssignments.map((assignment) => {
              const submission = submittedAssignments.find(
                (item) => item.assignmentId === assignment.id,
              );

              return (
                <AssignmentCard
                  key={assignment.id}
                  assignment={assignment}
                  classes={classes}
                  isSubmitted={submittedAssignmentIds.includes(assignment.id)}
                  submittedCount={submissionCounts[assignment.id] || 0}
                  handleDelete={(assignmentId) =>
                    setSelectedAssignmentId(assignmentId)
                  }
                  handleEdit={handleEdit}
                  user={currentUser}
                  result={submission?.result}
                  obtainedMarks={submission?.obtainedMarks}
                  refreshData={loadData}
                />
              );
            })}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <FiFileText size={24} />
            </div>

            <h2 className="mt-4 font-bold text-slate-900">
              No assignments found
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {isTeacher
                ? "Create an assignment to get started."
                : "Try searching with a different keyword."}
            </p>
          </div>
        )}
      </div>

      {/* Delete confirmation modal */}
      {selectedAssignmentId && (
        <ConfirmModal
          type="delete"
          confirmButtonText="Delete"
          title="Delete assignment?"
          message="Are you sure you want to delete this assignment? This action cannot be undone."
          onCancel={() => {
            setSelectedAssignmentId(null);
          }}
          onConfirm={handleconfirmDelete}
          isLoading={isDeleting}
        />
      )}
    </>
  );
};

export default Assignments;
