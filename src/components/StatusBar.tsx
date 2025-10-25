import React from "react";
import { Box, Text } from "ink";
import type { Command } from "./CommandPalette";

const RED = "#fc4c34";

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
            {address}
          </Text>
          <Text dimColor> • {conversationCount} chats</Text>
        </Box>
        <Box>
          <Text dimColor>^B:</Text>
          <Text color={RED}>Sidebar</Text>
          <Text dimColor> ^K:</Text>
          <Text color={RED}>Switch</Text>
          <Text dimColor> ^C:</Text>
          <Text color={RED}>Quit</Text>
        </Box>
      </Box>

      {/* Command suggestions */}
      {commands.length > 0 && (
        <Box
          borderStyle="round"
          borderColor="gray"
          paddingX={1}
          marginBottom={statusMessage ? 1 : 0}
        >
          <Text dimColor>💡 </Text>
          <Text dimColor>Commands: </Text>
          {commands.slice(0, 4).map((cmd, index) => (
            <React.Fragment key={cmd.id}>
              <Text color={RED}>{cmd.name}</Text>
              {cmd.shortcut && (
                <Text dimColor> ({cmd.shortcut})</Text>
              )}
              {index < Math.min(commands.length, 4) - 1 && (
                <Text dimColor> • </Text>
              )}
            </React.Fragment>
          ))}
        </Box>
      )}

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

