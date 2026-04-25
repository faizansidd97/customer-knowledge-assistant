import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import Button from "../components/Button";
import InputField from "../components/InputField";
import Toast from "../components/Toast";
import { isEmailValid } from "../utils/validation";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!isEmailValid(email)) {
      setMessage({ type: "error", text: "Enter a valid email." });
      return;
    }

    try {
      setLoading(true);
      await api.post("/auth/forgot-password", { email });
      setMessage({ type: "success", text: "Reset link sent to your email." });
    } catch (error) {
      setMessage({ type: "error", text: error });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-brand-text-primary">Forgot password</h2>
        <p className="mt-1 text-sm text-brand-text-secondary">Receive a reset link by email.</p>
      </div>

      {message.text ? <Toast type={message.type} message={message.text} /> : null}

      <form className="space-y-4" onSubmit={handleSubmit}>
        <InputField
          id="email"
          name="email"
          label="Email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@example.com"
        />
        <Button type="submit" loading={loading}>
          Send Reset Link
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

export default ForgotPassword;
