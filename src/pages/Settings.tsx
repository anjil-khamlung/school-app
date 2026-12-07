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
import type {
  ChangePasswordErrors,
  ChangePasswordForm,
} from "../type/changePasswordType";
import { validateChangePassword } from "../lib/utils/validateChangePassword";

const emptyPasswords: ChangePasswordForm = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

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

  // Profile
  const [name, setName] = useState(currentUser?.name || "");
  const [className, setClassName] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Password
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [passwordData, setPasswordData] =
    useState<ChangePasswordForm>(emptyPasswords);

  const [passwordErrors, setPasswordErrors] = useState<ChangePasswordErrors>(
    {},
  );

  const initials =
    (currentUser?.name || "?")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "?";

  // Keep name in sync with the store when not editing
  useEffect(() => {
    if (!isEditing) setName(currentUser?.name || "");
  }, [currentUser?.name, isEditing]);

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
    setName(currentUser?.name || "");
    setIsEditing(false);
  };

  const closePasswordForm = () => {
    setPasswordData(emptyPasswords);
    setPasswordErrors({});
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setShowPasswordForm(false);
  };

  // Update name
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentUser) return;

    const trimmed = name.trim();

    if (!trimmed) {
      toast.warning("Name cannot be empty");
      return;
    }

    if (trimmed === currentUser.name) {
      toast.info("No changes made");
      setIsEditing(false);
      return;
    }

    const updatedUser: User = { ...currentUser, name: trimmed };

    try {
      setIsSaving(true);
      const success = await updateUser(updatedUser);

      if (!success) {
        toast.error("Name update failed");
        return;
      }

      setIsEditing(false);
      toast.success("Name updated successfully");
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsSaving(false);
    }
  };

  // Change password
  const handlePasswordChange = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!currentUser?.email) return;

    const validationErrors = validateChangePassword(passwordData);

    setPasswordErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    try {
      setIsChangingPassword(true);

      await changePassword(
        currentUser.email,
        passwordData.currentPassword,
        passwordData.newPassword,
      );

      toast.success("Password changed successfully");
      closePasswordForm();
    } catch (error) {
      setPasswordErrors((prev) => ({
        ...prev,
        currentPassword:
          error instanceof Error ? error.message : "Password change failed",
      }));
    } finally {
      setIsChangingPassword(false);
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
        <form onSubmit={handleSubmit} className="space-y-5 p-4 sm:p-6">
          {/* Name */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="fullName"
                className="text-sm font-semibold text-slate-700"
              >
                Full name
              </label>

              {!isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center cursor-pointer gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold text-orange-600 transition-all hover:scale-105 active:scale-95 "
                >
                  <FiEdit2 size={14} />
                  Edit
                </button>
              )}
            </div>

            <div className="relative">
              <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="fullName"
                value={name}
                readOnly={!isEditing}
                onChange={(e) => setName(e.target.value)}
                className={`w-full rounded-xl border py-3 pl-10 pr-4 text-sm outline-none transition ${
                  isEditing
                    ? "border-slate-300 bg-white focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                    : "cursor-default border-slate-200 bg-slate-50 text-slate-700"
                }`}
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
                disabled={isSaving}
                className="btn  bg-white rounded-xl border-slate-200 text-slate-700 transition-all duration-200  disabled:opacity-50 hover:scale-105 active:scale-95 hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="btn rounded-xl border-none bg-teal-600 text-white transition-all duration-200 disabled:opacity-50 hover:scale-105 hover:bg-teal-700 active:scale-95"
              >
                <FiSave size={17} />
                {isSaving ? "Saving..." : "Save changes"}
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
                className="btn w-full rounded-xl border-slate-200 bg-white text-slate-800 transition-all hover:bg-slate-50 sm:w-auto hover:scale-105 active:scale-95"
              >
                <FiLock size={16} />
                Change password
              </button>
            </div>
          ) : (
            <form onSubmit={handlePasswordChange} className="space-y-5">
              <InputField
                label="Current password"
                type="password"
                name="currentPassword"
                placeholder="Enter current password"
                value={passwordData.currentPassword}
                setFormData={setPasswordData}
                style="pl-11"
                icon={FiLock}
                showPasswordToggle
                showPassword={showCurrentPassword}
                setShowPassword={setShowCurrentPassword}
                error={passwordErrors.currentPassword}
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <InputField
                  label="New password"
                  type="password"
                  name="newPassword"
                  placeholder="Enter new password"
                  value={passwordData.newPassword}
                  setFormData={setPasswordData}
                  style="pl-11"
                  icon={FiLock}
                  showPasswordToggle
                  showPassword={showNewPassword}
                  setShowPassword={setShowNewPassword}
                  error={passwordErrors.newPassword}
                />

                <InputField
                  label="Confirm new password"
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm new password"
                  value={passwordData.confirmPassword}
                  setFormData={setPasswordData}
                  style="pl-11"
                  icon={FiLock}
                  showPasswordToggle
                  showPassword={showConfirmPassword}
                  setShowPassword={setShowConfirmPassword}
                  error={passwordErrors.confirmPassword}
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closePasswordForm}
                  disabled={isChangingPassword}
                  className="btn  bg-white rounded-xl border-slate-200 text-slate-700 transition-all duration-200  disabled:opacity-50 hover:scale-105 active:scale-95 hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isChangingPassword}
                  className="btn rounded-xl border-none bg-teal-600 text-white transition-all duration-200 disabled:opacity-50 hover:scale-105 hover:bg-teal-700 active:scale-95"
                >
                  {isChangingPassword ? "Updating..." : "Update password"}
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
