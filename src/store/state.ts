import { create } from "zustand";
import type { AppState } from "../types/index.js";
import type { XmtpEnv } from "@xmtp/agent-sdk";

export const useStore = create<AppState>((set, get) => ({
  // Agent state
  agent: null,
  address: "",
  inboxId: "",
  url: "",
  installations: 0,
  env: (process.env.XMTP_ENV as XmtpEnv) || "production",

  // Conversation state
  conversations: [],
  currentConversation: null,
  messages: [],

  // UI state
  showSidebar: true,
  showCommandPalette: false,
  selectedConversationIndex: -1, // Start with no conversation selected
  inputValue: "",
  commandMode: false,

  // Status state
  isLoading: true,
  loadingStatus: "Initializing...",
  error: "",
  statusMessage: "",
  connectionStatus: "connecting",

  // Actions
  setAgent: (agent) =>
    set({
      agent,
      address: agent?.address || "",
      inboxId: agent?.client?.inboxId || "",
      connectionStatus: "connected",
    }),

  setConversations: (conversations) => set({ conversations }),

  setCurrentConversation: (conversation) =>
    set({
      currentConversation: conversation,
      selectedConversationIndex: conversation
        ? get().conversations.findIndex((c) => c.id === conversation.id)
        : 0,
    }),

  setMessages: (messages) => set({ messages }),

  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),

  toggleSidebar: () => set((state) => ({ showSidebar: !state.showSidebar })),

  toggleCommandPalette: () =>
    set((state) => ({ showCommandPalette: !state.showCommandPalette })),

  setInputValue: (inputValue) => set({ inputValue }),

  setError: (error) => set({ error }),

  setStatusMessage: (statusMessage) => set({ statusMessage }),

  setLoadingStatus: (loadingStatus) =>
    set({ loadingStatus, isLoading: loadingStatus !== "" }),

  nextConversation: () => {
    const { conversations, selectedConversationIndex } = get();
    // If no conversations, stay at -1 (no selection)
    if (conversations.length === 0) {
      set({ selectedConversationIndex: -1 });
      return;
    }
    // Start from -1 (New Chat) if no conversations, otherwise cycle through
    const maxIndex = conversations.length - 1;
    const nextIndex = selectedConversationIndex >= maxIndex ? -1 : selectedConversationIndex + 1;
    set({ selectedConversationIndex: nextIndex });
  },

  prevConversation: () => {
    const { conversations, selectedConversationIndex } = get();
    // If no conversations, stay at -1 (no selection)
    if (conversations.length === 0) {
      set({ selectedConversationIndex: -1 });
      return;
    }
    const maxIndex = conversations.length - 1;
    // Cycle: ... -> 2 -> 1 -> 0 -> -1 (New Chat) -> maxIndex -> ...
    const prevIndex = selectedConversationIndex <= -1 ? maxIndex : selectedConversationIndex - 1;
    set({ selectedConversationIndex: prevIndex });
  },

  selectConversation: (index) => {
    const { conversations } = get();
    // Allow -1 for "New Chat" option
    if (index === -1 || (index >= 0 && index < conversations.length)) {
      set({ selectedConversationIndex: index });
    }
  },

  setCommandMode: (commandMode) => set({ commandMode }),
}));

