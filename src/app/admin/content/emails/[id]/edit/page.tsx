"use client";

import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import {
  deleteEmailTemplate,
  fetchEmailTemplateById,
  fetchEmailVariables,
  sendTestEmail,
  updateEmailTemplate,
} from "@/components/admin/content/api";
import { Breadcrumbs } from "@/components/admin/content/Breadcrumbs";
import { ContentPageHeader } from "@/components/admin/content/ContentPageHeader";
import { ContentSubnav } from "@/components/admin/content/ContentSubnav";
import { ContentToast } from "@/components/admin/content/ContentToast";
import { EmailVariableHelper } from "@/components/admin/content/EmailVariableHelper";
import { PreviewPanel } from "@/components/admin/content/PreviewPanel";
import { RichTextEditor } from "@/components/admin/content/RichTextEditor";
import { useContentToasts } from "@/components/admin/content/useContentToasts";
import { Modal } from "@/components/admin/settings/Modal";
import { Input, Select, TextArea } from "@/components/admin/settings/SettingsForm";
import type { EmailTemplate } from "@/components/admin/content/types";

type Props = {
  params: Promise<{ [key: string]: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default function EditEmailTemplatePage({ params }: Props) {
  const routeParams = use(params);
  const router = useRouter();
  const { toasts, addToast, dismiss } = useContentToasts();
  const [template, setTemplate] = useState<EmailTemplate | null>(null);
  const [variables, setVariables] = useState<string[]>([]);
  const [testModal, setTestModal] = useState(false);
  const [testEmail, setTestEmail] = useState("admin@dealit.example");
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");

  useEffect(() => {
    fetchEmailTemplateById(routeParams.id).then(setTemplate);
    fetchEmailVariables().then(setVariables);
  }, [routeParams.id]);

  if (!template) return <div className="rounded-xl border border-white/10 bg-[#0f1729] p-5 text-slate-300">Loading email template...</div>;

  return (
    <div>
      <Breadcrumbs items={[{ label: "Content", href: "/admin/content" }, { label: "Emails", href: "/admin/content/emails" }, { label: "Edit" }]} />
      <ContentPageHeader title={`Edit Email: ${template.name}`} subtitle="Configure subject, body, variables, and run test sends." />
      <ContentSubnav />

      <div className="grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
        <section className="rounded-xl border border-white/10 bg-[#0f1729] p-4 space-y-4">
          <div className="grid gap-3 md:grid-cols-2">
            <label className="text-sm text-slate-200">Template Name<Input value={template.name} onChange={(event) => setTemplate((prev) => prev ? { ...prev, name: event.target.value } : prev)} /></label>
            <label className="text-sm text-slate-200">Category<Select value={template.category} onChange={(event) => setTemplate((prev) => prev ? { ...prev, category: event.target.value } : prev)}><option>Welcome Emails</option><option>Order Confirmation</option><option>Shipping</option><option>Refund</option><option>Notifications</option><option>Security</option></Select></label>
            <label className="text-sm text-slate-200 md:col-span-2">Email Subject<Input value={template.subject} onChange={(event) => setTemplate((prev) => prev ? { ...prev, subject: event.target.value } : prev)} /></label>
            <label className="text-sm text-slate-200">From Address<Input type="email" value={template.fromAddress} onChange={(event) => setTemplate((prev) => prev ? { ...prev, fromAddress: event.target.value } : prev)} /></label>
            <label className="text-sm text-slate-200">From Name<Input value={template.fromName} onChange={(event) => setTemplate((prev) => prev ? { ...prev, fromName: event.target.value } : prev)} /></label>
            <label className="text-sm text-slate-200">Reply-To Address<Input type="email" value={template.replyTo ?? ""} onChange={(event) => setTemplate((prev) => prev ? { ...prev, replyTo: event.target.value } : prev)} /></label>
            <label className="text-sm text-slate-200">Pre-header Text<Input value={template.preheader ?? ""} onChange={(event) => setTemplate((prev) => prev ? { ...prev, preheader: event.target.value } : prev)} /></label>
          </div>

          <RichTextEditor value={template.body} onChangeAction={(body) => setTemplate((prev) => prev ? { ...prev, body } : prev)} minRows={12} />

          <label className="text-sm text-slate-200">Conditional Blocks / Notes<TextArea rows={3} placeholder="Optional logic notes for template rendering" /></label>

          <div className="flex flex-wrap gap-2">
            <button className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={async () => { await updateEmailTemplate(template.id, template); addToast("success", "Template saved"); }}>Save</button>
            <button className="rounded-lg border border-white/15 px-4 py-2 text-sm hover:bg-white/10" onClick={() => router.push("/admin/content/emails")}>Cancel</button>
            <button className="rounded-lg border border-cyan-500/40 px-4 py-2 text-sm text-cyan-200 hover:bg-cyan-500/15" onClick={() => setTestModal(true)}>Send Test</button>
            <button className="rounded-lg border border-rose-500/40 px-4 py-2 text-sm text-rose-200 hover:bg-rose-500/15" onClick={async () => { await deleteEmailTemplate(template.id); addToast("success", "Template deleted"); router.push("/admin/content/emails"); }}>Delete</button>
          </div>
        </section>

        <div className="space-y-4">
          <EmailVariableHelper variables={variables} onInsertAction={(value) => setTemplate((prev) => prev ? { ...prev, body: `${prev.body}${value}` } : prev)} />
          <section className="rounded-xl border border-white/10 bg-[#0f1729] p-3">
            <div className="mb-2 flex gap-2"><button className={`rounded-md px-2 py-1 text-xs ${previewDevice === "desktop" ? "bg-cyan-500/20 text-cyan-100" : "text-slate-300"}`} onClick={() => setPreviewDevice("desktop")}>Desktop</button><button className={`rounded-md px-2 py-1 text-xs ${previewDevice === "mobile" ? "bg-cyan-500/20 text-cyan-100" : "text-slate-300"}`} onClick={() => setPreviewDevice("mobile")}>Mobile</button></div>
            <PreviewPanel title={template.subject} html={template.body} />
          </section>
        </div>
      </div>

      <Modal open={testModal} title="Send Test Email" onCloseAction={() => setTestModal(false)}>
        <div className="space-y-3">
          <Input type="email" value={testEmail} onChange={(event) => setTestEmail(event.target.value)} />
          <button className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300" onClick={async () => { const result = await sendTestEmail(template.id, testEmail); addToast("success", result.message); setTestModal(false); }}>Send</button>
        </div>
      </Modal>

      <ContentToast toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
