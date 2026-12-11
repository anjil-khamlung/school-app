// Title validation
export const validateTitle = (value: unknown) => {
  if (typeof value !== "string" || !value.trim()) {
    return "Title is required";
  }

  if (!/^(?=(?:.*[A-Za-z]){3})[A-Za-z0-9\s]+$/.test(value)) {
    return "Title must contain at least 3 letters and only letters, numbers, and spaces";
  }

  return true;
};

// Description validation
export const validateDescription = (value: unknown) => {
  if (typeof value !== "string" || !value.trim()) {
    return "Description is required";
  }

  return true;
};

// Class validation
export const validateClass = (value: unknown) => {
  return typeof value === "string" && value.trim() ? true : "Class is required";
};

// Subject validation
export const validateSubject = (value: unknown) => {
  return typeof value === "string" && value.trim()
    ? true
    : "Subject is required";
};

// Due date validation
export const validateDueDate = (value: unknown) => {
  return typeof value === "string" && value ? true : "Due date is required";
};

// Question validation
export const validateQuestion = (value: unknown) => {
  return typeof value === "string" && value.trim()
    ? true
    : "Question is required";
};

// Marks validation
export const validateMarks = (value: unknown) => {
  const marks = Number(value);

  if (value === "" || value === null || Number.isNaN(marks)) {
    return "Marks must contain a number";
  }

  if (!Number.isInteger(marks) || marks <= 0 || marks > 100) {
    return "Marks must be a whole number between 1 and 100";
  }

  return true;
};
