"use client";

import { Pencil, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Emoji } from "@/components/shared/emoji";
import { Skeleton } from "@/components/shared/skeleton-card";
import { toNativeStaticHref } from "@/components/shared/static-link";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { switchToChild } from "@/lib/children/child-storage";
import { useTranslation } from "@/lib/i18n/use-translation";
import { requestParentalGate } from "@/lib/parental-gate/request-parental-gate";
import { cn } from "@/lib/utils";
import { MAX_CHILDREN, useChildrenStore, type Child } from "@/store/children-store";
import { ChildForm } from "./child-form";
import { useActiveChild } from "./use-active-child";

/** "Who's playing?" Children can switch by themselves; adding, renaming and removing is for grown-ups. */
export function ChildrenPageClient() {
  const children = useChildrenStore((state) => state.children);
  const add = useChildrenStore((state) => state.add);
  const edit = useChildrenStore((state) => state.edit);
  const remove = useChildrenStore((state) => state.remove);
  const active = useActiveChild();
  const router = useRouter();
  const t = useTranslation();
  const [form, setForm] = useState<Child | "new" | null>(null);
  const [removing, setRemoving] = useState<Child | null>(null);

  if (!active) return <Skeleton className="mx-auto h-72 w-full max-w-md rounded-3xl" />;

  if (form) {
    const child = form === "new" ? undefined : form;
    return (
      <>
        <ChildForm
          child={child}
          onCancel={() => setForm(null)}
          onSave={(name, art) => {
            if (child) edit(child.id, name, art);
            else add(name, art);
            setForm(null);
          }}
          // Whoever is playing can't be removed: switch first.
          onRemove={child && child.id !== active.id ? () => setRemoving(child) : undefined}
        />
        <Dialog open={removing !== null} onOpenChange={(open) => !open && setRemoving(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t("children.removeTitle", { name: removing?.name || t("children.me") })}</DialogTitle>
              <DialogDescription>{t("children.removeDescription")}</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setRemoving(null)}>
                {t("common.cancel")}
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  if (removing) remove(removing.id);
                  setRemoving(null);
                  setForm(null);
                }}
              >
                {t("children.remove")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  async function openForm(target: Child | "new") {
    if (await requestParentalGate("settings")) setForm(target);
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-5">
      <h2 className="text-center font-display text-3xl font-bold md:hidden">{t("children.title")}</h2>
      <div className="stagger-in grid grid-cols-2 gap-4">
        {children.map((child) => {
          const name = child.name || t("children.me");
          const isActive = child.id === active.id;
          return (
            <div key={child.id} className="relative">
              <button
                type="button"
                aria-current={isActive || undefined}
                onClick={() => (isActive ? router.push(toNativeStaticHref("/")) : switchToChild(child.id))}
                className={cn(
                  "tilt-3d panel-3d flex w-full flex-col items-center gap-2 rounded-3xl border-4 border-transparent px-2 pb-4 pt-6",
                  isActive && "border-success",
                )}
              >
                <span aria-hidden="true" className="text-[5.5rem] leading-none">
                  <Emoji className="drop-3d">{child.art}</Emoji>
                </span>
                <span className="w-full truncate font-display text-xl font-bold">{name}</span>
              </button>
              <button
                type="button"
                aria-label={t("children.edit", { name })}
                onClick={() => void openForm(child)}
                className="absolute right-2.5 top-2.5 flex size-10 items-center justify-center rounded-full bg-secondary active:scale-95"
              >
                <Pencil className="size-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
        {children.length < MAX_CHILDREN && (
          <button
            type="button"
            onClick={() => void openForm("new")}
            className="flex min-h-44 flex-col items-center justify-center gap-2 rounded-3xl border-4 border-dashed border-foreground/25 bg-card/60 font-display text-lg font-bold active:scale-95"
          >
            <Plus className="size-12" strokeWidth={3} aria-hidden="true" />
            {t("children.add")}
          </button>
        )}
      </div>
      <p className="text-center text-sm font-semibold text-muted-foreground">{t("children.note")}</p>
    </div>
  );
}
