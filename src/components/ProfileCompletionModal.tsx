"use client";

import { useState } from "react";
import { X, AlertCircle, ChevronRight } from "lucide-react";
import { createPortal } from "react-dom";

type ProfileCompletionModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToProfile: () => void;
  reason?: "first-login" | "auction-won" | "manual";
};

export default function ProfileCompletionModal({
  isOpen,
  onClose,
  onNavigateToProfile,
  reason = "first-login",
}: ProfileCompletionModalProps) {
  const [mounted, setMounted] = useState(() => typeof window !== "undefined");

  const getHeading = () => {
    switch (reason) {
      case "auction-won":
        return "🎉 Congratulations! You Won!";
      case "first-login":
        return "Complete Your Profile";
      default:
        return "Update Your Profile";
    }
  };

  const getDescription = () => {
    switch (reason) {
      case "auction-won":
        return "To claim your winning item, please complete your profile with your delivery details.";
      case "first-login":
        return "You can continue bidding now. Complete your profile only when you win an auction and need delivery details.";
      default:
        return "Your profile needs to be updated with your address details.";
    }
  };

  if (!mounted || !isOpen) return null;

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-[9998] bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
        <div
          className="relative w-full max-w-md rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl animate-[slideUp_300ms_ease-out]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-2 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-800 transition"
            aria-label="Close"
          >
            <X size={20} className="text-gray-600 dark:text-slate-400" />
          </button>

          {/* Content */}
          <div className="p-6 sm:p-8">
            {/* Icon */}
            <div className="mb-4 inline-flex items-center justify-center w-14 h-14 rounded-xl bg-blue-100 dark:bg-blue-500/20">
              <AlertCircle className="w-7 h-7 text-blue-600 dark:text-blue-400" />
            </div>

            {/* Heading */}
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {getHeading()}
            </h2>

            {/* Description */}
            <p className="text-gray-600 dark:text-slate-300 mb-6 leading-relaxed">
              {getDescription()}
            </p>

            {/* Benefits List */}
            <div className="bg-blue-50 dark:bg-blue-500/10 rounded-xl p-4 mb-6 border border-blue-200/50 dark:border-blue-500/20">
              <ul className="space-y-2 text-sm text-gray-700 dark:text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 dark:text-blue-400 font-bold mt-0.5">✓</span>
                  <span>Claim your winning item without delays</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 dark:text-blue-400 font-bold mt-0.5">✓</span>
                  <span>Receive items to your address</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 dark:text-blue-400 font-bold mt-0.5">✓</span>
                  <span>Verified buyer status</span>
                </li>
              </ul>
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200 font-medium hover:bg-gray-50 dark:hover:bg-slate-700 transition"
              >
                Later
              </button>
              <button
                onClick={onNavigateToProfile}
                className="flex-1 px-4 py-3 rounded-lg bg-gradient-to-r from-[#0F828C] to-[#78B9B5] text-white font-medium hover:shadow-lg transition flex items-center justify-center gap-2"
              >
                Complete Profile
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          {/* Decorative Background */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
            <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-blue-200/20 blur-3xl" />
            <div className="absolute -left-20 -bottom-20 h-40 w-40 rounded-full bg-blue-200/10 blur-3xl" />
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
