import { Header } from "@/components/header";

export default function DashboardLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative">
      <Header />
      <main>{children}</main>
    </div>
  );
}
