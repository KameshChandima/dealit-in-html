import SupportIssuesPortal from "@/components/support/SupportIssuesPortal";

export default function SupportPage() {
  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 dark:bg-[#070d19] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">
        <SupportIssuesPortal />
      </div>
    </main>
  );
}
