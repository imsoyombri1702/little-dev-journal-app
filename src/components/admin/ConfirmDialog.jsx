import { AlertDialog } from "@base-ui/react/alert-dialog";
import { X } from "lucide-react";

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
  tone = "default",
}) {
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="login-dialog-backdrop" />
        <AlertDialog.Viewport className="login-dialog-viewport">
          <AlertDialog.Popup className="login-dialog account-confirm-dialog">
            <AlertDialog.Close className="login-dialog-close" aria-label="Cancel">
              <X aria-hidden="true" />
            </AlertDialog.Close>
            <AlertDialog.Title className="login-dialog-title">
              {title}
            </AlertDialog.Title>
            <AlertDialog.Description className="login-dialog-description">
              {description}
            </AlertDialog.Description>
            <div className="account-dialog-actions">
              <AlertDialog.Close className="account-button account-cancel">
                Cancel
              </AlertDialog.Close>
              <button
                className={`account-button ${
                  tone === "danger" ? "account-danger" : "account-submit"
                }`}
                type="button"
                onClick={onConfirm}
              >
                {confirmLabel}
              </button>
            </div>
          </AlertDialog.Popup>
        </AlertDialog.Viewport>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
