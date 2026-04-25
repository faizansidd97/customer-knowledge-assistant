import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import Button from "../components/Button";
import InputField from "../components/InputField";
import Toast from "../components/Toast";
import { validatePassword } from "../utils/validation";

function ResetPassword() {
  const navigate = useNavigate();
  const { token } = useParams();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [form, setForm] = useState({ password: "", confirmPassword: "" });

  const handleChange = (event) => {
    setMessage({ type: "", text: "" });
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const passwordError = validatePassword(form.password);
    if (passwordError) {
      setMessage({ type: "error", text: passwordError });
      return;
    }
    if (form.password !== form.confirmPassword) {
      setMessage({ type: "error", text: "Passwords do not match." });
      return;
    }

    try {
      setLoading(true);
      await api.post(`/auth/reset-password/${token}`, { password: form.password });
      setMessage({ type: "success", text: "Password updated. Redirecting to login..." });
      setTimeout(() => navigate("/login"), 1000);
    } catch (error) {
      setMessage({ type: "error", text: error });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-brand-text-primary">Reset password</h2>
        <p className="mt-1 text-sm text-brand-text-secondary">Create a new secure password.</p>
      </div>

      {message.text ? <Toast type={message.type} message={message.text} /> : null}

      <form className="space-y-4" onSubmit={handleSubmit}>
        <InputField
          id="password"
          name="password"
          type="password"
          label="New Password"
          value={form.password}
          onChange={handleChange}
          placeholder="At least 6 characters"
        />
        <InputField
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          label="Confirm Password"
          value={form.confirmPassword}
          onChange={handleChange}
          placeholder="Re-enter password"
        />
        <Button type="submit" loading={loading}>
          Update Password
        </Button>
      </form>

      <p className="text-center text-sm">
        <Link className="text-brand-primary hover:underline" to="/login">
          Back to login
        </Link>
      </p>
    </div>
  );
}

export default ResetPassword;
