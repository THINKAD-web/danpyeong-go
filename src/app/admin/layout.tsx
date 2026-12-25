import type { Metadata } from "next";
import { AdminNoAccess } from "@/components/AdminNoAccess";
import { getAdmin } from "@/lib/auth";
import AdminNav from "./AdminNav";

export const metadata: Metadata = { title: "관리자 | 단평GO", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await getAdmin())) return <AdminNoAccess />;
  return (
    <>
      <AdminNav />
      {children}
    </>
  );
}
