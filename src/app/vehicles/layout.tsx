import Link from "next/link";
import { ArrowLeft, Siren } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function VehicleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full flex-col">
       <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
        <nav className="flex w-full flex-row items-center justify-between gap-6 text-lg font-medium md:gap-5 md:text-sm lg:gap-6">
            <Link href="/" className="flex items-center gap-2 text-lg font-semibold md:text-base">
                <Siren className="h-7 w-7 text-primary" />
                <span className="text-xl font-bold text-white">Rettungs dienst Aurich</span>
            </Link>
            <Button asChild variant="outline" size="sm">
                <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Zurück zum Dashboard
                </Link>
            </Button>
        </nav>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
