function Loader({ size = "md" }) {
  const sizeClass = size === "sm" ? "h-4 w-4 border-2" : "h-6 w-6 border-[3px]";
  return (
    <span
      className={`inline-block animate-spin rounded-full border-brand-secondary border-t-brand-primary ${sizeClass}`}
      aria-label="Loading"
    />
  );
}

export default Loader;
