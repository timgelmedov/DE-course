import { forwardRef } from "react";
import "./Button.css";

const SIZE_CLASSES = {
  Medium: "btn--medium",
  Large: "btn--large",
};

const VARIANT_CLASSES = {
  Primary: "btn--primary",
  Secondary: "btn--secondary",
};

const Button = forwardRef(function Button(
  {
    label = "Button",
    size = "Medium",
    variant = "Primary",
    type = "button",
    className = "",
    ...props
  },
  ref
) {
  const classes = [
    "btn",
    SIZE_CLASSES[size] || SIZE_CLASSES.Medium,
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.Primary,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button ref={ref} type={type} className={classes} {...props}>
      {label}
    </button>
  );
});

export default Button;
