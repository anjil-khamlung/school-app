const validateName = (value: string): true | string => {
  const name = value.trim();

  if (!name) return "Name is required";

  if (name.length < 3) {
    return "Name must be at least 3 characters";
  }

  if (!/^[\p{L}\p{M}\s'-]+$/u.test(name)) {
    return "Name can only contain letters, spaces, hyphens and apostrophes";
  }

  return true;
};

export default validateName;
