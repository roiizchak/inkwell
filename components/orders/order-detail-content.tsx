"use client";

import { useRef, useState } from "react";
import { notFound, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Loader2,
  MoreHorizontal,
  Paperclip,
  Plus,
  Trash2,
  X,
} from "lucide-react";

import { useOrders } from "@/lib/data/store";
import {
  ORDER_STATUSES,
  type OrderStatus,
} from "@/lib/data/types";
import {
  CONTENT_TYPE_LABEL,
  PRIORITY_LABEL,
  STATUS_LABEL,
  TONE_LABEL,
  formatDate,
  formatWordCount,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const TIMELINE: { status: OrderStatus; label: string }[] = [
  { status: "draft", label: "Draft" },
  { status: "submitted", label: "Submitted" },
  { status: "in_progress", label: "In progress" },
  { status: "review", label: "In review" },
  { status: "completed", label: "Completed" },
];

export function OrderDetailContent({ id }: { id: string }) {
  const {
    getOrder,
    setStatus,
    removeOrder,
    uploadAttachment,
    removeAttachment,
    getAttachmentUrl,
    loading,
  } = useOrders();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploading, setUploading] = useState(false);

  if (loading) return <DetailSkeleton />;

  const order = getOrder(id);
  if (!order) {
    // While a delete is navigating away, don't flash the not-found route.
    if (deleting) return <DetailSkeleton />;
    notFound();
  }

  const currentIndex = TIMELINE.findIndex((t) => t.status === order.status);

  const meta: { label: string; value: string }[] = [
    { label: "Content type", value: CONTENT_TYPE_LABEL[order.contentType] },
    { label: "Word count", value: formatWordCount(order.wordCount) },
    { label: "Tone", value: order.tone ? TONE_LABEL[order.tone] : "—" },
    { label: "Priority", value: PRIORITY_LABEL[order.priority] },
    { label: "Created", value: formatDate(order.createdAt) },
    { label: "Due", value: formatDate(order.dueDate) },
  ];

  async function handleStatus(next: string) {
    await setStatus(order!.id, next as OrderStatus);
    toast.success(`Moved to ${STATUS_LABEL[next as OrderStatus]}`);
  }

  async function handleDelete() {
    setDeleting(true);
    setConfirmOpen(false);
    await removeOrder(order!.id);
    toast.success("Order deleted");
    router.replace("/orders");
  }

  async function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        await uploadAttachment(order!.id, file);
      }
      toast.success(files.length > 1 ? "Files uploaded" : "File uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function openAttachment(filePath: string) {
    const url = await getAttachmentUrl(filePath);
    if (url) window.open(url, "_blank", "noopener,noreferrer");
    else toast.error("Could not open file");
  }

  async function deleteAttachment(attachmentId: string, filePath: string) {
    try {
      await removeAttachment(attachmentId, filePath);
      toast.success("Attachment removed");
    } catch {
      toast.error("Could not remove attachment");
    }
  }

  return (
    <div>
      <PageHeader
        title={order.title}
        crumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Orders", href: "/orders" },
          { label: `#${order.id.replace("ord_", "")}` },
        ]}
        actions={
          <>
            <StatusBadge status={order.status} />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                  <MoreHorizontal />
                  <span className="sr-only">Order actions</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>Set status</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={order.status}
                  onValueChange={handleStatus}
                >
                  {ORDER_STATUSES.map((s) => (
                    <DropdownMenuRadioItem key={s} value={s}>
                      {STATUS_LABEL[s]}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={() => setConfirmOpen(true)}
                >
                  <Trash2 />
                  Delete order
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <section className="bg-card rounded-xl border p-6 shadow-sm">
            <h2 className="font-heading text-base font-semibold">Brief</h2>
            <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
              {order.brief ?? "No brief was provided for this order."}
            </p>

            {order.keywords.length > 0 ? (
              <div className="mt-5">
                <h3 className="text-sm font-medium">Keywords</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {order.keywords.map((k) => (
                    <Badge key={k} variant="secondary">
                      {k}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}
          </section>

          <section className="bg-card rounded-xl border p-6 shadow-sm">
            <h2 className="font-heading text-base font-semibold">Details</h2>
            <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
              {meta.map((m) => (
                <div key={m.label}>
                  <dt className="text-muted-foreground text-xs">{m.label}</dt>
                  <dd className="mt-0.5 text-sm font-medium">{m.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="bg-card rounded-xl border p-5 shadow-sm">
            <h2 className="font-heading text-base font-semibold">Progress</h2>
            {order.status === "cancelled" ? (
              <div className="text-muted-foreground mt-4 flex items-center gap-2 rounded-lg border border-dashed p-4 text-sm">
                <span className="bg-muted-foreground/60 size-2 rounded-full" />
                This order was cancelled.
              </div>
            ) : (
              <ol className="mt-4 space-y-1">
                {TIMELINE.map((step, i) => {
                const done = i < currentIndex;
                const current = i === currentIndex;
                return (
                  <li key={step.status} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <span
                        className={cn(
                          "flex size-5 items-center justify-center rounded-full border-2 transition-colors",
                          done && "border-primary bg-primary",
                          current && "border-primary",
                          !done && !current && "border-border"
                        )}
                      >
                        {done ? (
                          <span className="bg-primary-foreground size-1.5 rounded-full" />
                        ) : current ? (
                          <span className="bg-primary size-2 rounded-full" />
                        ) : null}
                      </span>
                      {i < TIMELINE.length - 1 ? (
                        <span
                          className={cn(
                            "my-0.5 w-0.5 flex-1",
                            i < currentIndex ? "bg-primary" : "bg-border"
                          )}
                          style={{ minHeight: "1.25rem" }}
                        />
                      ) : null}
                    </div>
                    <span
                      className={cn(
                        "pb-3 text-sm",
                        current
                          ? "text-foreground font-medium"
                          : done
                            ? "text-foreground"
                            : "text-muted-foreground"
                      )}
                    >
                      {step.label}
                    </span>
                  </li>
                );
                })}
              </ol>
            )}
          </section>

          <section className="bg-card rounded-xl border p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-semibold">
                Attachments
              </h2>
              <Button
                variant="outline"
                size="sm"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
              >
                {uploading ? <Loader2 className="animate-spin" /> : <Plus />}
                Add
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={handleFiles}
              />
            </div>
            {order.attachments.length === 0 ? (
              <div className="text-muted-foreground mt-4 flex flex-col items-center gap-2 rounded-lg border border-dashed py-8 text-center text-sm">
                <Paperclip className="size-5" />
                No files yet
              </div>
            ) : (
              <ul className="mt-4 space-y-2">
                {order.attachments.map((a) => (
                  <li
                    key={a.id}
                    className="flex items-center gap-2 rounded-lg border p-2"
                  >
                    <Paperclip className="text-muted-foreground size-4 shrink-0" />
                    <button
                      type="button"
                      onClick={() => openAttachment(a.filePath)}
                      className="hover:text-primary min-w-0 flex-1 truncate text-left text-sm transition-colors"
                    >
                      {a.fileName}
                    </button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-muted-foreground shrink-0"
                      onClick={() => deleteAttachment(a.id, a.filePath)}
                    >
                      <X className="size-3.5" />
                      <span className="sr-only">Remove attachment</span>
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete this order?</DialogTitle>
            <DialogDescription>
              This permanently removes “{order.title}”. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="ghost">Cancel</Button>
            </DialogClose>
            <Button variant="destructive" onClick={handleDelete}>
              <Trash2 />
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div>
      <Skeleton className="h-8 w-80" />
      <Skeleton className="mt-2 h-4 w-48" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <Skeleton className="h-40 w-full rounded-xl" />
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    </div>
  );
}
