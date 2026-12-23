import { Eye, EyeOff } from "lucide-react";

function PasswordToggle({ shown, label = "password", className, onClick }) {
  return (
    <button
      type="button"
      className={className}
      aria-label={shown ? `Hide ${label}` : `Show ${label}`}
      aria-pressed={shown}
      onClick={onClick}
    >
      {shown ? (
        <EyeOff size={18} strokeWidth={2} aria-hidden="true" />
      ) : (
        <Eye size={18} strokeWidth={2} aria-hidden="true" />
      )}
    </button>
  );
}

export default PasswordToggle;
