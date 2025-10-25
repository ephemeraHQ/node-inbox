import type { Conversation, XmtpEnv } from "@xmtp/agent-sdk";

export interface FormattedMessage {
  id: string;
  timestamp: string;
  sender: string;
  content: string;
  isFromSelf: boolean;
  sentAt: Date;
}

export interface ConversationInfo {
  id: string;
  conversation: Conversation;
  name: string;
  type: "dm" | "group";
  peerAddress?: string;
  peerInboxId?: string;
  unreadCount: number;
  lastMessageAt?: Date;
  lastMessage?: string;
}

export interface AppState {
  // Agent state
  agent: any | null;
  address: string;
  inboxId: string;
  url: string;
  installations: number;
  env: XmtpEnv;

  // Conversation state
  conversations: ConversationInfo[];
  currentConversation: ConversationInfo | null;
  messages: FormattedMessage[];

  // UI state
  showSidebar: boolean;
  showCommandPalette: boolean;
  selectedConversationIndex: number;
  inputValue: string;
  commandMode: boolean;

  // Status state
  isLoading: boolean;
  loadingStatus: string;
  error: string;
  statusMessage: string;
  connectionStatus: "connected" | "disconnected" | "connecting";

  // Actions
  setAgent: (agent: any) => void;
  setConversations: (conversations: ConversationInfo[]) => void;
  setCurrentConversation: (conversation: ConversationInfo | null) => void;
  setMessages: (messages: FormattedMessage[]) => void;
  addMessage: (message: FormattedMessage) => void;
  toggleSidebar: () => void;
  toggleCommandPalette: () => void;
  setInputValue: (value: string) => void;
  setError: (error: string) => void;
  setStatusMessage: (message: string) => void;
  setLoadingStatus: (status: string) => void;
  nextConversation: () => void;
  prevConversation: () => void;
  selectConversation: (index: number) => void;
  setCommandMode: (mode: boolean) => void;
}

export type KeyBinding = {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  description: string;
  action: () => void;
};

