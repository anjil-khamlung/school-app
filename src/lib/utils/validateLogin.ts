//Email validation
export const validateEmail = (value: unknown) => {
  if (typeof value !== "string" || !value.trim()) {
    return "Email is required";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return "Enter a valid email address";
  }

  return true;
};

//Password validation
export const validatePassword = (value: unknown) => {
  if (typeof value !== "string" || !value) {
    return "Password is required";
  }

  if (value.length < 8) {
    return "Password must be at least 8 characters";
  }

  return true;
};
