import { describe, expect, it, vi } from "vitest";
import webpush from "web-push";
import { buildNotificationPayload, sendWebPushNotification } from "./webPush";

vi.mock("web-push", () => ({
  default: {
    setVapidDetails: vi.fn(),
    sendNotification: vi.fn().mockResolvedValue({ statusCode: 201 }),
  },
}));

describe("buildNotificationPayload", () => {
  it("serialises the notification content as JSON", () => {
    const payload = buildNotificationPayload({
      title: "New roast added",
      body: "A new roast was added in Portugal",
      url: "/countries/portugal",
    });

    expect(JSON.parse(payload)).toEqual({
      title: "New roast added",
      body: "A new roast was added in Portugal",
      url: "/countries/portugal",
    });
  });

  it("omits the url field when none is given", () => {
    const payload = buildNotificationPayload({ title: "Hello", body: "World" });

    expect(JSON.parse(payload)).toEqual({ title: "Hello", body: "World" });
  });
});

describe("sendWebPushNotification", () => {
  const subscription = {
    endpoint: "https://push.example.com/abc",
    keys: { p256dh: "p256dh-key", auth: "auth-key" },
  };
  const vapid = {
    publicKey: "public-key",
    privateKey: "private-key",
    subject: "https://www.roastdinnersaroundtheworld.com",
  };
  const content = { title: "Hello", body: "World" };

  it("configures VAPID details before sending", async () => {
    await sendWebPushNotification(subscription, content, vapid);

    expect(webpush.setVapidDetails).toHaveBeenCalledWith(
      vapid.subject,
      vapid.publicKey,
      vapid.privateKey
    );
  });

  it("sends the notification payload to the subscription", async () => {
    await sendWebPushNotification(subscription, content, vapid);

    expect(webpush.sendNotification).toHaveBeenCalledWith(
      subscription,
      buildNotificationPayload(content)
    );
  });
});
