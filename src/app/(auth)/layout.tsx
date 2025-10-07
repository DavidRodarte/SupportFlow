import { Logo } from "@/components/icons/logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
       <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center text-primary">
          <Logo className="h-12 w-12" />
        </div>
        {children}
      </div>
    </main>
  );
}
