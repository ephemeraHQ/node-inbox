import React from "react";
import { Box, Text } from "ink";
import type { ConversationInfo } from "../types/index.js";
import { formatTime } from "../utils/formatters.js";

const RED = "#fc4c34";
const DIM_RED = "#cc3f2a";

interface SidebarProps {
  conversations: ConversationInfo[];
  selectedIndex: number;
  currentConversationId: string | null;
  width?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  conversations,
  selectedIndex,
  currentConversationId,
  width = 25,
}) => {
  return (
    <Box
      flexDirection="column"
      width={width}
      borderStyle="round"
      borderColor="gray"
      paddingX={1}
    >
      {/* Header */}
      <Box marginBottom={1}>
        <Text bold color={RED}>
          Conversations ({conversations.length})
        </Text>
      </Box>

      {/* Conversation List */}
      <Box flexDirection="column">
        {conversations.length === 0 ? (
          <Text dimColor>No conversations</Text>
        ) : (
          conversations.map((conv, index) => {
            const isSelected = index === selectedIndex;
            const isCurrent = conv.id === currentConversationId;
            const hasUnread = conv.unreadCount > 0;

            return (
              <Box key={conv.id} marginBottom={0}>
                {/* Selection indicator */}
                <Text color={isSelected ? RED : "gray"}>
                  {isSelected ? "▶" : " "}
                </Text>

                {/* Current conversation indicator */}
                <Text color={isCurrent ? RED : "gray"}>
                  {isCurrent ? "●" : " "}
                </Text>

                {/* Type badge */}
                <Text
                  color={conv.type === "group" ? RED : DIM_RED}
                  bold={isSelected}
                >
                  {conv.type === "group" ? "[G]" : "[D]"}
                </Text>

                {/* Name */}
                <Text
                  bold={hasUnread || isSelected}
                  color={isSelected ? RED : hasUnread ? "white" : undefined}
                  dimColor={!isSelected && !hasUnread}
                >
                  {" "}
                  {conv.name.length > 20 
                    ? `${conv.name.slice(0, 6)}...${conv.name.slice(-6)}`
                    : conv.name.slice(0, width - 12)}
                </Text>

                {/* Unread count */}
                {hasUnread && (
                  <Text color={RED} bold>
                    {" "}
                    ({conv.unreadCount})
                  </Text>
                )}
              </Box>
            );
          })
        )}
      </Box>

      {/* Footer hints */}
      <Box marginTop={1} borderStyle="single" borderColor="gray" paddingX={1}>
        <Text dimColor>↑↓:Navigate Enter:Open</Text>
      </Box>
    </Box>
  );
};

