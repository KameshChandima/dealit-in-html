"use client";

import { useMemo, useState } from "react";

type Category = "Bidding" | "Payment" | "Item Dispute" | "Account" | "Technical";
type Tab = "All Tickets" | "Open" | "In Progress" | "Urgent" | "Resolved";
type Status = "Processing" | "Ready";
type Priority = "Low" | "Medium" | "High";

type Ticket = {
  id: string;
  title: string;
  category: Category;
  submittedDate: string;
  submittedBy: string;
  status: Status;
  priority: Priority;
  description: string;
  activity: string[];
};

const TICKETS: Ticket[] = [
  {
    id: "SUP-1041",
    title: "Bid not registering on live auction",
    category: "Bidding",
    submittedDate: "Apr 21, 2026, 01:14 PM",
    submittedBy: "Admin",
    status: "Processing",
    priority: "High",
    description: "Customer reports bid acknowledgement appears in UI but not reflected in live auction stream for lot #A778.",
    activity: ["Ticket created by Admin", "Escalated to bidding engine team"],
  },
  {
    id: "SUP-1040",
    title: "Payment declined but amount held",
    category: "Payment",
    submittedDate: "Apr 21, 2026, 10:30 AM",
    submittedBy: "Finance Analyst",
    status: "Processing",
    priority: "High",
    description: "Gateway declined transaction yet issuer hold remains on customer card.",
    activity: ["Payment reference attached", "Awaiting gateway reconciliation response"],
  },
  {
    id: "SUP-1039",
    title: "Item description doesn't match received goods",
    category: "Item Dispute",
    submittedDate: "Apr 20, 2026, 04:18 PM",
    submittedBy: "Compliance",
    status: "Processing",
    priority: "Medium",
    description: "Buyer submitted evidence indicating condition mismatch with auction listing photos.",
    activity: ["Dispute mediation initiated"],
  },
  {
    id: "SUP-1037",
    title: "Cannot reset two-factor authentication",
    category: "Account",
    submittedDate: "Apr 20, 2026, 11:02 AM",
    submittedBy: "Customer Support",
    status: "Ready",
    priority: "Medium",
    description: "User changed devices and cannot access old authenticator; recovery flow failing.",
    activity: ["Identity verification completed", "Reset link issued"],
  },
  {
    id: "SUP-1036",
    title: "Auction timer shows wrong end time",
    category: "Technical",
    submittedDate: "Apr 19, 2026, 02:42 PM",
    submittedBy: "Admin",
    status: "Processing",
    priority: "Medium",
    description: "Timer discrepancy between detail page and lot card countdown widgets.",
    activity: ["Frontend timezone formatting bug suspected"],
  },
  {
    id: "SUP-1034",
    title: "Duplicate charges on winning bid",
    category: "Payment",
    submittedDate: "Apr 19, 2026, 09:21 AM",
    submittedBy: "Finance Analyst",
    status: "Processing",
    priority: "High",
    description: "Potential duplicate settlement for single winning order ID.",
    activity: ["Marked as urgent and sent to finance"],
  },
  {
    id: "SUP-1031",
    title: "Seller dashboard not loading",
    category: "Technical",
    submittedDate: "Apr 18, 2026, 06:33 PM",
    submittedBy: "Ops",
    status: "Ready",
    priority: "Low",
    description: "Seller admin panel loads blank due to cached stale script bundle.",
    activity: ["Cache purge deployed", "Seller confirmed fix"],
  },
  {
    id: "SUP-1028",
    title: "Proxy bid set too low, want to update",
    category: "Bidding",
    submittedDate: "Apr 17, 2026, 04:05 PM",
    submittedBy: "Customer Support",
    status: "Ready",
    priority: "Low",
    description: "Buyer requested corrected proxy bid ceiling before lot closure.",
    activity: ["Manual override approved by support manager"],
  },
  {
    id: "SUP-1025",
    title: "Wallet coupon used but balance unchanged",
    category: "Account",
    submittedDate: "Apr 16, 2026, 01:51 PM",
    submittedBy: "Admin",
    status: "Processing",
    priority: "Medium",
    description: "Coupon marked redeemed, but token ledger update not reflected in wallet snapshot.",
    activity: ["Ledger trace requested from backend"],
  },
];

const pageBg = "#0f1117";
const surface = "#1a1f2e";
const rowBg = "#252b3b";
const teal = "#00bcd4";

