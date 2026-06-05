"use client";

import { useEffect, useMemo, useState } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { LogOut, Monitor, Moon, Sun } from "lucide-react";

import { signOut } from "@/app/(auth)/actions";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { ORDER_TONES } from "@/lib/data/types";
import { TONE_LABEL } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const THEMES = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="hover:bg-muted/50 flex w-full items-center justify-between gap-4 rounded-lg border p-4 text-left transition-colors"
    >
      <span>
        <span className="block text-sm font-medium">{label}</span>
        <span className="text-muted-foreground block text-xs">
          {description}
        </span>
      </span>
      <span
        className={cn(
          "relative h-6 w-10 shrink-0 rounded-full transition-colors",
          checked ? "bg-primary" : "bg-muted-foreground/30"
        )}
      >
        <span
          className={cn(
            "bg-background absolute top-0.5 size-5 rounded-full shadow-sm transition-all",
            checked ? "left-[1.125rem]" : "left-0.5"
          )}
        />
      </span>
    </button>
  );
}

export function SettingsForm() {
  const { theme, setTheme } = useTheme();
  const supabase = useMemo(() => createClient(), []);
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [company, setCompany] = useState("");
  const [defaultTone, setDefaultTone] = useState("professional");
  const [emailNotifications, setEmailNotifications] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!active || !user) return;
      setUserId(user.id);
      setEmail(user.email ?? "");
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, company, default_tone, email_notifications, theme")
        .eq("id", user.id)
        .maybeSingle();
      if (error) console.error("Failed to load profile:", error.message);
      if (!active || !data) return;
      setFullName(data.full_name ?? "");
      setCompany(data.company ?? "");
      if (data.default_tone) setDefaultTone(data.default_tone);
      setEmailNotifications(data.email_notifications ?? true);
      if (data.theme) setTheme(data.theme);
    })();
    return () => {
      active = false;
    };
  }, [supabase, setTheme]);

  async function saveProfile() {
    if (!userId) return;
    const { error } = await supabase
      .from("profiles")
      .upsert({ id: userId, full_name: fullName, company: company || null })
      .select("id")
      .single();
    if (error) {
      console.error("Failed to save profile:", error.message);
      toast.error("Could not save profile. Please try again.");
      return;
    }
    toast.success("Profile saved");
  }

  async function savePreferences() {
    if (!userId) return;
    const { error } = await supabase
      .from("profiles")
      .upsert({
        id: userId,
        default_tone: defaultTone,
        email_notifications: emailNotifications,
        theme: theme ?? "system",
      })
      .select("id")
      .single();
    if (error) {
      console.error("Failed to save preferences:", error.message);
      toast.error("Could not save preferences. Please try again.");
      return;
    }
    toast.success("Preferences saved");
  }

  return (
    <Tabs defaultValue="profile" className="gap-6">
      <TabsList>
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="preferences">Preferences</TabsTrigger>
        <TabsTrigger value="account">Account</TabsTrigger>
      </TabsList>

      <TabsContent value="profile">
        <div className="bg-card max-w-2xl rounded-xl border p-6 shadow-sm">
          <h2 className="font-heading text-base font-semibold">Profile</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            How you appear on your orders and invoices.
          </p>
          <div className="mt-6 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="fullName">Full name</Label>
                <Input
                  id="fullName"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="company">Company</Label>
                <Input
                  id="company"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                readOnly
                disabled
              />
              <p className="text-muted-foreground text-xs">
                Email changes are handled from the Account tab.
              </p>
            </div>
          </div>
          <div className="mt-6">
            <Button onClick={saveProfile}>Save changes</Button>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="preferences">
        <div className="bg-card max-w-2xl rounded-xl border p-6 shadow-sm">
          <h2 className="font-heading text-base font-semibold">Preferences</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Personalize defaults and notifications.
          </p>

          <div className="mt-6 space-y-6">
            <div className="grid gap-2">
              <Label>Theme</Label>
              <div className="grid max-w-sm grid-cols-3 gap-2">
                {THEMES.map((t) => {
                  const Icon = t.icon;
                  const active = theme === t.value;
                  return (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => setTheme(t.value)}
                      className={cn(
                        "flex flex-col items-center gap-1.5 rounded-lg border p-3 text-xs font-medium transition-colors",
                        active
                          ? "border-primary bg-primary/5 text-primary"
                          : "hover:bg-muted text-muted-foreground"
                      )}
                    >
                      <Icon className="size-4" />
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid max-w-sm gap-2">
              <Label>Default tone</Label>
              <Select value={defaultTone} onValueChange={setDefaultTone}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ORDER_TONES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {TONE_LABEL[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label>Notifications</Label>
              <Toggle
                checked={emailNotifications}
                onChange={setEmailNotifications}
                label="Email notifications"
                description="Email me when an order changes status."
              />
            </div>
          </div>

          <div className="mt-6">
            <Button onClick={savePreferences}>Save preferences</Button>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="account">
        <div className="bg-card max-w-2xl rounded-xl border p-6 shadow-sm">
          <h2 className="font-heading text-base font-semibold">Account</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Manage your session and account.
          </p>
          <div className="mt-6 flex flex-col items-start gap-3">
            <form action={signOut}>
              <Button variant="outline" type="submit">
                <LogOut />
                Sign out
              </Button>
            </form>
          </div>
        </div>
      </TabsContent>
    </Tabs>
  );
}
