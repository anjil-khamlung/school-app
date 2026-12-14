// Name validation
export const validateRegisterName = (value: string) => {
  if (!value.trim()) {
    return "Name is required";
  }

  if (value.trim().length < 3) {
    return "Name must be at least 3 characters";
  }

if (!/^[\p{L}\p{M}\s'-]+$/u.test(value)) {
  return "Name can only contain letters, spaces, hyphens and apostrophes";
}

  return true;
};

// Email validation
export const validateRegisterEmail = (value: string) => {
  if (!value.trim()) {
    return "Email is required";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return "Enter a valid email address";
  }

  return true;
};

// Class validation
export const validateRegisterClass = (value: string) => {
  if (!value.trim()) {
    return "Class is required";
  }

  return true;
};

// Password validation
export const validateRegisterPassword = (value: string) => {
  if (!value) {
    return "Password is required";
  }

  if (value.length < 8) {
    return "Password must be at least 8 characters";
  }

  if (!/[A-Z]/.test(value)) {
    return "Password must contain an uppercase letter";
  }

  if (!/[a-z]/.test(value)) {
    return "Password must contain a lowercase letter";
  }

  if (!/[0-9]/.test(value)) {
    return "Password must contain a number";
  }

  if (!/[!@#$%^&*(),.?":{}|<>_\-\\[\]\/'`~+=;]/.test(value)) {
    return "Password must contain a special character";
  }

  return true;
};

// Confirm password validation
export const validateConfirmPassword = (value: string, password: string) => {
  if (!value) {
    return "Please confirm your password";
  }

  if (value !== password) {
    return "Passwords do not match";
  }

  return true;
};
