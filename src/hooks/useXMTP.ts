import { useState, useEffect, useRef } from "react";
import {
  Agent,
  IdentifierKind,
  type Conversation,
  type DecodedMessage,
  type XmtpEnv,
  type Dm,
} from "@xmtp/agent-sdk";
import { Client } from "@xmtp/node-sdk";
import { getTestUrl } from "@xmtp/agent-sdk/debug";
import { createSigner, createUser } from "@xmtp/agent-sdk/user";
import { generatePrivateKey } from "viem/accounts";
import { getRandomValues } from "node:crypto";
import { fromString, toString } from "uint8arrays";
import { isGroup, isDm, isEthAddress } from "../utils/helpers.js";
import { formatMessage } from "../utils/formatters.js";
import type { ConversationInfo, FormattedMessage } from "../types/index.js";

// Global agent instance to prevent multiple initializations
let globalAgent: Agent | null = null;

interface UseXMTPOptions {
  env: XmtpEnv;
  agentIdentifiers?: string[];
  onError?: (error: string) => void;
  onStatusChange?: (status: string) => void;
}

interface UseXMTPReturn {
  agent: Agent | null;
  address: string;
  inboxId: string;
  url: string;
  installations: number;
  conversations: ConversationInfo[];
  currentConversation: ConversationInfo | null;
  messages: FormattedMessage[];
  isLoading: boolean;
  error: string;
  setCurrentConversationById: (id: string) => Promise<void>;
  sendMessage: (content: string) => Promise<void>;
  findOrCreateConversation: (identifiers: string[]) => Promise<void>;
  refreshConversations: () => Promise<void>;
}

// Helper to get Ethereum address from conversation
const getEthereumAddress = async (
  conversation: Conversation,
): Promise<string | null> => {
  const members = await conversation.members();

  for (const member of members) {
    const ethIdentifier = member.accountIdentifiers.find(
      (id) => id.identifierKind === IdentifierKind.Ethereum,
    );

    if (ethIdentifier) {
      return ethIdentifier.identifier;
    }
  }
  return null;
};

// Convert Conversation to ConversationInfo
const toConversationInfo = async (
  conversation: Conversation,
): Promise<ConversationInfo> => {
  const messages = await conversation.messages();
  const lastMessage = messages[messages.length - 1];

  if (isGroup(conversation)) {
    return {
      id: conversation.id,
      conversation,
      name: conversation.name || "Unnamed Group",
      type: "group",
      unreadCount: 0,
      lastMessageAt: lastMessage?.sentAt,
      lastMessage: typeof lastMessage?.content === "string" ? lastMessage.content : "",
    };
  } else {
    const dm = conversation as Dm;
    const peerAddress = await getEthereumAddress(conversation);
    return {
      id: conversation.id,
      conversation,
      name: peerAddress || dm.peerInboxId.slice(0, 16) + "...",
      type: "dm",
      peerAddress: peerAddress || undefined,
      peerInboxId: dm.peerInboxId,
      unreadCount: 0,
      lastMessageAt: lastMessage?.sentAt,
      lastMessage: typeof lastMessage?.content === "string" ? lastMessage.content : "",
    };
  }
};

