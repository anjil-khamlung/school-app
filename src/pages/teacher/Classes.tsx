import { useEffect, useRef, useState } from "react";
import { useSchoolStore } from "../../store/useSchoolStore";
import { FiBookOpen, FiPlus } from "react-icons/fi";
import { toast } from "react-toastify";
import SearchInput from "../../components/inputs/SearchInput";
import ClassCard from "../../components/cards/ClassCard";
import ConfirmModal from "../../components/modals/ConfirmModal";
import { useClasses } from "../../store/useClasses";
import { time } from "../../data/classTimeOptions";
import ClassModal from "../../components/modals/ClassModal";
import Loader from "../../components/Loader";

const Classes = () => {
  const { currentUser } = useSchoolStore();
  const { classes, getClasses, joinClass, deleteClass } = useClasses();
  const [search, setSearch] = useState("");
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [editingClassId, setEditingClassId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const initial = {
    classId: "",
    subjectId: "",
    time: "",
  };
  const [formData, setFormData] = useState(initial);

  const isEditing = useRef(false);
  const isDeletingRef = useRef(false);


  if (!currentUser) return;

  const isAdmin = currentUser?.role === "admin";
  const isTeacher = currentUser?.role === "teacher";
  const isStudent = currentUser?.role === "student";

  //fetch classes
  useEffect(() => {
    const loadClasses = async () => {
      setLoading(true);

      try {
        await getClasses();
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    loadClasses();
  }, [getClasses]);

  // Classes visible to each role
  let visibleClasses = classes;

  if (isTeacher) {
    visibleClasses = classes.filter(
      (item) => item.teacherId === currentUser?.id,
    );
  }

  if (isStudent) {
    visibleClasses = classes.filter(
      (item) => item.classId === currentUser.classId,
    );
  }

  // Search
  const filteredClasses = visibleClasses.filter((item) => {
    const value = search.trim().toLowerCase().replace(/\s/g, "");

    if (!value) return true;

    return (
      item.class?.className?.toLowerCase().replace(/\s/g, "").includes(value) ||
      item.subject?.subjectName?.toLowerCase().includes(value) ||
      item.teacher?.name?.toLowerCase().includes(value) ||
      item.time?.toLowerCase().includes(value)
    );
  });

  //Edit class
  const handleEdit = (classId: string) => {
    // Prevent multiple edit clicks
    if (isEditing.current) return;

    isEditing.current = true;

    const selectedClass = classes.find((item) => item.id === classId);

    if (!selectedClass) {
      isEditing.current = false;
      return;
    }

    // Prevent editing if any student has joined this class
    if ((selectedClass.classesJoined?.length ?? 0) > 0) {
      toast.error(
        "Cannot edit this class because students have already joined.",
        {
          autoClose: 3000,
          onClose: () => {
            isEditing.current = false;
          },
        },
      );

      return;
    }

    // Fill the form with existing class data
    setFormData({
      classId: selectedClass.classId,
      subjectId: selectedClass.subjectId,
      time: selectedClass.time,
    });

    // Set editing class ID
    setEditingClassId(classId);

    // Open modal
    setIsClassModalOpen(true);

    isEditing.current = false;
  };

  // Delete the selected class and prevent duplicate delete requests
  const handleConfirmDelete = async () => {
    if (isDeletingRef.current || selectedClassId === null || !currentUser)
      return;

    isDeletingRef.current = true;
    setIsDeleting(true);

    try {
      const success = await deleteClass(selectedClassId, currentUser.id);

      if (!success) {
        toast.error("Failed to delete class");
        return;
      }

      setSelectedClassId(null);
      toast.success("Class deleted successfully");
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong");
    } finally {
      isDeletingRef.current = false;
      setIsDeleting(false);
    }
  };

  // Join class
  const handleJoinClass = async (classId: string) => {
    if (!currentUser?.id) return;

    const success = await joinClass(currentUser.id, classId);

    if (!success) {
      toast.error("Failed to join class");
      return;
    }

    toast.success("Class joined successfully");
  };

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

            <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              Classes
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              {isAdmin && "View all classes and their teachers."}

              {isTeacher && "Create and manage your classes."}

              {isStudent && "View available classes and join your classes."}
            </p>
          </div>

          {/* Create button*/}
          {isTeacher && (
            <button
              onClick={() => setIsClassModalOpen(true)}
              className="btn border-none rounded-xl bg-teal-600  text-white transition-all duration-200  hover:scale-105  active:scale-95 hover:bg-teal-700"
            >
              <FiPlus size={18} />
              Create
            </button>
          )}
        </div>

        {/* Create Class Form */}
        <ClassModal
          isOpen={isClassModalOpen}
          setIsOpen={setIsClassModalOpen}
          formData={formData}
          setFormData={setFormData}
          currentUser={currentUser}
          editingClassId={editingClassId}
          setEditingClassId={setEditingClassId}
          time={time}
          initial={initial}
          setSearch={setSearch}
        />

        {/* Search */}
        <SearchInput
          placeholder="Search class ...."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {/* Count */}
        <div className="mt-6 flex items-center gap-2 text-sm text-slate-500">
          <FiBookOpen size={17} />

          <span>
            {filteredClasses.length}{" "}
            {filteredClasses.length === 1 ? "Class" : "Classes"}
          </span>
        </div>

        {/* Classes */}
        {filteredClasses.length > 0 ? (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
            {filteredClasses.map((item) => (
              <ClassCard
                key={item.id}
                item={item}
                handleEdit={handleEdit}
                handleDelete={(classId) => setSelectedClassId(classId)}
                handleJoinClass={handleJoinClass}
                user={currentUser}
              />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <FiBookOpen size={24} />
            </div>

            <p className="mt-4 font-semibold text-slate-800">
              No classes found
            </p>

            <p className="mt-1 text-sm text-slate-500">
              {isTeacher
                ? "You haven't created any classes yet."
                : isStudent
                  ? "No classes are available."
                  : "No classes available."}
            </p>
          </div>
        )}
      </div>

      {/* Delete confirmation modal */}
      {selectedClassId && (
        <ConfirmModal
          type="delete"
          confirmButtonText="Delete"
          title="Delete Class"
          message="Are you sure you want to delete this class? This action cannot be undone."
          onCancel={() => {
            setSelectedClassId(null);
          }}
          onConfirm={handleConfirmDelete}
          isLoading={isDeleting}
        />
      )}
    </>
  );
};

export default Classes;
