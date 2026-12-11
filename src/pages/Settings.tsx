import { useEffect, useState } from "react";
import {
  FiUser,
  FiMail,
  FiSave,
  FiShield,
  FiLock,
  FiBookOpen,
  FiEdit2,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { useSchoolStore } from "../store/useSchoolStore";
import { useClasses } from "../store/useClasses";
import { useUsers } from "../store/useUsers";
import InputField from "../components/inputs/InputField";
import type { User } from "../type/type";

import { useForm, type SubmitHandler } from "react-hook-form";
import {
  validateCurrentPassword,
  validateConfirmPassword,
  validateNewPassword,
} from "../lib/utils/validatePasswordChange.ts";

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

/* Small reusable pieces */

const SectionCard = ({
  icon,
  iconStyle,
  title,
  description,
  children,
}: {
  icon: React.ReactNode;
  iconStyle: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) => (
  <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
    <header className="flex items-center gap-3 border-b border-slate-100 px-4 py-4 sm:px-6 sm:py-5">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${iconStyle}`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <h2 className="font-bold text-slate-900">{title}</h2>
        <p className="text-sm text-slate-500">{description}</p>
      </div>
    </header>
    {children}
  </section>
);

const ReadOnlyField = ({
  label,
  icon,
  value,
  capitalize,
}: {
  label: string;
  icon: React.ReactNode;
  value: string;
  capitalize?: boolean;
}) => (
  <div className="min-w-0">
    <p className="mb-1.5 text-sm font-semibold text-slate-700">{label}</p>
    <div
      className={`flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-600 ${
        capitalize ? "capitalize" : ""
      }`}
    >
      <span className="shrink-0 text-slate-400">{icon}</span>
      <span className="truncate">{value}</span>
    </div>
  </div>
);

/* Page */

const Settings = () => {
  const { currentUser, updateUser } = useSchoolStore();
  const { getClass } = useClasses();
  const { changePassword } = useUsers();

  const {
    register: registerName,
    handleSubmit: submitName,
    reset: resetName,
    formState: { errors: nameErrors, isSubmitting: isNameSubmitting },
  } = useForm<{ name: string }>({
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  const {
    register,
    handleSubmit: submitForm,
    formState: { errors, isSubmitting },
  } = useForm<PasswordForm>({
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  // Profile
  const [className, setClassName] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  // Password
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const initials =
    (currentUser?.name || "?")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "?";

  // Keep the form name in sync with the store when not editing
  useEffect(() => {
    if (!isEditing) {
      resetName({ name: currentUser?.name || "" });
    }
  }, [currentUser?.name, isEditing, resetName]);

  // Fetch class
  useEffect(() => {
    const fetchClass = async () => {
      if (!currentUser?.classId) {
        setClassName("");
        return;
      }
      const classes = await getClass();
      const userClass = classes.find((item) => item.id === currentUser.classId);
      setClassName(userClass?.className ?? "");
    };

    fetchClass();
  }, [currentUser?.classId, getClass]);

  const cancelEditing = () => {
    resetName({ name: currentUser?.name || "" });
    setIsEditing(false);
  };

  const closePasswordForm = () => {
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setShowPasswordForm(false);
  };

  // Update user name
  const handleSubmitName: SubmitHandler<{ name: string }> = async (data) => {
    if (!currentUser) return;

    const trimmed = data.name.trim();

    if (trimmed === currentUser.name) {
      toast.info("No changes made");
      setIsEditing(false);
      return;
    }

    const updatedUser: User = {
      ...currentUser,
      name: trimmed,
    };

    try {
      const success = await updateUser(updatedUser);

      if (!success) {
        toast.error("Name update failed");
        return;
      }

      setIsEditing(false);
      toast.success("Name updated successfully");
    } catch {
      toast.error("Something went wrong");
    }
  };

  // Change password
  const handlePasswordChange = async (data: PasswordForm) => {
    if (!currentUser?.email) return;

    try {
      await changePassword(
        currentUser.email,
        data.currentPassword,
        data.newPassword,
      );

      toast.success("Password changed successfully");
      closePasswordForm();
    } catch (error: any) {
      toast.error(error?.message || "Password change failed", {
        toastId: "password-change-error",
      });
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-3 py-4 sm:px-4 lg:py-6">
      {/* Page header */}
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-teal-500 to-emerald-600 text-xl font-bold text-white shadow-sm sm:h-16 sm:w-16 sm:text-3xl md:text-4xl">
          {initials}
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold text-slate-900 sm:text-2xl">
            {currentUser?.name || "Settings"}
          </h1>
          <p className="truncate text-sm text-slate-500">
            Manage your profile and account security.
          </p>
        </div>
      </div>

      {/* Profile */}
      <SectionCard
        icon={<FiUser size={20} />}
        iconStyle="bg-teal-50 text-teal-600"
        title="Profile"
        description="Your personal information."
      >
        <form
          onSubmit={submitName(handleSubmitName)}
          className="space-y-5 p-4 sm:p-6"
        >
          {/* Name */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label className="text-sm font-semibold text-slate-700">
                Full Name
              </label>

              {!isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold text-orange-600 transition-all hover:scale-105 active:scale-95"
                >
                  <FiEdit2 size={14} />
                  Edit
                </button>
              )}
            </div>

            <div className="relative">
              <InputField
                label=""
                type="text"
                name="name"
                icon={FiUser}
                register={registerName}
                rules={{
                  validate: (value) =>
                    value.trim().length > 0 || "Name cannot be empty",
                }}
                readOnly={!isEditing}
                error={nameErrors.name?.message}
                style="pl-11"
              />
            </div>
          </div>

          {/* Read-only details */}
          <div className="grid gap-5 sm:grid-cols-2">
            <ReadOnlyField
              label="Email address"
              icon={<FiMail />}
              value={currentUser?.email || "—"}
            />
            <ReadOnlyField
              label="Account type"
              icon={<FiShield />}
              value={currentUser?.role || "—"}
              capitalize
            />
            {currentUser?.classId && (
              <ReadOnlyField
                label="Class"
                icon={<FiBookOpen />}
                value={className || "Class not found"}
              />
            )}
          </div>

          {/* Actions */}
          {isEditing && (
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={cancelEditing}
                disabled={isNameSubmitting}
                className="btn  bg-white rounded-xl border-slate-200 text-slate-700 transition-all duration-200  disabled:opacity-50 hover:scale-105 active:scale-95 hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isNameSubmitting}
                className="btn rounded-xl border-none bg-teal-600 text-white transition-all duration-200 disabled:opacity-50 hover:scale-105 hover:bg-teal-700 active:scale-95"
              >
                <FiSave size={17} />
                {isNameSubmitting && (
                  <span className="loading loading-spinner loading-sm mr-2" />
                )}
                Update Name
              </button>
            </div>
          )}
        </form>
      </SectionCard>

      {/* Security */}
      <SectionCard
        icon={<FiShield size={20} />}
        iconStyle="bg-emerald-50 text-emerald-600"
        title="Security"
        description="Keep your account safe with a strong password."
      >
        <div className="p-4 sm:p-6">
          {!showPasswordForm ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-800">Password</p>
                <p className="text-sm text-slate-500">
                  Use at least 8 characters.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPasswordForm(true)}
                className="btn w-full rounded-xl border-none bg-teal-600 text-white transition-all hover:bg-teal-700 sm:w-auto hover:scale-105 active:scale-95"
              >
                <FiLock size={16} />
                Change password
              </button>
            </div>
          ) : (
            <form
              onSubmit={submitForm(handlePasswordChange)}
              className="space-y-5"
            >
              <InputField<PasswordForm>
                label="Current password"
                type="password"
                name="currentPassword"
                placeholder="Enter current password"
                register={register}
                rules={{
                  validate: validateCurrentPassword,
                }}
                icon={FiLock}
                showPasswordToggle
                showPassword={showCurrentPassword}
                setShowPassword={setShowCurrentPassword}
                error={errors.currentPassword?.message}
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <InputField
                  label="New password"
                  type="password"
                  name="newPassword"
                  placeholder="Enter new password"
                  register={register}
                  rules={{
                    validate: validateNewPassword,
                  }}
                  style="pl-11"
                  icon={FiLock}
                  showPasswordToggle
                  showPassword={showNewPassword}
                  setShowPassword={setShowNewPassword}
                  error={errors.newPassword?.message}
                />

                <InputField
                  label="Confirm new password"
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm new password"
                  register={register}
                  rules={{
                    validate: validateConfirmPassword,
                  }}
                  style="pl-11"
                  icon={FiLock}
                  showPasswordToggle
                  showPassword={showConfirmPassword}
                  setShowPassword={setShowConfirmPassword}
                  error={errors.confirmPassword?.message}
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closePasswordForm}
                  disabled={isSubmitting}
                  className="btn  bg-white rounded-xl border-slate-200 text-slate-700 transition-all duration-200  disabled:opacity-50 hover:scale-105 active:scale-95 hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn rounded-xl border-none bg-teal-600 text-white transition-all duration-200 disabled:opacity-50 hover:scale-105 hover:bg-teal-700 active:scale-95"
                >
                  {isSubmitting && (
                    <span className="loading loading-spinner loading-sm mr-2" />
                  )}
                  Update password
                </button>
              </div>
            </form>
          )}
        </div>
      </SectionCard>
    </div>
  );
};

export default Settings;
