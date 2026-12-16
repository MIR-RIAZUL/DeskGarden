import { invoke } from "@tauri-apps/api/core";

function isTauriRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export async function notifyDesktop(title: string, body: string): Promise<void> {
  if (isTauriRuntime()) {
    try {
      await invoke("cmd_send_notification", { title, body });
    } catch {
      // Never block timer completion if notification fails
    }
    return;
  }

  if (typeof window !== "undefined" && "Notification" in window) {
    try {
      if (Notification.permission === "granted") {
        new Notification(title, { body });
      }
    } catch {
      // Ignore in headless browser
    }
  }
}