const tabs: Tab[] = ["All Tickets", "Open", "In Progress", "Urgent", "Resolved"];

export default function AdminSupportIssuesPage() {
  const [activeTab, setActiveTab] = useState<Tab>("All Tickets");
  const [tickets, setTickets] = useState<Ticket[]>(TICKETS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [note, setNote] = useState("");

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedId) ?? null,
    [selectedId, tickets],
  );

  const rows = useMemo(() => {
    const filtered = tickets;
    if (activeTab === "All Tickets") return filtered;
    if (activeTab === "Resolved") return filtered.filter((t) => t.status === "Ready");
    if (activeTab === "Urgent") return filtered.filter((t) => t.priority === "High");
    if (activeTab === "Open") return filtered.filter((t) => t.status === "Processing");
    return filtered.filter((t) => t.status === "Processing");
  }, [activeTab, tickets]);

  const summary = useMemo(() => {
    const open = tickets.filter((t) => t.status === "Processing").length;
    const urgent = tickets.filter((t) => t.priority === "High").length;
    const inProgress = open; // simplified mock
    const total = tickets.length;
    return { total, open, inProgress, urgent };
  }, [tickets]);

  const updateTicketStatus = (id: string, status: Status) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              status,
              activity: [`Status changed to ${status}`, ...t.activity],
            }
          : t,
      ),
    );
  };

  const addNote = () => {
    if (!selectedTicket || !note.trim()) return;
    const text = note.trim();
    setTickets((prev) =>
      prev.map((t) =>
        t.id === selectedTicket.id
          ? { ...t, activity: [`Agent note: ${text}`, ...t.activity] }
          : t,
      ),
    );
    setNote("");
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] rounded-2xl p-5" style={{ background: pageBg }}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-white">Support Issues</p>
          <p className="text-xs text-white/55">
            Manage and monitor all auction platform support tickets
          </p>
        </div>
        <button
          type="button"
          className="rounded-lg px-3 py-2 text-sm font-semibold text-[#001016]"
          style={{ background: teal }}
        >
          + New Ticket
        </button>
      </div>

      <div className="mt-4 rounded-xl p-2" style={{ background: surface }}>
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => {
            const active = t === activeTab;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setActiveTab(t)}
                className="rounded-lg px-4 py-2 text-sm transition"
                style={{
                  background: active ? "#0f1117" : "transparent",
                  color: active ? "#ffffff" : "rgba(255,255,255,0.55)",
                  border: active ? `1px solid ${teal}33` : "1px solid transparent",
                }}
              >
                {t}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-4">
        <SummaryCard label="Total Tickets" value={summary.total} sub="All time" accent={teal} />
        <SummaryCard label="Open" value={summary.open} sub="Awaiting action" accent={teal} />
        <SummaryCard label="In Progress" value={summary.inProgress} sub="Being handled" accent="#f59e0b" />
        <SummaryCard label="Urgent" value={summary.urgent} sub="Escalated" accent="#ef4444" />
      </div>

      <div className="mt-6">
        <p className="mb-3 text-sm font-semibold text-white">Recent Tickets</p>
        <div className="overflow-x-auto rounded-xl" style={{ background: surface }}>
          <table className="min-w-full text-sm">
            <thead className="text-xs uppercase tracking-wide text-white/55">
              <tr className="border-b border-white/10">
                <th className="px-4 py-3 text-left">Ticket ID</th>
                <th className="px-4 py-3 text-left">Title</th>
                <th className="px-4 py-3 text-left">Category</th>
                <th className="px-4 py-3 text-left">Submitted Date</th>
                <th className="px-4 py-3 text-left">Submitted By</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Priority</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => (
                <tr key={t.id} style={{ background: rowBg }} className="border-b border-white/5">
                  <td className="px-4 py-3 font-mono text-white/80">{t.id}</td>
                  <td className="px-4 py-3 font-semibold text-white">{t.title}</td>
                  <td className="px-4 py-3 text-white/70">{t.category}</td>
                  <td className="px-4 py-3 text-white/60">{t.submittedDate}</td>
                  <td className="px-4 py-3 text-white/70">{t.submittedBy}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={t.status} />
                  </td>
                  <td className="px-4 py-3">
                    <PriorityBadge priority={t.priority} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        className="rounded-md border border-white/20 px-2 py-1 text-xs text-white hover:bg-white/10"
                        onClick={() => setSelectedId(t.id)}
                      >
                        View
                      </button>
                      <button
                        className="rounded-md border border-rose-500/50 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/15"
                        onClick={() => updateTicketStatus(t.id, "Ready")}
                      >
                        Close
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-white/60">
                    No tickets in this view.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedTicket && (
        <div className="fixed inset-0 z-[200]">
          <button
            type="button"
            aria-label="Close ticket drawer"
            className="absolute inset-0 bg-black/55"
            onClick={() => setSelectedId(null)}
          />
          <aside
            className="absolute right-0 top-0 h-full w-full max-w-xl overflow-y-auto p-4"
            style={{ background: surface, borderLeft: "1px solid rgba(255,255,255,0.12)" }}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-white/55">{selectedTicket.id}</p>
                <h3 className="mt-1 text-lg font-semibold text-white">{selectedTicket.title}</h3>
                <p className="mt-1 text-sm text-white/60">
                  {selectedTicket.category} · {selectedTicket.submittedBy}
                </p>
              </div>
              <button
                type="button"
                className="rounded-md border border-white/20 px-2 py-1 text-xs text-white/80 hover:bg-white/10"
                onClick={() => setSelectedId(null)}
              >
                Close
              </button>
            </div>

            <div className="rounded-lg border border-white/10 bg-[#151a27] p-3">
              <p className="text-xs uppercase tracking-wide text-white/50">Description</p>
              <p className="mt-2 text-sm text-white/80">{selectedTicket.description}</p>
            </div>

            <div className="mt-4 rounded-lg border border-white/10 bg-[#151a27] p-3">
              <p className="text-xs uppercase tracking-wide text-white/50">Process Ticket</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="rounded-md border border-cyan-500/40 px-3 py-1.5 text-xs text-cyan-200 hover:bg-cyan-500/15"
                  onClick={() => updateTicketStatus(selectedTicket.id, "Processing")}
                >
                  Mark Processing
                </button>
                <button
                  type="button"
                  className="rounded-md border border-emerald-500/40 px-3 py-1.5 text-xs text-emerald-200 hover:bg-emerald-500/15"
                  onClick={() => updateTicketStatus(selectedTicket.id, "Ready")}
                >
                  Mark Ready
                </button>
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-white/10 bg-[#151a27] p-3">
              <p className="text-xs uppercase tracking-wide text-white/50">Activity Log</p>
              <div className="mt-3 space-y-2">
                {selectedTicket.activity.map((entry, idx) => (
                  <p
                    key={`${selectedTicket.id}-${idx}`}
                    className="rounded-md border border-white/10 bg-[#101522] px-2 py-1.5 text-sm text-white/75"
                  >
                    {entry}
                  </p>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Add processing note..."
                  className="flex-1 rounded-md border border-white/15 bg-[#0f1117] px-3 py-2 text-sm text-white outline-none"
                />
                <button
                  type="button"
                  className="rounded-md px-3 py-2 text-xs font-semibold text-[#001016]"
                  style={{ background: teal }}
                  onClick={addNote}
                >
                  Add Note
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function SummaryCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: number;
  sub: string;
  accent: string;
}) {
  return (
    <div className="rounded-xl p-4" style={{ background: surface }}>
      <p className="text-xs text-white/55">{label}</p>
      <p className="mt-2 text-3xl font-bold" style={{ color: accent }}>
        {value}
      </p>
      <p className="mt-1 text-xs text-white/45">{sub}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: Status }) {
  const cfg =
    status === "Ready"
      ? { bg: "rgba(34,197,94,0.14)", text: "#86efac", border: "rgba(34,197,94,0.28)" }
      : { bg: "rgba(0,188,212,0.14)", text: "#67e8f9", border: "rgba(0,188,212,0.28)" };
  return (
    <span
      className="inline-flex rounded-full px-3 py-1 text-xs font-semibold"
      style={{ background: cfg.bg, color: cfg.text, border: `1px solid ${cfg.border}` }}
    >
      {status}
    </span>
  );
}

function PriorityBadge({ priority }: { priority: Priority }) {
  const dot =
    priority === "High" ? "#ef4444" : priority === "Medium" ? "#f59e0b" : "#84cc16";
  return (
    <span className="inline-flex items-center gap-2 text-white/75">
      <span className="h-2.5 w-2.5 rounded-full" style={{ background: dot }} />
      {priority}
    </span>
  );
}

