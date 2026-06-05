"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Bell, ChevronRight, Loader2, Paperclip } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  CONTENT_TYPES,
  ORDER_PRIORITIES,
  ORDER_TONES,
  type OrderInput,
} from "@/lib/data/types";
import {
  CONTENT_TYPE_LABEL,
  PRIORITY_LABEL,
  TONE_LABEL,
} from "@/lib/format";
import {
  orderFormDefaults,
  orderFormSchema,
  toOrderInput,
  type OrderFormValues,
} from "@/lib/validations/order";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { OrderSuccessDialog } from "@/components/orders/order-success-dialog";

export function OrderForm({
  onCreate,
  ready = true,
}: {
  // Stage 2 injects the data-layer create(); Stage 1 leaves it undefined.
  onCreate?: (input: OrderInput) => Promise<string> | string;
  // False while the auth/session is still resolving — blocks submit so createOrder can't
  // throw "Not authenticated". Defaults true for the Stage 1 presentational usage.
  ready?: boolean;
}) {
  const router = useRouter();
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [success, setSuccess] = useState<{ open: boolean; id?: string }>({
    open: false,
  });

  const form = useForm<OrderFormValues>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: orderFormDefaults,
    mode: "onBlur",
  });

  async function onSubmit(values: OrderFormValues) {
    const parsed = orderFormSchema.parse(values);
    const input = toOrderInput(parsed);
    try {
      const id = onCreate ? await onCreate(input) : undefined;
      setSuccess({ open: true, id });
      form.reset(orderFormDefaults);
    } catch {
      toast.error("Could not create order. Please try again.");
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="grid gap-6 lg:grid-cols-[1fr_20rem]"
      >
        {/* Main card */}
        <div className="bg-card rounded-xl border p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="font-heading text-lg font-semibold">
              Order details
            </h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Tell us what you need. Leave anything unclear and we will follow
              up before we start.
            </p>
          </div>

          <div className="space-y-5">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. Blog post: how to choose a CRM"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="contentType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Content type</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select a type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {CONTENT_TYPES.map((t) => (
                          <SelectItem key={t} value={t}>
                            {CONTENT_TYPE_LABEL[t]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="wordCount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Word count</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        inputMode="numeric"
                        placeholder="e.g. 1500"
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="dueDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Due date</FormLabel>
                  <FormControl>
                    <Input
                      type="date"
                      className="w-full sm:w-56"
                      {...field}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormDescription>
                    Optional. We will confirm a delivery date.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="brief"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Brief</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={5}
                      placeholder="Audience, goal, key points, links, anything we should know..."
                      {...field}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="keywordsText"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Keywords</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="crm comparison, best crm, sales software"
                      {...field}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormDescription>Separate with commas.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="mt-8 flex items-center gap-3">
            <Button
              type="submit"
              disabled={form.formState.isSubmitting || !ready}
            >
              {form.formState.isSubmitting ? (
                <Loader2 className="animate-spin" />
              ) : null}
              Create order
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => router.push("/orders")}
            >
              Cancel
            </Button>
          </div>
        </div>

        {/* Options panel */}
        <aside className="bg-card h-fit rounded-xl border p-5 shadow-sm">
          <h3 className="font-heading text-base font-semibold">Order options</h3>
          <p className="text-muted-foreground mt-0.5 text-sm">
            Defaults are fine; tweak if needed.
          </p>

          <div className="mt-5 space-y-5">
            <FormField
              control={form.control}
              name="priority"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Priority</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {ORDER_PRIORITIES.map((p) => (
                        <SelectItem key={p} value={p}>
                          {PRIORITY_LABEL[p]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="tone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tone</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value ?? undefined}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choose a voice" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {ORDER_TONES.map((t) => (
                        <SelectItem key={t} value={t}>
                          {TONE_LABEL[t]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
          </div>

          <div className="mt-5 space-y-2 border-t pt-5">
            <button
              type="button"
              role="switch"
              aria-checked={emailUpdates}
              onClick={() => setEmailUpdates((v) => !v)}
              className="hover:bg-muted/60 flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors"
            >
              <span className="bg-muted text-muted-foreground flex size-9 items-center justify-center rounded-lg">
                <Bell className="size-4" />
              </span>
              <span className="flex-1">
                <span className="block text-sm font-medium">Email updates</span>
                <span className="text-muted-foreground block text-xs">
                  On status changes
                </span>
              </span>
              <span
                className={cn(
                  "text-xs font-medium",
                  emailUpdates ? "text-primary" : "text-muted-foreground"
                )}
              >
                {emailUpdates ? "On" : "Off"}
              </span>
            </button>

            <div className="flex w-full items-center gap-3 rounded-lg p-2">
              <span className="bg-muted text-muted-foreground flex size-9 items-center justify-center rounded-lg">
                <Paperclip className="size-4" />
              </span>
              <span className="flex-1">
                <span className="block text-sm font-medium">
                  Reference files
                </span>
                <span className="text-muted-foreground block text-xs">
                  Briefs, brand guides
                </span>
              </span>
              <ChevronRight className="text-muted-foreground size-4" />
            </div>
          </div>
        </aside>
      </form>

      <OrderSuccessDialog
        open={success.open}
        onOpenChange={(open) =>
          setSuccess((s) => ({ ...s, open }))
        }
        orderId={success.id}
      />
    </Form>
  );
}
