import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import Sidebar from "@/components/Sidebar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  return (
    <div className="flex">
      <Sidebar orgName={session.user.orgName} />
      <div className="flex-1 min-h-screen">
        <header className="border-b border-grid-line px-6 py-4 flex items-center justify-between">
          <div />
          <div className="text-sm font-mono text-mist-dim">
            {session.user.name} <span className="text-mist-faint">· {session.user.role}</span>
          </div>
        </header>
        <main className="p-6 max-w-6xl mx-auto">{children}</main>
      </div>
    </div>
  );
}
