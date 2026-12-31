import { getSession } from "@/lib/session";
import { isSuperAdmin } from "@/lib/admin";
import { redirect } from "next/navigation";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session || !isSuperAdmin(session.user?.email)) {
    redirect("/dashboard");
  }
  return <>{children}</>;
}
