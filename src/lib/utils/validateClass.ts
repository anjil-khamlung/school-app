type SelectOption = string | { value: string; label: string };

// Validate selected class
export const validateClass = (
  value: string,
  availableOptions: SelectOption[],
): true | string => {
  if (!value) return "Class is required";

  const isAvailable = availableOptions.some((option) =>
    typeof option === "string" ? option === value : option.value === value,
  );

  return isAvailable || "Please select a valid class";
};

// Validate selected subject
export const validateSubject = (
  value: string,
  availableOptions: SelectOption[],
): true | string => {
  if (!value) return "Subject is required";

  const isAvailable = availableOptions.some((option) =>
    typeof option === "string" ? option === value : option.value === value,
  );

  return isAvailable || "Please select a valid subject";
};

// Validate selected time
export const validateTime = (
  value: string,
  availableOptions: SelectOption[],
): true | string => {
  if (!value) return "Time is required";

  const isAvailable = availableOptions.some((option) =>
    typeof option === "string" ? option === value : option.value === value,
  );

  return isAvailable || "Please select a valid time";
};
