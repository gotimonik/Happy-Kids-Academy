"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { requestParentalGate } from "@/lib/parental-gate/request-parental-gate";
import { trackEvent } from "@/lib/analytics/track-event";
import { useTranslation } from "@/lib/i18n/use-translation";
import { useWritingPracticeStore } from "@/store/writing-practice-store";
import type { CategorySlug } from "@/types/category";

/**
 * Scoped "Clear Progress" control for one category's writing practice —
 * wipes its traced-letter scores and resume position only, leaving stars,
 * coins, quiz progress, and every other category untouched. Mirrors the
 * confirm-dialog pattern of Settings' global "Reset Progress"
 * (`settings-panel.tsx`), just narrowed to one category and one feature.
 */
export function ClearWritingProgressButton({
  categorySlug,
  categoryTitle,
}: {
  categorySlug: CategorySlug;
  categoryTitle: string;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const clearCategoryProgress = useWritingPracticeStore((state) => state.clearCategoryProgress);
  const t = useTranslation();

  return (
    <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
      {/* Not a DialogTrigger: a grown-up has to answer first. */}
        <Button
          type="button"
          onClick={async () => {
            if (await requestParentalGate("erase")) setConfirmOpen(true);
          }}
          variant="ghost" size="sm" className="mx-auto text-muted-foreground">
          <RotateCcw className="size-5" aria-hidden="true" />
          {t("practice.clearProgress")}
        </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("practice.clearConfirmTitle")}</DialogTitle>
          <DialogDescription>{t("practice.clearConfirmDescription", { category: categoryTitle })}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setConfirmOpen(false)}>
            {t("common.cancel")}
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              clearCategoryProgress(categorySlug);
              trackEvent("writing_progress_clear", { category: categorySlug });
              setConfirmOpen(false);
            }}
          >
            {t("practice.clearConfirmButton")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
