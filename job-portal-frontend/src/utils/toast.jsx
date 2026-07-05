import { Toaster, toast } from "react-hot-toast";
import React from "react";

// Drop <ToastProvider /> once near the root of the app (done in App.jsx).
export const ToastProvider = () => (
  <Toaster
    position="top-right"
    gutter={8}
    toastOptions={{
      duration: 4000,
      style: {
        background: "var(--toast-bg, #1e293b)",
        color: "#f8fafc",
        fontSize: "14px",
        borderRadius: "8px",
      },
      success: {
        iconTheme: { primary: "#22c55e", secondary: "#f8fafc" },
      },
      error: {
        iconTheme: { primary: "#ef4444", secondary: "#f8fafc" },
      },
    }}
  />
);

// Re-export so the rest of the app imports toast from one place:
// import { showToast } from "../utils/toast";
export const showToast = toast;
