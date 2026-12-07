import type { ChangePasswordErrors, ChangePasswordForm } from "../../type/changePasswordType";


export const validateChangePassword = (
  formData: ChangePasswordForm,
): ChangePasswordErrors => {
  const errors: ChangePasswordErrors = {};

  // Current password
  if (!formData.currentPassword) {
    errors.currentPassword = "Current password is required";
  }

  // New password
  if (!formData.newPassword) {
    errors.newPassword = "New password is required";
  } else if (formData.newPassword.length < 8) {
    errors.newPassword = "Password must be at least 8 characters";
  } else if (!/[A-Z]/.test(formData.newPassword)) {
    errors.newPassword = "Password must contain an uppercase letter";
  } else if (!/[a-z]/.test(formData.newPassword)) {
    errors.newPassword = "Password must contain a lowercase letter";
  } else if (!/[0-9]/.test(formData.newPassword)) {
    errors.newPassword = "Password must contain a number";
  } else if (
    !/[!@#$%^&*(),.?":{}|<>_\-\\[\]\/'`~+=;]/.test(formData.newPassword)
  ) {
    errors.newPassword = "Password must contain a special character";
  } else if (formData.newPassword === formData.currentPassword) {
    errors.newPassword = "New password must be different from current password";
  }

  // Confirm password
  if (!formData.confirmPassword) {
    errors.confirmPassword = "Please confirm your password";
  } else if (formData.confirmPassword !== formData.newPassword) {
    errors.confirmPassword = "Passwords do not match";
  }

  return errors;
};
