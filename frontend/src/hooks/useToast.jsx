import { useState, useCallback } from "react";

export const useToast = () => {
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success", duration = 3500) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), duration);
  }, []);

  const ToastEl = toast ? (
    <div className={`toast ${toast.type}`}>
      <span>
        {toast.type === "success" ? "✅" : toast.type === "error" ? "❌" : "ℹ️"}
      </span>
      {toast.message}
    </div>
  ) : null;

  return { showToast, ToastEl };
};
