import { Modal } from "@/components/admin/settings/Modal";
import { Select, TextArea } from "@/components/admin/settings/SettingsForm";

export function ApprovalModal({
  open,
  title,
  decision,
  onDecision,
  reason,
  onReason,
  notes,
  onNotes,
  onClose,
  onSave,
}: {
  open: boolean;
  title: string;
  decision: string;
  onDecision: (value: string) => void;
  reason: string;
  onReason: (value: string) => void;
  notes: string;
  onNotes: (value: string) => void;
  onClose: () => void;
  onSave: () => void;
}) {
  return (
    <Modal open={open} title={title} onClose={onClose}>
      <div className="space-y-3">
        <label className="text-sm text-slate-200">Decision
          <Select value={decision} onChange={(event) => onDecision(event.target.value)}>
            <option>Approve</option><option>Remove Content</option><option>Restrict Content</option><option>Suspend Creator</option><option>Ban Creator</option><option>Issue Warning</option>
          </Select>
        </label>
        <label className="text-sm text-slate-200">Reason
          <Select value={reason} onChange={(event) => onReason(event.target.value)}>
            <option>Policy Violation</option><option>Insufficient Evidence</option><option>Fraud Confirmed</option><option>Spam Detected</option><option>Legal Request</option>
          </Select>
        </label>
        <label className="text-sm text-slate-200">Notes
          <TextArea rows={4} value={notes} onChange={(event) => onNotes(event.target.value)} />
        </label>
        <button type="button" className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={onSave}>Save Decision</button>
      </div>
    </Modal>
  );
}
