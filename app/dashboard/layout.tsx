import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import Sidebar from "@/components/Sidebar";
import ToastProvider from "@/components/ui/Toast";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  return (
    <ToastProvider>
      <div className="lg:flex">
        <Sidebar
          orgName={session.user.orgName}
          userName={session.user.name}
          userRole={session.user.role}
        />
        <div className="min-w-0 flex-1">
          <main className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </ToastProvider>
  );
}
