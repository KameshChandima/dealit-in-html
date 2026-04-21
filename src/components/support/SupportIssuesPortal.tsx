"use client";

import { useMemo, useState } from "react";
import { AlertCircle, MessageSquarePlus, Search } from "lucide-react";

type IssueCategory = "Bidding" | "Payment" | "Item Dispute" | "Account" | "Technical";
type IssueStatus = "Open" | "In Progress" | "Resolved" | "Urgent";
type IssuePriority = "Low" | "Medium" | "High";

type IssueComment = {
  id: string;
  author: string;
  message: string;
  at: string;
};

type SupportIssue = {
  id: string;
  title: string;
  category: IssueCategory;
  status: IssueStatus;
  priority: IssuePriority;
  agent: string;
  opened: string;
  description: string;
  comments: IssueComment[];
};

const seedIssues: SupportIssue[] = [
  {
    id: "AUC-1041",
    title: "Bid not registering on live auction",
    category: "Bidding",
    status: "Urgent",
    priority: "High",
    agent: "Sara K.",
    opened: "Apr 21",
    description: "User reports that bid submissions succeed visually but do not appear in the live bidding stream for lot #L289 after multiple retries.",
    comments: [
      { id: "c1", author: "System", message: "Ticket created from in-app report.", at: "Apr 21 · 09:03" },
      { id: "c2", author: "Sara K.", message: "Investigating websocket event acknowledgements.", at: "Apr 21 · 09:18" },
    ],
  },
  {
    id: "AUC-1040",
    title: "Payment declined but amount held",
    category: "Payment",
    status: "Open",
    priority: "High",
    agent: "Raj M.",
    opened: "Apr 21",
    description: "Card payment failed at gateway but customer sees a temporary hold and cannot retry purchase immediately.",
    comments: [{ id: "c3", author: "Raj M.", message: "Requested transaction reference from buyer.", at: "Apr 21 · 08:44" }],
  },
  {
    id: "AUC-1039",
    title: "Item description doesn't match received goods",
    category: "Item Dispute",
    status: "In Progress",
    priority: "Medium",
    agent: "Nadia P.",
    opened: "Apr 20",
    description: "Buyer claims received watch has visible scratches not mentioned in listing photos.",
    comments: [{ id: "c4", author: "Nadia P.", message: "Awaiting seller response with packaging photos.", at: "Apr 20 · 16:12" }],
  },
  {
    id: "AUC-1037",
    title: "Cannot reset two-factor authentication",
    category: "Account",
    status: "Open",
    priority: "Medium",
    agent: "Tom L.",
    opened: "Apr 20",
    description: "User changed device and is locked out due to missing authenticator backup codes.",
    comments: [{ id: "c5", author: "Tom L.", message: "Identity verification request sent.", at: "Apr 20 · 11:32" }],
  },
  {
    id: "AUC-1036",
    title: "Auction timer shows wrong end time",
    category: "Technical",
    status: "In Progress",
    priority: "Medium",
    agent: "Sara K.",
    opened: "Apr 19",
    description: "Countdown timer differs by 2 minutes between mobile and desktop clients for the same lot.",
    comments: [{ id: "c6", author: "Sara K.", message: "Likely timezone conversion issue in client formatter.", at: "Apr 19 · 14:07" }],
  },
  {
    id: "AUC-1034",
    title: "Duplicate charges on winning bid",
    category: "Payment",
    status: "Urgent",
    priority: "High",
    agent: "Raj M.",
    opened: "Apr 19",
    description: "Customer claims finalization endpoint retried and captured payment twice for the same winning lot.",
    comments: [{ id: "c7", author: "Raj M.", message: "Escalated to payments reconciliation team.", at: "Apr 19 · 12:20" }],
  },
  {
    id: "AUC-1031",
    title: "Seller dashboard not loading",
    category: "Technical",
    status: "Resolved",
    priority: "Low",
    agent: "Nadia P.",
    opened: "Apr 18",
    description: "Seller panel was blank due to failed analytics script request.",
    comments: [{ id: "c8", author: "System", message: "Hotfix deployed. Ticket auto-resolved.", at: "Apr 18 · 18:02" }],
  },
  {
    id: "AUC-1028",
    title: "Proxy bid set too low, want to update",
    category: "Bidding",
    status: "Resolved",
    priority: "Low",
    agent: "Tom L.",
    opened: "Apr 17",
    description: "Buyer accidentally submitted a lower proxy limit and needed correction before auction close.",
    comments: [{ id: "c9", author: "Tom L.", message: "Adjusted according to verified request.", at: "Apr 17 · 10:05" }],
  },
  {
    id: "AUC-1025",
    title: "Wallet coupon redemption not reflecting balance",
    category: "Account",
    status: "Open",
    priority: "Medium",
    agent: "Nadia P.",
    opened: "Apr 16",
    description: "Coupon shows used but wallet token balance stayed unchanged.",
    comments: [{ id: "c10", author: "Nadia P.", message: "Asked engineering for ledger trace.", at: "Apr 16 · 15:56" }],
  },
];

