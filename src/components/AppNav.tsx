import { Link, useRouter } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { LogOut } from "lucide-react";

export function AppNav() {
  const router = useRouter();
  const signOut = async () => {
    await supabase.auth.signOut();
    router.navigate({ to: "/login" });
  };
  return (
    <header className="no-print sticky top-0 z-10 border-b bg-card/80 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between px-6 py-3">
        <div className="flex items-center gap-6">
          <Link to="/app" className="text-lg font-bold text-primary">
            Zart Invoices
          </Link>
          <nav className="flex items-center gap-1 text-sm">
            <Link
              to="/app"
              className="px-3 py-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary"
              activeProps={{ className: "px-3 py-1.5 rounded-md bg-secondary text-foreground" }}
            >
              New invoice
            </Link>
            <Link
              to="/history"
              className="px-3 py-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary"
              activeProps={{ className: "px-3 py-1.5 rounded-md bg-secondary text-foreground" }}
            >
              History
            </Link>
            <Link
              to="/settings"
              className="px-3 py-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary"
              activeProps={{ className: "px-3 py-1.5 rounded-md bg-secondary text-foreground" }}
            >
              Branding
            </Link>
          </nav>
        </div>
        <Button variant="ghost" size="sm" onClick={signOut}>
          <LogOut className="size-4 mr-2" /> Sign out
        </Button>
      </div>
    </header>
  );
}
