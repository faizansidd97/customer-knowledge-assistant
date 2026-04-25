/**
 * Returns true if the value is a syntactically valid email address.
 * @param {string} value
 */
export const isEmailValid = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

/**
 * Validates a username.
 * Rules: required, 3–30 characters, alphanumeric + underscore only.
 * @param {string} value
 * @returns {string} Error message, or empty string if valid.
 */
export const validateUsername = (value) => {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return "Username is required.";
  if (trimmed.length < 3) return "Username must be at least 3 characters.";
  if (trimmed.length > 30) return "Username must be 30 characters or fewer.";
  if (!/^[a-zA-Z0-9_]+$/.test(trimmed))
    return "Username may only contain letters, numbers, and underscores.";
  return "";
};

/**
 * Validates a password.
 * Rules: required, minimum 6 characters.
 * @param {string} value
 * @returns {string} Error message, or empty string if valid.
 */
export const validatePassword = (value) => {
  if (!value) return "Password is required.";
  if (value.length < 6) return "Password must be at least 6 characters.";
  return "";
};
