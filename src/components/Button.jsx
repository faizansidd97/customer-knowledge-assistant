import Loader from "./Loader";

function Button({ children, type = "button", variant = "primary", loading, disabled, ...props }) {
  const baseClasses =
    "w-full rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-300 ease-in-out disabled:cursor-not-allowed disabled:opacity-70";

  const variants = {
    primary:
      "bg-brand-primary text-white hover:scale-[1.03] hover:bg-violet-700 hover:shadow-violet",
    secondary:
      "border border-brand-primary text-brand-primary hover:bg-brand-secondary/20",
  };

  return (
    <button type={type} className={`${baseClasses} ${variants[variant]}`} disabled={loading || disabled} {...props}>
      {loading ? <Loader size="sm" /> : children}
    </button>
  );
}

export default Button;
