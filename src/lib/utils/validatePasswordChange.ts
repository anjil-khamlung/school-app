import type { ChangePasswordForm } from "../../type/changePasswordType";

// Current Password validation
export const validateCurrentPassword = (value: string) => {
  if (!value) return "Current password is required";
  if (value.length < 8) return "Password must be at least 8 characters";

  return true;
};

//New password validation
export const validateNewPassword = (
  value: string,
  formData: ChangePasswordForm,
) => {
  if (!value) return "New password is required";

  if (value.length < 8) return "Password must be at least 8 characters";

  if (!/[A-Z]/.test(value)) return "Password must contain an uppercase letter";

  if (!/[a-z]/.test(value)) return "Password must contain a lowercase letter";

  if (!/[0-9]/.test(value)) return "Password must contain a number";

  if (!/[!@#$%^&*(),.?":{}|<>_\-\\[\]\/'`~+=;]/.test(value))
    return "Password must contain a special character";

  if (value === formData.currentPassword)
    return "New password must be different from current password";

  return true;
};

//ConfirmPassword validation
export const validateConfirmPassword = (
  value: string,
  formData: ChangePasswordForm,
) => {
  if (!value) return "Please confirm your password";

  if (value !== formData.newPassword) return "Passwords do not match";

  return true;
};
