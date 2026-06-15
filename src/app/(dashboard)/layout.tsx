import { Sidebar } from "@/components/layout/Sidebar";
import { ProfileProvider } from "@/store/profileStore";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProfileProvider>
      <div className="flex h-full">
        <Sidebar />
        <main className="flex-1 overflow-y-auto bg-background">
          {children}
        </main>
      </div>
    </ProfileProvider>
  );
}
