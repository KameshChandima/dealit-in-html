"use client";

import { useState } from "react";
import { Lock, AlertTriangle, MailIcon } from "lucide-react";
import { createPortal } from "react-dom";

type AccountLockedProps = {
  isOpen: boolean;
  mobile?: string;
  onClose: () => void;
  onRaiseTicket: () => void;
};

export default function AccountLockedModal({
  isOpen,
  mobile,
  onClose,
  onRaiseTicket,
}: AccountLockedProps) {
  const [mounted, setMounted] = useState(() => typeof window !== "undefined");

  if (!mounted || !isOpen) return null;

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-[9998] bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
        <div
          className="relative w-full max-w-md rounded-2xl border border-red-200 dark:border-red-500/30 bg-white dark:bg-slate-900 shadow-2xl animate-[slideUp_300ms_ease-out]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header with Icon */}
          <div className="relative overflow-hidden rounded-t-2xl bg-gradient-to-r from-red-500 to-red-600 p-6 text-white">
            <div className="flex items-center gap-3">
              <Lock size={32} />
              <div>
                <h2 className="text-2xl font-bold">Account Locked</h2>
                <p className="text-red-100 text-sm">Security Alert</p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 sm:p-8">
            {/* Alert Box */}
            <div className="bg-red-50 dark:bg-red-500/10 rounded-xl p-4 mb-6 border border-red-200 dark:border-red-500/20 flex gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-red-900 dark:text-red-200 mb-1">
                  Too many failed login attempts
                </p>
                <p className="text-xs text-red-800 dark:text-red-300">
                  Your account has been temporarily locked for security reasons.
                </p>
              </div>
            </div>

            {/* Details */}
            {mobile && (
              <div className="mb-6 p-4 rounded-lg bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700">
                <p className="text-xs font-semibold text-gray-600 dark:text-slate-400 uppercase tracking-wide mb-1">
                  Account
                </p>
                <p className="text-sm font-mono text-gray-900 dark:text-white">{mobile}</p>
              </div>
            )}

            {/* What Happened */}
            <div className="mb-6">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3">
                What Happened?
              </h3>
              <p className="text-sm text-gray-600 dark:text-slate-300 leading-relaxed">
                After 5 failed login attempts, your account was automatically locked to protect your security. 
                You can unlock it by contacting our support team.
              </p>
            </div>

            {/* Next Steps */}
            <div className="bg-blue-50 dark:bg-blue-500/10 rounded-xl p-4 mb-6 border border-blue-200/50 dark:border-blue-500/20">
              <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-200 mb-2">
                How to Unlock?
              </h4>
              <ol className="space-y-2 text-sm text-blue-800 dark:text-blue-300">
                <li className="flex gap-2">
                  <span className="font-bold flex-shrink-0">1.</span>
                  <span>Click "Raise Support Ticket" below</span>
                </li>
                <li className="flex gap-2">
                  <span className="font-bold flex-shrink-0">2.</span>
                  <span>Select "Account Unlock" as the issue type</span>
                </li>
                <li className="flex gap-2">
                  <span className="font-bold flex-shrink-0">3.</span>
                  <span>Our team will review and unlock within 24 hours</span>
                </li>
              </ol>
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200 font-medium hover:bg-gray-50 dark:hover:bg-slate-700 transition"
              >
                Dismiss
              </button>
              <button
                onClick={onRaiseTicket}
                className="flex-1 px-4 py-3 rounded-lg bg-gradient-to-r from-red-600 to-red-700 text-white font-medium hover:shadow-lg transition flex items-center justify-center gap-2"
              >
                <MailIcon size={18} />
                Raise Ticket
              </button>
            </div>

            {/* Contact Info */}
            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-slate-700">
              <p className="text-xs text-gray-500 dark:text-slate-500 text-center">
                Need immediate help?{" "}
                <a
                  href="mailto:support@dealit.com"
                  className="text-red-600 dark:text-red-400 font-medium hover:underline"
                >
                  Contact Support
                </a>
              </p>
            </div>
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
