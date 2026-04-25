import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { clearError, loginUser } from "../features/auth/authSlice";
import { validatePassword, validateUsername } from "../utils/validation";
import Alert from "../components/Alert";
import Button from "../components/Button";
import InputField from "../components/InputField";

function Login() {
  const navigate  = useNavigate();
  const dispatch  = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);

  const [form, setForm]           = useState({ username: "", password: "" });
  const [formError, setFormError] = useState("");
  const [success, setSuccess]     = useState("");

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
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess("");

    const validationError = validate();
    if (validationError) {
      setFormError(validationError);
      return;
    }

    const result = await dispatch(
      loginUser({ username: form.username.trim(), password: form.password })
    );

    if (loginUser.fulfilled.match(result)) {
      setSuccess("Login successful. Redirecting…");
      setTimeout(() => navigate("/dashboard", { replace: true }), 400);
    }
  };

  return (
    <div className="space-y-5">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-brand-text-primary">Welcome back</h2>
        <p className="mt-1 text-sm text-brand-text-secondary">Login to continue.</p>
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
          placeholder="Enter password"
          autoComplete="current-password"
        />

        <Button type="submit" loading={loading}>
          Login
        </Button>
      </form>

      <div className="flex justify-between text-sm">
        <Link className="text-brand-primary hover:underline" to="/forgot-password">
          Forgot password?
        </Link>
        <Link className="text-brand-primary hover:underline" to="/signup">
          Create account
        </Link>
      </div>
    </div>
  );
}

export default Login;
