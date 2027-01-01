import { Capacitor } from "@capacitor/core";

const REMINDER_ID = 1;
const CHANNEL_ID = "parent-reminder";

export type ReminderResult = "on" | "not-allowed" | "failed";

/** Only the installed apps can remind: a website can't while it's closed. */
export function canRemind(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.isPluginAvailable("LocalNotifications");
}

/**
 * One quiet notification a day, made by the phone itself: nothing is sent to
 * a server. It's written to the grown-up and never to the child, and setting
 * it again replaces the one before.
 */
export async function setParentReminder(time: string, text: { title: string; body: string }): Promise<ReminderResult> {
  try {
    const { LocalNotifications } = await import("@capacitor/local-notifications");
    const { display } = await LocalNotifications.requestPermissions();
    if (display !== "granted") return "not-allowed";
    if (Capacitor.getPlatform() === "android") {
      await LocalNotifications.createChannel({ id: CHANNEL_ID, name: text.title, importance: 3 });
    }
    const [hour = 0, minute = 0] = time.split(":").map(Number);
    await LocalNotifications.cancel({ notifications: [{ id: REMINDER_ID }] });
    await LocalNotifications.schedule({
      notifications: [
        {
          id: REMINDER_ID,
          ...text,
          channelId: CHANNEL_ID,
          schedule: { on: { hour, minute } },
          // A few minutes either way doesn't matter, and asking for the exact minute would
          // send the grown-up to Android's "Alarms & reminders" settings first.
          isExactNotification: false,
        },
      ],
    });
    return "on";
  } catch (error) {
    console.warn("Couldn't set the reminder.", error);
    return "failed";
  }
}

export async function cancelParentReminder(): Promise<void> {
  try {
    const { LocalNotifications } = await import("@capacitor/local-notifications");
    await LocalNotifications.cancel({ notifications: [{ id: REMINDER_ID }] });
  } catch (error) {
    console.warn("Couldn't cancel the reminder.", error);
  }
}
