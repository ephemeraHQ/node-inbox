import type { Conversation, Group, Dm } from "@xmtp/agent-sdk";

export const isGroup = (conversation: Conversation): conversation is Group => {
  return conversation.constructor.name === "Group";
};

export const isDm = (conversation: Conversation): conversation is Dm => {
  return conversation.constructor.name === "Dm";
};

export const isEthAddress = (identifier: string): boolean => {
  return identifier.startsWith("0x") && identifier.length === 42;
};

export const handleError = (
  error: unknown,
  context: string,
): string => {
  const err = error as Error;
  return `${context}: ${err.message}`;
};

