import DashboardSidebar from '../../components/DashboardSidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-gradient-to-b from-sky-100/40 via-sky-50/30 to-white selection:bg-emerald-200">
      <DashboardSidebar />
      <main className="flex-1 ml-64 min-h-screen relative animate-page-in overflow-hidden">
        {/* Universal Dotted Grid Pattern from Hero */}
        <div
          className="absolute inset-0 opacity-[0.12] pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle, #1e293b 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />

        {/* Soft atmospheric color glows to match Hero */}
        <div className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-indigo-300/20 blur-3xl pointer-events-none" />
        <div className="absolute top-40 right-0 w-[380px] h-[380px] rounded-full bg-emerald-300/20 blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-1/3 w-[500px] h-[300px] rounded-full bg-orange-200/20 blur-3xl pointer-events-none" />
        
        <div className="relative z-10 w-full min-h-full">
          {children}
        </div>
      </main>
    </div>
  );
}
