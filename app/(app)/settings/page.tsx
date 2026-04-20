"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function SettingsPage() {
  const { data: session } = useSession();
  const [name, setName] = useState("");
  const [usage, setUsage] = useState<{
    used: number;
    limit: number;
    remaining: number;
    resetSeconds: number;
  } | null>(null);

  useEffect(() => {
    if (session?.user?.name) setName(session.user.name);
    fetch("/api/usage")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setUsage(d));
  }, [session]);

  const save = async () => {
    const res = await fetch("/api/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    if (res.ok) toast.success("Saved");
    else toast.error("Could not save");
  };

  const resetMs = usage ? usage.resetSeconds * 1000 : 0;
  const resetH = Math.floor(resetMs / 3600000);
  const resetM = Math.floor((resetMs % 3600000) / 60000);

  return (
    <div className="h-full w-full overflow-y-auto px-8 py-6">
      <h1 className="text-xl font-semibold">Settings</h1>
      <div className="mt-6 grid max-w-xl gap-6">
        <Section title="Profile">
          <Row label="Email">
            <div className="text-sm">{session?.user?.email}</div>
          </Row>
          <Row label="Name">
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </Row>
          <div>
            <Button onClick={save}>Save</Button>
          </div>
        </Section>

        <Section title="Usage">
          {usage ? (
            <div className="flex flex-col gap-2">
              <div className="text-sm">
                <span className="font-medium">{usage.used}</span> /{" "}
                <span className="text-muted-foreground">{usage.limit}</span>{" "}
                tokens used today
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{
                    width: `${Math.min(100, (usage.used / usage.limit) * 100)}%`,
                  }}
                />
              </div>
              <div className="text-xs text-muted-foreground">
                Resets in {resetH}h {resetM}m (00:00 UTC)
              </div>
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">Loading…</div>
          )}
        </Section>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border bg-background p-5">
      <h2 className="mb-4 text-sm font-semibold">{title}</h2>
      <div className="flex flex-col gap-4">{children}</div>
    </div>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[120px_1fr] items-center gap-4">
      <div className="text-xs font-medium text-muted-foreground">{label}</div>
      <div>{children}</div>
    </div>
  );
}
