import React from "react";
import { Box, Text } from "ink";
import type { ConversationInfo } from "../types/index.js";
import { formatTime } from "../utils/formatters.js";

const RED = "#fc4c34";

interface ConversationSelectorProps {
  conversations: ConversationInfo[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}

export const ConversationSelector: React.FC<ConversationSelectorProps> = ({
  conversations,
  selectedIndex,
}) => {
  return (
    <Box flexDirection="column" paddingX={2} paddingY={1}>
      {/* Header */}
      <Box marginBottom={1} flexDirection="column">
        <Text bold color={RED}>
          📱 XMTP Chat - Main Menu
        </Text>
        <Box borderStyle="single" borderColor="yellow" paddingX={1} marginTop={1}>
          <Text bold color="yellow">
            💡 TIP: Use ↑↓ arrows to navigate, then press Enter
          </Text>
        </Box>
      </Box>

      {/* New Chat Option */}
      <Box marginBottom={1} paddingX={1} backgroundColor={selectedIndex === -1 ? "#2a2a2a" : undefined}>
        <Text bold={selectedIndex === -1}>
          {selectedIndex === -1 ? "▶ " : "  "}
          <Text color={RED}>➕ New Chat</Text>
        </Text>
      </Box>
      {selectedIndex === -1 && (
        <Box marginBottom={1} marginLeft={3}>
          <Text dimColor italic>
            Press Enter, then type an address
          </Text>
        </Box>
      )}

      {/* Divider */}
      {conversations.length > 0 && (
        <Box marginBottom={1}>
          <Text dimColor>──────────────────────────────────────</Text>
        </Box>
      )}

      {/* Conversation List */}
      <Box flexDirection="column">
        {conversations.length === 0 ? (
          <Box marginY={2} paddingX={2} flexDirection="column">
            <Text bold color="yellow">📭 No conversations yet!</Text>
            <Box marginTop={1}>
              <Text dimColor>
                Select "New Chat" above to start chatting
              </Text>
            </Box>
          </Box>
        ) : (
          <>
            <Box marginBottom={1}>
              <Text bold>💬 Your Conversations:</Text>
            </Box>
            {conversations.map((conv, index) => {
              const isSelected = index === selectedIndex;
              const hasUnread = conv.unreadCount > 0;

              return (
                <Box 
                  key={conv.id} 
                  marginBottom={0}
                  paddingX={1}
                  backgroundColor={isSelected ? "#2a2a2a" : undefined}
                >
                  {/* Selection indicator */}
                  <Text>
                    {isSelected ? "▶ " : "  "}
                  </Text>

                  {/* Type badge */}
                  <Text
                    color={conv.type === "group" ? RED : "#cc3f2a"}
                    bold={isSelected}
                  >
                    {conv.type === "group" ? "👥" : "👤"}
                  </Text>

                  {/* Name */}
                  <Text
                    bold={hasUnread || isSelected}
                    color={isSelected ? RED : hasUnread ? "white" : undefined}
                    dimColor={!isSelected && !hasUnread}
                  >
                    {" "}
                    {conv.name}
                  </Text>

                  {/* Last message preview */}
                  {conv.lastMessage && (
                    <Text dimColor>
                      {" "}
                      - {conv.lastMessage.slice(0, 30)}
                      {conv.lastMessage.length > 30 ? "..." : ""}
                    </Text>
                  )}

                  {/* Time */}
                  {conv.lastMessageAt && (
                    <Text dimColor> ({formatTime(conv.lastMessageAt)})</Text>
                  )}

                  {/* Unread count */}
                  {hasUnread && (
                    <Text color={RED} bold>
                      {" "}
                      ({conv.unreadCount})
                    </Text>
                  )}
                </Box>
              );
            })}
          </>
        )}
      </Box>

      {/* Navigation hints */}
      <Box marginTop={2} borderStyle="double" borderColor={RED} paddingX={1}>
        <Text bold color={RED}>⌨️  Controls:</Text>
        <Text dimColor> ↑↓: Navigate • Enter: Select • Esc: Back</Text>
      </Box>
    </Box>
  );
};

