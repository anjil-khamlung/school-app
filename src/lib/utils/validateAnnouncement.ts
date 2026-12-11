export const validateAnnouncementTitle = (value: string) => {
  if (!value.trim()) {
    return "Title is required";
  }

  if (!/^(?=(?:.*[A-Za-z]){3})[A-Za-z0-9\s]+$/.test(value)) {
    return "Title must contain at least 3 letters and only letters, numbers, and spaces";
  }

  return true;
};

export const validateAnnouncementMessage = (value: string) => {
  if (!value.trim()) {
    return "Message is required";
  }

  if (value.trim().length < 10) {
    return "Message must be at least 10 characters";
  }

  return true;
};
