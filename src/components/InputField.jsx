function InputField({
  id,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  error,
  icon,
  ...props
}) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium text-brand-text-primary">
        {label}
      </label>
      <div className="relative">
        {icon ? <span className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-text-secondary">{icon}</span> : null}
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full rounded-xl border bg-white py-2.5 text-sm text-brand-text-primary transition duration-200 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 ${
            icon ? "pl-10 pr-3" : "px-3"
          } ${error ? "border-brand-error" : "border-violet-200 focus:border-brand-primary"}`}
          {...props}
        />
      </div>
      {error ? <p className="text-xs text-brand-error">{error}</p> : null}
    </div>
  );
}

export default InputField;