const statusPill: Record<IssueStatus, string> = {
  Open: "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300",
  "In Progress": "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  Urgent: "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
  Resolved: "bg-slate-200 text-slate-700 dark:bg-white/15 dark:text-white/70",
};

const priorityDot: Record<IssuePriority, string> = {
  Low: "bg-lime-600",
  Medium: "bg-amber-500",
  High: "bg-rose-500",
};

export default function SupportIssuesPortal() {
  const [issues, setIssues] = useState<SupportIssue[]>(seedIssues);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"All" | IssueCategory>("All");
  const [status, setStatus] = useState<"All" | IssueStatus>("All");
  const [showCreate, setShowCreate] = useState(false);
  const [active, setActive] = useState<SupportIssue | null>(null);
  const [commentText, setCommentText] = useState("");

  const [form, setForm] = useState({
    title: "",
    category: "Bidding" as IssueCategory,
    description: "",
    priority: "Medium" as IssuePriority,
  });

  const filtered = useMemo(() => {
    return issues.filter((i) => {
      const q = query.trim().toLowerCase();
      const matchesQ =
        !q ||
        i.id.toLowerCase().includes(q) ||
        i.title.toLowerCase().includes(q) ||
        i.agent.toLowerCase().includes(q);
      const matchesCategory = category === "All" || i.category === category;
      const matchesStatus = status === "All" || i.status === status;
      return matchesQ && matchesCategory && matchesStatus;
    });
  }, [issues, query, category, status]);

  const stats = useMemo(() => {
    return {
      Open: issues.filter((i) => i.status === "Open").length,
      inProgress: issues.filter((i) => i.status === "In Progress").length,
      Urgent: issues.filter((i) => i.status === "Urgent").length,
      Resolved: issues.filter((i) => i.status === "Resolved").length,
    };
  }, [issues]);

  const submitIssue = () => {
    if (!form.title.trim() || !form.description.trim()) return;
    const next: SupportIssue = {
      id: `AUC-${1042 + issues.length}`,
      title: form.title.trim(),
      category: form.category,
      status: "Open",
      priority: form.priority,
      agent: "Unassigned",
      opened: "Today",
      description: form.description.trim(),
      comments: [{ id: `n-${Date.now()}`, author: "System", message: "Issue reported by customer portal.", at: "Just now" }],
    };
    setIssues((prev) => [next, ...prev]);
    setShowCreate(false);
    setForm({ title: "", category: "Bidding", description: "", priority: "Medium" });
  };

  const updateStatus = (nextStatus: IssueStatus) => {
    if (!active) return;
    setIssues((prev) => prev.map((i) => (i.id === active.id ? { ...i, status: nextStatus } : i)));
    setActive((prev) => (prev ? { ...prev, status: nextStatus } : prev));
  };

  const addComment = () => {
    if (!active || !commentText.trim()) return;
    const entry: IssueComment = { id: `c-${Date.now()}`, author: "Support Agent", message: commentText.trim(), at: "Just now" };
    setIssues((prev) => prev.map((i) => (i.id === active.id ? { ...i, comments: [...i.comments, entry] } : i)));
    setActive((prev) => (prev ? { ...prev, comments: [...prev.comments, entry] } : prev));
    setCommentText("");
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.12)] dark:border-white/10 dark:bg-[#0f1726] dark:shadow-[0_20px_80px_rgba(0,0,0,0.45)]">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-white/10">
        <div className="flex items-start gap-3">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-500/90 text-sm font-bold text-white">D</div>
          <div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">DealIt SupportHub</h2>
            <p className="text-sm text-slate-500 dark:text-white/50">Issue tracking portal</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="rounded-xl border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-white/20 dark:bg-white/5 dark:text-white"
        >
          + New Issue
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Open" value={stats.Open} valueClass="text-indigo-600 dark:text-indigo-300" />
        <StatCard label="In Progress" value={stats.inProgress} valueClass="text-emerald-600 dark:text-emerald-300" />
        <StatCard label="Urgent" value={stats.Urgent} valueClass="text-rose-600 dark:text-rose-300" />
        <StatCard label="Resolved" value={stats.Resolved} valueClass="text-slate-600 dark:text-white/70" />
      </div>

      <div className="mt-4 grid gap-2 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by ticket, title, or agent"
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-indigo-400 dark:border-white/15 dark:bg-white/5 dark:text-white"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as "All" | IssueCategory)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-400 dark:border-white/15 dark:bg-white/5 dark:text-white"
        >
          <option>All</option>
          <option>Bidding</option>
          <option>Payment</option>
          <option>Item Dispute</option>
          <option>Account</option>
          <option>Technical</option>
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as "All" | IssueStatus)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-400 dark:border-white/15 dark:bg-white/5 dark:text-white"
        >
          <option>All</option>
          <option>Open</option>
          <option>In Progress</option>
          <option>Urgent</option>
          <option>Resolved</option>
        </select>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10">
        <div className="hidden grid-cols-[110px_2fr_1.2fr_1.1fr_1fr_1fr_0.8fr] gap-2 bg-slate-100 px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-600 dark:bg-white/5 dark:text-white/55 lg:grid">
          <span>Ticket</span><span>Title</span><span>Category</span><span>Status</span><span>Priority</span><span>Agent</span><span>Opened</span>
        </div>
        <div className="divide-y divide-slate-200 dark:divide-white/10">
          {filtered.map((issue) => (
            <button
              key={issue.id}
              type="button"
              onClick={() => setActive(issue)}
              className="grid w-full grid-cols-1 gap-1 px-4 py-3 text-left transition hover:bg-slate-50 dark:hover:bg-white/[0.03] lg:grid-cols-[110px_2fr_1.2fr_1.1fr_1fr_1fr_0.8fr] lg:items-center"
            >
              <span className="font-mono text-sm text-slate-700 dark:text-white/80">{issue.id}</span>
              <span className="font-semibold text-slate-900 dark:text-white">{issue.title}</span>
              <span className="text-slate-700 dark:text-white/75">{issue.category}</span>
              <span>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusPill[issue.status]}`}>{issue.status}</span>
              </span>
              <span className="inline-flex items-center gap-2 text-slate-800 dark:text-white/75">
                <span className={`h-2.5 w-2.5 rounded-full ${priorityDot[issue.priority]}`} />
                {issue.priority}
              </span>
              <span className="text-slate-700 dark:text-white/75">{issue.agent}</span>
              <span className="text-slate-600 dark:text-white/60">{issue.opened}</span>
            </button>
          ))}
        </div>
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-[320] grid place-items-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#121b2a]">
            <h3 className="text-3xl font-black text-slate-900 dark:text-white">New support issue</h3>
            <div className="mt-4 space-y-3">
              <div>
                <label className="text-sm font-semibold text-slate-700 dark:text-white/70">Title</label>
                <input
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Briefly describe the issue"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none focus:border-indigo-400 dark:border-white/15 dark:bg-white/5 dark:text-white"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-semibold text-slate-700 dark:text-white/70">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value as IssueCategory }))}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none dark:border-white/15 dark:bg-white/5 dark:text-white"
                  >
                    <option>Bidding</option><option>Payment</option><option>Item Dispute</option><option>Account</option><option>Technical</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700 dark:text-white/70">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value as IssuePriority }))}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none dark:border-white/15 dark:bg-white/5 dark:text-white"
                  >
                    <option>Low</option><option>Medium</option><option>High</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 dark:text-white/70">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  rows={5}
                  placeholder="Provide details about the issue..."
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none focus:border-indigo-400 dark:border-white/15 dark:bg-white/5 dark:text-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setShowCreate(false)} className="rounded-xl border border-slate-300 px-4 py-2 font-semibold dark:border-white/20 dark:text-white">Cancel</button>
                <button onClick={submitIssue} className="rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-500">Submit issue</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {active && (
        <div className="fixed inset-0 z-[310]">
          <button type="button" className="absolute inset-0 bg-black/45" onClick={() => setActive(null)} aria-label="Close issue detail" />
          <aside className="absolute right-0 top-0 h-full w-full max-w-xl overflow-y-auto border-l border-slate-200 bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-[#111a29]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-slate-500 dark:text-white/50">{active.id}</p>
                <h3 className="mt-1 text-xl font-black text-slate-900 dark:text-white">{active.title}</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-white/60">{active.category} · Assigned to {active.agent}</p>
              </div>
              <button type="button" onClick={() => setActive(null)} className="rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-white/20 dark:text-white">Close</button>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/[0.03]">
              <p className="text-sm font-semibold text-slate-800 dark:text-white/80">Description</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-white/70">{active.description}</p>
            </div>

            <div className="mt-4">
              <p className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-500 dark:text-white/50">Update Status</p>
              <div className="flex flex-wrap gap-2">
                {(["Open", "In Progress", "Urgent", "Resolved"] as IssueStatus[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => updateStatus(s)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusPill[s]} ${active.status === s ? "ring-2 ring-indigo-400/70" : ""}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <p className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-500 dark:text-white/50">Activity Log</p>
              <div className="space-y-2">
                {active.comments.map((c) => (
                  <div key={c.id} className="rounded-xl border border-slate-200 p-3 dark:border-white/10">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">{c.author}</span>
                      <span className="text-xs text-slate-500 dark:text-white/45">{c.at}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-700 dark:text-white/70">{c.message}</p>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Add a comment"
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-400 dark:border-white/15 dark:bg-white/5 dark:text-white"
                />
                <button onClick={addComment} className="rounded-xl bg-slate-900 px-3 text-white dark:bg-indigo-600">
                  <MessageSquarePlus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {!filtered.length && (
        <div className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 py-8 text-slate-500 dark:border-white/15 dark:text-white/50">
          <AlertCircle className="h-4 w-4" />
          No issues match your filters.
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  valueClass,
}: {
  label: string;
  value: number;
  valueClass: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-white/45">{label}</p>
      <p className={`mt-1 text-3xl font-black ${valueClass}`}>{value}</p>
    </div>
  );
}
