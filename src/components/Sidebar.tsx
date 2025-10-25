import React from "react";
import { Box, Text } from "ink";
import type { ConversationInfo } from "../types/index.js";

const DIM_GREY = "#666666";
const LIGHT_GREY = "#888888";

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
      borderColor={DIM_GREY}
      paddingX={1}
    >
      {/* Header */}
      <Box marginBottom={1}>
        <Text bold color={LIGHT_GREY}>
          Conversations ({conversations.length})
        </Text>
      </Box>

      {/* Conversation List */}
      <Box flexDirection="column">
        {conversations.length === 0 ? (
          <Text color={DIM_GREY}>No conversations</Text>
        ) : (
          conversations.map((conv, index) => {
            const isSelected = index === selectedIndex;
            const isCurrent = conv.id === currentConversationId;
            const hasUnread = conv.unreadCount > 0;

            return (
              <Box key={conv.id} marginBottom={0}>
                {/* Selection indicator */}
                <Text color={isSelected ? LIGHT_GREY : DIM_GREY}>
                  {isSelected ? "▶" : " "}
                </Text>

                {/* Current conversation indicator */}
                <Text color={isCurrent ? LIGHT_GREY : DIM_GREY}>
                  {isCurrent ? "●" : " "}
                </Text>

                {/* Type badge */}
                <Text
                  color={conv.type === "group" ? LIGHT_GREY : DIM_GREY}
                  bold={isSelected}
                >
                  {conv.type === "group" ? "[G]" : "[D]"}
                </Text>

                {/* Name */}
                <Text
                  bold={hasUnread || isSelected}
                  color={isSelected ? LIGHT_GREY : hasUnread ? "white" : undefined}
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
        <Text color={DIM_GREY}>↑↓:Navigate Enter:Open</Text>
      </Box>
    </Box>
  );
};

