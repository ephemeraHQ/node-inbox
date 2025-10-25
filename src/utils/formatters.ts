import type { DecodedMessage } from "@xmtp/agent-sdk";
import type { FormattedMessage } from "../types/index.js";

export const formatMessage = (
  message: DecodedMessage,
  selfInboxId: string,
  selfAddress?: string,
): FormattedMessage => {
  const timestamp = message.sentAt.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const isFromSelf = message.senderInboxId === selfInboxId;
  const sender = isFromSelf
    ? "You"
    : selfAddress
      ? selfAddress.slice(0, 6) + "..." + selfAddress.slice(-4)
      : message.senderInboxId.slice(0, 8) + "...";

  let content: string;
  if (typeof message.content === "string") {
    content = message.content;
  } else {
    // For non-string content (like JSON objects), show a summary instead of full JSON
    try {
      const obj = message.content as Record<string, any>;
      if (obj && typeof obj === "object") {
        // Show a summary of the object structure
        const keys = Object.keys(obj);
        if (keys.length === 0) {
          content = "[Empty object]";
        } else if (keys.length <= 3) {
          // For small objects, show key-value pairs
          content = keys.map(key => `${key}: ${typeof obj[key] === 'object' ? '[Object]' : obj[key]}`).join(", ");
        } else {
          // For large objects, show just the keys
          content = `[Object with ${keys.length} properties: ${keys.slice(0, 3).join(", ")}${keys.length > 3 ? "..." : ""}]`;
        }
      } else {
        content = `[${typeof message.content}]`;
      }
    } catch {
      content = "[Complex data]";
    }
  }

  return {
    id: message.id,
    timestamp,
    sender,
    content,
    isFromSelf,
    sentAt: message.sentAt,
  };
};

export const formatAddress = (address: string, length = 10): string => {
  if (address.length <= length) return address;
  const start = Math.floor(length / 2);
  const end = length - start - 3;
  return `${address.slice(0, start)}...${address.slice(-end)}`;
};

export const formatTime = (date: Date): string => {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "now";
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
};

