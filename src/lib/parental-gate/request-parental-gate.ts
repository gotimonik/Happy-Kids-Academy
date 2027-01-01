import { Capacitor } from "@capacitor/core";

/**
 * Apple's Kids Category rules (App Review Guidelines 1.3) require anything
 * that leaves the app — links out, the share sheet, the App Store — to sit
 * behind a "parental gate": a check a grown-up can pass but a young child
 * can't. This is that check, for the iOS app only (Android and the website
 * resolve straight to `true`). Erasing progress and grown-ups' settings ask
 * on every platform.
 *
 * Call it right before the action and only continue on `true`:
 *
 *   if (!(await requestParentalGate())) return;
 *
 * The question UI itself is `<ParentalGateHost />`, mounted once in the root
 * layout; this function just asks it to open and waits for the answer.
 */
export const PARENTAL_GATE_EVENT = "hka:parental-gate";

export interface ParentalGateRequest {
  /** What the grown-up is approving. "leave" opens something outside the app; "erase" deletes the child's progress; "settings" changes something only grown-ups should. */
  reason: "leave" | "erase" | "settings";
  resolve: (passed: boolean) => void;
}

export function parentalGateRequired(): boolean {
  return Capacitor.getPlatform() === "ios";
}

export function requestParentalGate(reason: ParentalGateRequest["reason"] = "leave"): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  // Leaving the app is only gated where Apple requires it. Erasing progress
  // is asked everywhere: it can't be undone, and it's two taps away.
  if (reason === "leave" && !parentalGateRequired()) return Promise.resolve(true);
  return new Promise((resolve) => {
    window.dispatchEvent(
      new CustomEvent<ParentalGateRequest>(PARENTAL_GATE_EVENT, { detail: { resolve, reason } }),
    );
  });
}
