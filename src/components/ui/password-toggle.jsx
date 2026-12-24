import { Eye, EyeOff } from "lucide-react";

function PasswordToggle({ shown, className, onClick }) {
  return (
    <button
      type="button"
      className={className}
      onClick={onClick}
    >
      {shown ? (
        <EyeOff size={18} strokeWidth={2} />
      ) : (
        <Eye size={18} strokeWidth={2} />
      )}
    </button>
  );
}

export default PasswordToggle;