export const useXMTP = (options: UseXMTPOptions): UseXMTPReturn => {
  const { env, agentIdentifiers, onError, onStatusChange } = options;

  const [agent, setAgent] = useState<Agent | null>(null);
  const [address, setAddress] = useState<string>("");
  const [inboxId, setInboxId] = useState<string>("");
  const [url, setUrl] = useState<string>("");
  const [installations, setInstallations] = useState<number>(0);
  const [conversations, setConversations] = useState<ConversationInfo[]>([]);
  const [currentConversation, setCurrentConversation] =
    useState<ConversationInfo | null>(null);
  const [messages, setMessages] = useState<FormattedMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  const streamRef = useRef<AsyncIterable<DecodedMessage> | null>(null);
  const isStreamingRef = useRef(false);
  const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isInitializingRef = useRef(false);

  // Initialize agent
  useEffect(() => {
    // Prevent multiple initializations
    if (isInitializingRef.current || agent || globalAgent) {
      if (globalAgent && !agent) {
        setAgent(globalAgent);
        setAddress(globalAgent.address || "");
        setInboxId(globalAgent.client.inboxId);
        setUrl(getTestUrl(globalAgent.client) || "");
        setIsLoading(false);
      }
      return;
    }

    const initAgent = async () => {
      isInitializingRef.current = true;
      try {
        onStatusChange?.("Initializing XMTP client...");

        let walletKey = process.env.XMTP_CLIENT_WALLET_KEY;
        let dbEncryptionKey = process.env.XMTP_CLIENT_DB_ENCRYPTION_KEY;

        if (!walletKey || !dbEncryptionKey) {
          walletKey = generatePrivateKey();
          dbEncryptionKey = toString(getRandomValues(new Uint8Array(32)), "hex");
        }

        const user = createUser(walletKey as `0x${string}`);
        const signer = createSigner(user);

        const encryptionKeyBytes = fromString(dbEncryptionKey, "hex");

        const newAgent = await Agent.create(signer, {
          env,
          dbEncryptionKey: encryptionKeyBytes,
          dbPath: (inboxId) => "." + `/cli-${env}-${inboxId.slice(0, 8)}.db3`,
        });

        // Store globally to prevent re-initialization
        globalAgent = newAgent;

        setAgent(newAgent);
        setAddress(newAgent.address || "");
        setInboxId(newAgent.client.inboxId);
        setUrl(getTestUrl(newAgent.client) || "");

        const finalInboxState = await Client.inboxStateFromInboxIds(
          [newAgent.client.inboxId],
          env,
        );
        setInstallations(finalInboxState[0].installations.length);

        onStatusChange?.("Syncing conversations...");
        await newAgent.client.conversations.sync();
        const convList = await newAgent.client.conversations.list();
        const conversationInfos = await Promise.all(
          convList.map(toConversationInfo),
        );
        setConversations(conversationInfos);

        // If agent identifiers provided, create/find conversation
        if (agentIdentifiers && agentIdentifiers.length > 0) {
          onStatusChange?.("Connecting to conversation...");
          const conv = await findOrCreateConversationInternal(
            newAgent,
            agentIdentifiers,
          );
          if (conv) {
            const convInfo = await toConversationInfo(conv);
            setCurrentConversation(convInfo);
            await loadMessages(conv, newAgent);
            await startMessageStream(conv, newAgent);
          }
        }

        onStatusChange?.("");
        setIsLoading(false);

        // Set up live streaming - refresh conversations every 30 seconds
        if (refreshIntervalRef.current) {
          clearInterval(refreshIntervalRef.current);
        }
        refreshIntervalRef.current = setInterval(async () => {
          try {
            await newAgent.client.conversations.sync();
            const convList = await newAgent.client.conversations.list();
            const conversationInfos = await Promise.all(
              convList.map(toConversationInfo),
            );
            setConversations(conversationInfos);
          } catch (err) {
            // Silently fail for background refresh
            console.warn("Background refresh failed:", err);
          }
        }, 30000); // 30 seconds
      } catch (err: unknown) {
        const errMsg = `Failed to initialize: ${(err as Error).message}`;
        setError(errMsg);
        onError?.(errMsg);
        setIsLoading(false);
        isInitializingRef.current = false;
      }
    };

    initAgent();

    // Cleanup function
    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
        refreshIntervalRef.current = null;
      }
      if (streamRef.current) {
        // Stop streaming if active
        isStreamingRef.current = false;
        streamRef.current = null;
      }
    };
  }, [env, agentIdentifiers]);

  // Find or create conversation
  const findOrCreateConversationInternal = async (
    agentInstance: Agent,
    identifiers: string[],
  ): Promise<Conversation | null> => {
    const client = agentInstance.client;
    const groupOptions = {
      groupName: "CLI Group Chat",
      groupDescription: "Group created from CLI",
    };

    try {
      if (identifiers.length > 1) {
        // Create group
        const allEthAddresses = identifiers.every(isEthAddress);

        if (allEthAddresses) {
          const memberIdentifiers = identifiers.map((id) => ({
            identifier: id,
            identifierKind: IdentifierKind.Ethereum,
          }));
          return await client.conversations.newGroupWithIdentifiers(
            memberIdentifiers,
            groupOptions,
          );
        }

        return await client.conversations.newGroup(identifiers, groupOptions);
      }

      // Create/find DM
      const identifier = identifiers[0];

      // Try to find existing conversation
      await client.conversations.sync();
      const convs = await client.conversations.list();

      for (const conv of convs) {
        if (!isDm(conv)) continue;

        if (conv.peerInboxId.toLowerCase() === identifier.toLowerCase()) {
          return conv;
        }

        if (isEthAddress(identifier)) {
          const members = await conv.members();
          const foundMember = members.find((member) => {
            const ethId = member.accountIdentifiers.find(
              (id) => id.identifierKind === IdentifierKind.Ethereum,
            );
            return ethId?.identifier.toLowerCase() === identifier.toLowerCase();
          });

          if (foundMember) return conv;
        }
      }

      // Create new DM
      return isEthAddress(identifier)
        ? await client.conversations.newDmWithIdentifier({
            identifier,
            identifierKind: IdentifierKind.Ethereum,
          })
        : await client.conversations.newDm(identifier);
    } catch (err: unknown) {
      const errMsg = `Failed to create conversation: ${(err as Error).message}`;
      setError(errMsg);
      onError?.(errMsg);
      return null;
    }
  };

  // Load messages
  const loadMessages = async (conv: Conversation, agentInstance: Agent) => {
    await conv.sync();
    const msgs = await conv.messages();
    const formatted = msgs
      .slice(-50)
      .map((msg) =>
        formatMessage(msg, agentInstance.client.inboxId, agentInstance.address),
      );
    setMessages(formatted);
  };

  // Start message stream
  const startMessageStream = async (
    conv: Conversation,
    agentInstance: Agent,
  ) => {
    if (isStreamingRef.current) return;

    isStreamingRef.current = true;
    const client = agentInstance.client;

    try {
      streamRef.current = await client.conversations.streamAllMessages();

      (async () => {
        if (!streamRef.current) return;

        for await (const message of streamRef.current) {
          if (message.conversationId !== conv.id) continue;

          const formatted = formatMessage(
            message,
            agentInstance.client.inboxId,
            agentInstance.address,
          );
          setMessages((prev) => [...prev, formatted]);
        }
      })().catch((err) => {
        const errMsg = `Stream error: ${(err as Error).message}`;
        setError(errMsg);
        onError?.(errMsg);
        isStreamingRef.current = false;
      });
    } catch (err: unknown) {
      const errMsg = `Failed to start stream: ${(err as Error).message}`;
      setError(errMsg);
      onError?.(errMsg);
      isStreamingRef.current = false;
    }
  };

  // Public methods
  const setCurrentConversationById = async (id: string) => {
    const conv = conversations.find((c) => c.id === id);
    if (conv && agent) {
      setCurrentConversation(conv);
      await loadMessages(conv.conversation, agent);
      await startMessageStream(conv.conversation, agent);
    }
  };

  const sendMessage = async (content: string) => {
    if (!currentConversation || !agent) {
      throw new Error("No active conversation or agent");
    }

    await currentConversation.conversation.send(content);
  };

  const findOrCreateConversation = async (identifiers: string[]) => {
    if (!agent) throw new Error("Agent not initialized");

    const conv = await findOrCreateConversationInternal(agent, identifiers);
    if (conv) {
      const convInfo = await toConversationInfo(conv);
      setCurrentConversation(convInfo);

      // Update conversations list
      const exists = conversations.find((c) => c.id === convInfo.id);
      if (!exists) {
        setConversations([...conversations, convInfo]);
      }

      await loadMessages(conv, agent);
      await startMessageStream(conv, agent);
    }
  };

  const refreshConversations = async () => {
    if (!agent) throw new Error("Agent not initialized");
    
    try {
      // Sync conversations to get latest
      await agent.client.conversations.sync();
      const convList = await agent.client.conversations.list();
      const conversationInfos = await Promise.all(
        convList.map(toConversationInfo),
      );
      setConversations(conversationInfos);
    } catch (err: unknown) {
      throw new Error(`Failed to refresh conversations: ${(err as Error).message}`);
    }
  };

  return {
    agent,
    address,
    inboxId,
    url,
    installations,
    conversations,
    currentConversation,
    messages,
    isLoading,
    error,
    setCurrentConversationById,
    sendMessage,
    findOrCreateConversation,
    refreshConversations,
  };
};

