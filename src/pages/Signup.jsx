import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { clearError, registerUser } from "../features/auth/authSlice";
import { validatePassword, validateUsername } from "../utils/validation";
import Alert from "../components/Alert";
import Button from "../components/Button";
import InputField from "../components/InputField";

/**
 * Roles accepted by POST /api/auth/register.
 * Update this list if the backend adds more roles.
 */
const ROLES = [
  { value: "USER",  label: "User"  },
  { value: "ADMIN", label: "Admin" },
];

function Signup() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);

  const [form, setForm] = useState({
    username:        "",
    password:        "",
    confirmPassword: "",
    role:            "",
  });
  const [formError, setFormError] = useState("");
  const [success,   setSuccess]   = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormError("");
    setSuccess("");
    dispatch(clearError());
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const usernameError = validateUsername(form.username);
    if (usernameError) return usernameError;

    const passwordError = validatePassword(form.password);
    if (passwordError) return passwordError;

    if (form.password !== form.confirmPassword)
      return "Passwords do not match.";

    if (!form.role)
      return "Please select a role.";

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validate();
    if (validationError) {
      setFormError(validationError);
      return;
    }

    const payload = {
      username: form.username.trim(),
      password: form.password,
      role:     form.role,
    };

    const result = await dispatch(registerUser(payload));

    if (registerUser.fulfilled.match(result)) {
      setSuccess("Account created successfully. Redirecting to login…");
      setTimeout(() => navigate("/login"), 1200);
    }
  };

  return (
    <div className="space-y-5">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-brand-text-primary">Create account</h2>
        <p className="mt-1 text-sm text-brand-text-secondary">Sign up to access the dashboard.</p>
      </div>

      {formError && <Alert type="error"   message={formError} />}
      {error     && <Alert type="error"   message={error} />}
      {success   && <Alert type="success" message={success} />}

      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        <InputField
          id="username"
          name="username"
          label="Username"
          value={form.username}
          onChange={handleChange}
          placeholder="your_username"
          autoComplete="username"
        />

        <InputField
          id="password"
          name="password"
          type="password"
          label="Password"
          value={form.password}
          onChange={handleChange}
          placeholder="At least 6 characters"
          autoComplete="new-password"
        />

        <InputField
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          label="Confirm Password"
          value={form.confirmPassword}
          onChange={handleChange}
          placeholder="Re-enter password"
          autoComplete="new-password"
        />

        {/* Role selector */}
        <div className="space-y-1">
          <label
            htmlFor="role"
            className="block text-sm font-medium text-brand-text-primary"
          >
            Role
          </label>
          <select
            id="role"
            name="role"
            value={form.role}
            onChange={handleChange}
            className="w-full rounded-xl border border-violet-200 bg-white px-3 py-2.5 text-sm text-brand-text-primary transition duration-200 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
          >
            <option value="" disabled>Select a role…</option>
            {ROLES.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        <Button type="submit" loading={loading}>
          Create Account
        </Button>
      </form>

      <p className="text-center text-sm text-brand-text-secondary">
        Already have an account?{" "}
        <Link className="text-brand-primary hover:underline" to="/login">
          Login
        </Link>
      </p>
    </div>
  );
}

export default Signup;
