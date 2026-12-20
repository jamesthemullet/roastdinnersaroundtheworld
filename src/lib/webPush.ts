import webpush, { type PushSubscription, type SendResult } from "web-push";

export interface NotificationContent {
  title: string;
  body: string;
  url?: string;
}

export interface VapidConfig {
  publicKey: string;
  privateKey: string;
  subject: string;
}

export function buildNotificationPayload(content: NotificationContent): string {
  return JSON.stringify(content);
}

export function sendWebPushNotification(
  subscription: PushSubscription,
  content: NotificationContent,
  vapid: VapidConfig
): Promise<SendResult> {
  webpush.setVapidDetails(vapid.subject, vapid.publicKey, vapid.privateKey);
  return webpush.sendNotification(subscription, buildNotificationPayload(content));
}
