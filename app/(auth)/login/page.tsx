"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Mail } from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import { safeInternalPath } from "@/lib/safe-redirect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const redirect = safeInternalPath(params.get("redirect"));
  const authError = params.get("error");

  // Surface auth-callback failures (e.g. an expired magic link) bounced back from /auth/confirm.
  useEffect(() => {
    if (authError) toast.error(authError);
  }, [authError]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState<"password" | "magic" | null>(null);

  async function signInWithPassword(e: React.FormEvent) {
    e.preventDefault();
    setPending("password");
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setPending(null);
    if (error) {
      toast.error(error.message);
      return;
    }
    router.push(redirect);
    router.refresh();
  }

  async function sendMagicLink() {
    if (!email) {
      toast.error("Enter your email first.");
      return;
    }
    setPending("magic");
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/confirm?next=${encodeURIComponent(
          redirect
        )}`,
      },
    });
    setPending(null);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Check your email for a sign-in link.");
  }

  return (
    <div className="bg-card rounded-xl border p-6 shadow-sm">
      <div className="mb-6 text-center">
        <h1 className="font-heading text-xl font-semibold">Welcome back</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Sign in to your Inkwell dashboard.
        </p>
      </div>

      <form onSubmit={signInWithPassword} className="space-y-4">
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>
        <Button type="submit" className="w-full" disabled={pending !== null}>
          {pending === "password" ? <Loader2 className="animate-spin" /> : null}
          Sign in
        </Button>
      </form>

      <div className="my-4 flex items-center gap-3">
        <span className="bg-border h-px flex-1" />
        <span className="text-muted-foreground text-xs">or</span>
        <span className="bg-border h-px flex-1" />
      </div>

      <Button
        type="button"
        variant="outline"
        className="w-full"
        disabled={pending !== null}
        onClick={sendMagicLink}
      >
        {pending === "magic" ? (
          <Loader2 className="animate-spin" />
        ) : (
          <Mail />
        )}
        Email me a magic link
      </Button>

      <p className="text-muted-foreground mt-6 text-center text-sm">
        New here?{" "}
        <Link href="/sign-up" className="text-primary font-medium hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
