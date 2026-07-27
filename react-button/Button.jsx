import "./Button.css";

export default function Button({
  label = "Button",
  size = "Medium",
  type = "Primary",
  ...props
}) {
  return (
    <button
      className={`btn btn--${size.toLowerCase()} btn--${type.toLowerCase()}`}
      {...props}
    >
      {label}
    </button>
  );
}
