"use client";

import { Modal } from "@/components/admin/settings/Modal";
import { Select, TextArea } from "@/components/admin/settings/SettingsForm";

export function ApprovalModal({
  open,
  title,
  decision,
  onDecisionAction,
  reason,
  onReasonAction,
  notes,
  onNotesAction,
  onCloseAction,
  onSaveAction,
}: {
  open: boolean;
  title: string;
  decision: string;
  onDecisionAction: (value: string) => void;
  reason: string;
  onReasonAction: (value: string) => void;
  notes: string;
  onNotesAction: (value: string) => void;
  onCloseAction: () => void;
  onSaveAction: () => void;
}) {
  return (
    <Modal open={open} title={title} onCloseAction={onCloseAction}>
      <div className="space-y-3">
        <label className="text-sm text-slate-200">Decision
          <Select value={decision} onChange={(event) => onDecisionAction(event.target.value)}>
            <option>Approve</option><option>Remove Content</option><option>Restrict Content</option><option>Suspend Creator</option><option>Ban Creator</option><option>Issue Warning</option>
          </Select>
        </label>
        <label className="text-sm text-slate-200">Reason
          <Select value={reason} onChange={(event) => onReasonAction(event.target.value)}>
            <option>Policy Violation</option><option>Insufficient Evidence</option><option>Fraud Confirmed</option><option>Spam Detected</option><option>Legal Request</option>
          </Select>
        </label>
        <label className="text-sm text-slate-200">Notes
          <TextArea rows={4} value={notes} onChange={(event) => onNotesAction(event.target.value)} />
        </label>
        <button type="button" className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={onSaveAction}>Save Decision</button>
      </div>
    </Modal>
  );
}
