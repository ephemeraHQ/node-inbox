import React from "react";
import { Box, Text } from "ink";
import type { Command } from "./CommandPalette";

const DIM_GREY = "#666666";
const LIGHT_GREY = "#888888";

interface StatusBarProps {
  connectionStatus: "connected" | "disconnected" | "connecting";
  address: string;
  conversationCount: number;
  error?: string;
  statusMessage?: string;
  commands?: Command[];
}

export const StatusBar: React.FC<StatusBarProps> = ({
  connectionStatus,
  address,
  conversationCount,
  error,
  statusMessage,
  commands = [],
}) => {
  const statusColor = LIGHT_GREY;
  const statusText =
    connectionStatus === "connected"
      ? "●"
      : connectionStatus === "connecting"
        ? "◐"
        : "○";

  return (
    <Box flexDirection="column">
      {/* Error bar */}
      {error && (
        <Box
          borderStyle="round"
          borderColor={DIM_GREY}
          paddingX={1}
          marginBottom={1}
        >
          <Text color={LIGHT_GREY}>⚠ {error}</Text>
        </Box>
      )}

      {/* Status bar */}
      <Box
        borderStyle="single"
        borderColor={DIM_GREY}
        paddingX={1}
        justifyContent="space-between"
        marginBottom={statusMessage ? 1 : 0}
      >
        {/* Left side: connection status */}
        <Box>
          <Text color={statusColor}>{statusText}</Text>
          <Text color={DIM_GREY}>
            {" "}
            {address}
          </Text>
          <Text color={DIM_GREY}> • {conversationCount} chats</Text>
        </Box>
        <Box>
          <Text color={DIM_GREY}>^B:</Text>
          <Text color={LIGHT_GREY}>Sidebar</Text>
          <Text color={DIM_GREY}> ^K:</Text>
          <Text color={LIGHT_GREY}>Switch</Text>
          <Text color={DIM_GREY}> ^C:</Text>
          <Text color={LIGHT_GREY}>Quit</Text>
        </Box>
      </Box>

      {/* Command suggestions */}
      {commands.length > 0 && (
        <Box
          borderStyle="round"
          borderColor={DIM_GREY}
          paddingX={1}
          marginBottom={statusMessage ? 1 : 0}
        >
          <Text color={DIM_GREY}>💡 </Text>
          <Text color={DIM_GREY}>Commands: </Text>
          {commands.slice(0, 4).map((cmd, index) => (
            <React.Fragment key={cmd.id}>
              <Text color={LIGHT_GREY}>{cmd.name}</Text>
              {cmd.shortcut && (
                <Text color={DIM_GREY}> ({cmd.shortcut})</Text>
              )}
              {index < Math.min(commands.length, 4) - 1 && (
                <Text color={DIM_GREY}> • </Text>
              )}
            </React.Fragment>
          ))}
        </Box>
      )}

      {/* Status message - at the very bottom */}
      {statusMessage && (
        <Box
          borderStyle="round"
          borderColor={DIM_GREY}
          paddingX={1}
        >
          <Text color={LIGHT_GREY}>✓ {statusMessage}</Text>
        </Box>
      )}
    </Box>
  );
};

