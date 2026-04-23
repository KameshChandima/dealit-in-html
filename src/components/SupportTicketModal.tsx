"use client";

import { useState, useEffect } from "react";
import { Send, AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { createPortal } from "react-dom";
import { createAccountUnlockTicket } from "@/lib/api";
import { normalizeMobile, validateSriLankanMobile9 } from "@/lib/mobile";

type SupportTicketModalProps = {
  isOpen: boolean;
  mobile?: string;
  initialReason?: "account-unlock" | "general";
  onClose: () => void;
  onSuccess?: (ticketId: string) => void;
};

type TicketStatus = "idle" | "loading" | "success" | "error";

export default function SupportTicketModal({
  isOpen,
  mobile,
  initialReason = "general",
  onClose,
  onSuccess,
}: SupportTicketModalProps) {
  const [mounted, setMounted] = useState(() => typeof window !== "undefined");
  const [status, setStatus] = useState<TicketStatus>("idle");
  const [ticketId, setTicketId] = useState<string>("");
  const [reason, setReason] = useState(initialReason);
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setStatus("idle");
      setTicketId("");
      setDescription("");
      setError("");
      setReason(initialReason);
    }
  }, [isOpen, initialReason]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!mobile) {
      setError("Mobile number is required");
      return;
    }
    const mobileError = validateSriLankanMobile9(mobile);
    if (mobileError) {
      setError(mobileError);
      return;
    }

    if (reason === "account-unlock" && !description.trim()) {
      setError("Please provide additional details");
      return;
    }

    setStatus("loading");
    setError("");

    try {
      // Call the support ticket API
      const response = await createAccountUnlockTicket(normalizeMobile(mobile), {
        ticketType: reason === "account-unlock" ? "ACCOUNT_UNLOCK" : "GENERAL",
        description: description || "Account unlock request",
        category: "Account Security",
      });

      // Extract ticket ID from response
      const responseAny = response as unknown as {
        payload?: { ticketId?: unknown; id?: unknown };
        ticketId?: unknown;
        id?: unknown;
      };
      const id =
        String(
          responseAny.payload?.ticketId ??
            responseAny.payload?.id ??
            responseAny.ticketId ??
            responseAny.id ??
            "TICKET-" + Date.now(),
        );
      setTicketId(id);
      setStatus("success");

      // Call onSuccess callback if provided
      if (onSuccess) {
        onSuccess(id);
      }

      // Auto-close after 3 seconds
      setTimeout(() => {
        onClose();
      }, 3000);
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Failed to create ticket");
    }
  };

  if (!mounted || !isOpen) return null;

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-[9998] bg-black/50 backdrop-blur-sm"
        onClick={() => status !== "loading" && onClose()}
      />
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
        <div
          className="relative w-full max-w-md rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl animate-[slideUp_300ms_ease-out]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="border-b border-gray-200 dark:border-slate-700 p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {status === "success" ? "Ticket Created" : "Raise Support Ticket"}
            </h2>
          </div>

          {/* Content */}
          <div className="p-6 sm:p-8">
            {status === "success" ? (
              <>
                {/* Success State */}
                <div className="flex flex-col items-center text-center">
                  <div className="mb-4 inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-500/20">
                    <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
                  </div>

                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                    Ticket Created Successfully
                  </h3>

                  <p className="text-sm text-gray-600 dark:text-slate-300 mb-6">
                    Your support ticket has been created and our team will review it shortly.
                  </p>

                  <div className="w-full bg-green-50 dark:bg-green-500/10 rounded-xl p-4 border border-green-200 dark:border-green-500/20 mb-6">
                    <p className="text-xs font-semibold text-green-900 dark:text-green-200 uppercase mb-1">
                      Ticket ID
                    </p>
                    <p className="text-sm font-mono text-green-700 dark:text-green-300 break-all">
                      {ticketId}
                    </p>
                  </div>

                  <div className="w-full flex items-start gap-3 bg-blue-50 dark:bg-blue-500/10 rounded-lg p-3 border border-blue-200 dark:border-blue-500/20">
                    <Clock size={18} className="text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-blue-800 dark:text-blue-300">
                      Estimated response time: 24 hours
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Form State */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Mobile Display */}
                  {mobile && (
                    <div>
                      <label className="text-xs font-semibold text-gray-700 dark:text-slate-300 uppercase">
                        Account
                      </label>
                      <div className="mt-2 p-3 rounded-lg bg-gray-100 dark:bg-slate-800 border border-gray-300 dark:border-slate-700">
                        <p className="text-sm font-mono text-gray-900 dark:text-white">{mobile}</p>
                      </div>
                    </div>
                  )}

                  {/* Reason Selection */}
                  <div>
                    <label className="text-xs font-semibold text-gray-700 dark:text-slate-300 uppercase">
                      Reason
                    </label>
                    <div className="mt-2 grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setReason("account-unlock")}
                        className={`p-3 rounded-lg border-2 font-medium text-sm transition ${
                          reason === "account-unlock"
                            ? "border-red-500 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300"
                            : "border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-300 hover:border-gray-400"
                        }`}
                      >
                        Account Unlock
                      </button>
                      <button
                        type="button"
                        onClick={() => setReason("general")}
                        className={`p-3 rounded-lg border-2 font-medium text-sm transition ${
                          reason === "general"
                            ? "border-blue-500 bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-300"
                            : "border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-300 hover:border-gray-400"
                        }`}
                      >
                        General Issue
                      </button>
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <label className="text-xs font-semibold text-gray-700 dark:text-slate-300 uppercase">
                      {reason === "account-unlock" ? "Additional Details" : "Describe Your Issue"}{" "}
                      {reason === "account-unlock" && <span className="text-red-600">*</span>}
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder={
                        reason === "account-unlock"
                          ? "Tell us about the login attempts..."
                          : "Describe your issue in detail..."
                      }
                      className="mt-2 w-full h-24 p-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                      disabled={status === "loading"}
                    />
                  </div>

                  {/* Error Message */}
                  {error && status === "error" && (
                    <div className="flex gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20">
                      <AlertCircle size={18} className="text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
                    </div>
                  )}

                  {/* Buttons */}
                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={onClose}
                      disabled={status === "loading"}
                      className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200 font-medium hover:bg-gray-50 dark:hover:bg-slate-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={status === "loading"}
                      className="flex-1 px-4 py-3 rounded-lg bg-gradient-to-r from-[#0F828C] to-[#78B9B5] text-white font-medium hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {status === "loading" ? (
                        <>
                          <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                          Creating...
                        </>
                      ) : (
                        <>
                          <Send size={18} />
                          Submit Ticket
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </>,
    document.body
  );
}
