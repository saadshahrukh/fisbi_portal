export const validateUserForm = (userData) => {
  const errors = {};

  if (!userData.first_name?.trim()) {
    errors.first_name = "First name is required.";
  }

  if (!userData.last_name?.trim()) {
    errors.last_name = "Last name is required.";
  }

  if (!userData.email?.trim()) {
    errors.email = "Email is required.";
  } else if (!/^\S+@\S+\.\S+$/.test(userData.email)) {
    errors.email = "Email format is invalid.";
  }

  if (!userData.phone_number?.toString().trim()) {
    errors.phone_number = "Phone number is required.";
  } else if (
    !/^(\(\d{3}\)|\d{3})[-.\s]?\d{3}[-.\s]?\d{4}$/.test(userData.phone_number)
  ) {
    errors.phone_number = "Phone number must be in US format (e.g., 415-555-1234).";
  }

  return errors;
};
