import React from "react";
import { Box, Text } from "ink";
import type { FormattedMessage, ConversationInfo } from "../types/index.js";
import { ConversationSelector } from "./ConversationSelector.js";

const DIM_GREY = "#666666";
const LIGHT_GREY = "#888888";

interface ChatViewProps {
  conversation: ConversationInfo | null;
  messages: FormattedMessage[];
  height?: number;
  // Conversation selector props
  allConversations?: ConversationInfo[];
  selectedConversationIndex?: number;
  onSelectConversation?: (index: number) => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  conversation,
  messages,
  height = 15,
  allConversations = [],
  selectedConversationIndex = 0,
  onSelectConversation,
}) => {
  // Show last N messages that fit in the height
  const visibleMessages = messages.slice(-height);

  // Helper function to format long text with proper indentation
  const formatLongText = (text: string, prefix: string) => {
    const lines = text.split("\n");
    if (lines.length === 1) {
      return text;
    }

    // For multi-line content, indent continuation lines
    return lines
      .map((line, index) => {
        if (index === 0) return line;
        // Add indentation to match the prefix length
        const indent = " ".repeat(prefix.length);
        return `${indent}${line}`;
      })
      .join("\n");
  };

  if (!conversation) {
    // Show conversation selector instead of empty state
    return (
      <Box flexDirection="column" height={height} minHeight={height}>
        <ConversationSelector
          conversations={allConversations}
          selectedIndex={selectedConversationIndex}
          onSelect={onSelectConversation || (() => {})}
        />
      </Box>
    );
  }

  return (
    <Box flexDirection="column" height={height} minHeight={height}>
      {/* Chat header */}
      <Box borderColor={DIM_GREY} paddingX={0} marginBottom={1} flexShrink={0}>
        <Text bold color={LIGHT_GREY}>
          {conversation.type === "group" ? "👥 GROUP: " : "💬 DM: "}
          {conversation.name}
        </Text>
      </Box>

      {/* Messages */}
      <Box flexDirection="column" flexGrow={1} minHeight={0}>
        {visibleMessages.length === 0 ? (
          <Text color={DIM_GREY}>No messages yet...</Text>
        ) : (
          visibleMessages.map((msg) => {
            const prefix = `[${msg.timestamp}] ${msg.sender}: `;
            const formattedContent = formatLongText(msg.content, prefix);

            return (
              <Box key={msg.id} flexDirection="column" marginBottom={0}>
                <Text>
                  <Text color={DIM_GREY}>[{msg.timestamp}] </Text>
                  <Text bold color={msg.isFromSelf ? LIGHT_GREY : LIGHT_GREY}>
                    {msg.sender}:
                  </Text>
                  <Text> {formattedContent}</Text>
                </Text>
              </Box>
            );
          })
        )}
      </Box>
    </Box>
  );
};

