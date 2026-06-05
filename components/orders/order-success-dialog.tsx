"use client";

import Link from "next/link";
import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export function OrderSuccessDialog({
  open,
  onOpenChange,
  orderId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orderId?: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <div className="flex flex-col items-center pt-2 text-center">
          <div className="border-primary/30 mb-4 flex size-16 items-center justify-center rounded-full border">
            <div className="bg-primary text-primary-foreground flex size-10 items-center justify-center rounded-2xl">
              <Check className="size-5" />
            </div>
          </div>
          <DialogHeader className="items-center">
            <DialogTitle className="text-xl">Order created</DialogTitle>
            <DialogDescription className="text-center">
              Your request has been received. Our writers will pick it up and you
              can track its progress anytime.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-6 flex w-full flex-col gap-2">
            <Button asChild>
              <Link href={orderId ? `/orders/${orderId}` : "/orders"}>
                {orderId ? "View order" : "Back to orders"}
              </Link>
            </Button>
            <Button
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="w-full"
            >
              Create another
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
