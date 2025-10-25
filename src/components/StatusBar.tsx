import React from "react";
import { Box, Text } from "ink";

const RED = "#fc4c34";

interface StatusBarProps {
  connectionStatus: "connected" | "disconnected" | "connecting";
  address: string;
  conversationCount: number;
  error?: string;
  statusMessage?: string;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  connectionStatus,
  address,
  conversationCount,
  error,
  statusMessage,
}) => {
  const statusColor =
    connectionStatus === "connected"
      ? "green"
      : connectionStatus === "connecting"
        ? "yellow"
        : "red";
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
          borderColor="red"
          paddingX={1}
          marginBottom={1}
        >
          <Text color="red">⚠ {error}</Text>
        </Box>
      )}

      {/* Status bar */}
      <Box
        borderStyle="single"
        borderColor="gray"
        paddingX={1}
        justifyContent="space-between"
        marginBottom={statusMessage ? 1 : 0}
      >
        {/* Left side: connection status */}
        <Box>
          <Text color={statusColor}>{statusText}</Text>
          <Text dimColor>
            {" "}
            {address.slice(0, 6)}...{address.slice(-4)}
          </Text>
          <Text dimColor> • {conversationCount} chats</Text>
        </Box>

        {/* Right side: keybindings */}
        <Box>
          <Text dimColor>^B:</Text>
          <Text color={RED}>Sidebar</Text>
          <Text dimColor> ^K:</Text>
          <Text color={RED}>Switch</Text>
          <Text dimColor> ^C:</Text>
          <Text color={RED}>Quit</Text>
        </Box>
      </Box>

      {/* Status message - at the very bottom */}
      {statusMessage && (
        <Box
          borderStyle="round"
          borderColor="green"
          paddingX={1}
        >
          <Text color="green">✓ {statusMessage}</Text>
        </Box>
      )}
    </Box>
  );
};

