import React, { useState, useEffect } from "react";
import { Box, Text, useInput } from "ink";
import TextInput from "ink-text-input";

const RED = "#fc4c34";

export interface Command {
  id: string;
  name: string;
  description: string;
  shortcut?: string;
  action: () => void;
}

interface CommandPaletteProps {
  commands: Command[];
  onClose: () => void;
  onExecute: (command: Command) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  commands,
  onClose,
  onExecute,
}) => {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Filter commands based on query
  const filteredCommands = commands.filter(
    (cmd) =>
      cmd.name.toLowerCase().includes(query.toLowerCase()) ||
      cmd.description.toLowerCase().includes(query.toLowerCase()),
  );

  // Reset selected index when query changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Keyboard navigation
  useInput((input, key) => {
    if (key.upArrow) {
      setSelectedIndex(prev => 
        prev > 0 ? prev - 1 : filteredCommands.length - 1
      );
      return;
    }

    if (key.downArrow) {
      setSelectedIndex(prev => 
        prev < filteredCommands.length - 1 ? prev + 1 : 0
      );
      return;
    }

    if (key.return) {
      if (filteredCommands.length > 0) {
        onExecute(filteredCommands[selectedIndex]);
        onClose();
      }
      return;
    }

    if (key.escape) {
      onClose();
      return;
    }
  });

  const handleSubmit = () => {
    if (filteredCommands.length > 0) {
      onExecute(filteredCommands[selectedIndex]);
      onClose();
    }
  };

  return (
    <Box
      flexDirection="column"
      borderStyle="double"
      borderColor={RED}
      paddingX={1}
      paddingY={1}
    >
      {/* Header */}
      <Box marginBottom={1}>
        <Text bold color={RED}>
          Command Palette
        </Text>
        <Text dimColor> (Press Esc to close)</Text>
      </Box>

      {/* Search input */}
      <Box marginBottom={1} borderStyle="single" borderColor="gray" paddingX={1}>
        <Text color={RED}>❯ </Text>
        <TextInput
          value={query}
          onChange={setQuery}
          onSubmit={handleSubmit}
          placeholder="Search commands..."
          showCursor={true}
        />
      </Box>

      {/* Command list */}
      <Box flexDirection="column" minHeight={5}>
        {filteredCommands.length === 0 ? (
          <Text dimColor>No commands found</Text>
        ) : (
          filteredCommands.slice(0, 10).map((cmd, index) => {
            const isSelected = index === selectedIndex;
            return (
              <Box key={cmd.id}>
                <Text color={isSelected ? RED : undefined}>
                  {isSelected ? "▶ " : "  "}
                </Text>
                <Text bold={isSelected} color={isSelected ? RED : undefined}>
                  {cmd.name}
                </Text>
                <Text dimColor> - {cmd.description}</Text>
                {cmd.shortcut && (
                  <Text color="gray"> ({cmd.shortcut})</Text>
                )}
              </Box>
            );
          })
        )}
      </Box>

      {/* Footer */}
      <Box marginTop={1} borderStyle="single" borderColor="gray" paddingX={1}>
        <Text dimColor>↑↓: Navigate • Enter: Execute • Esc: Close</Text>
      </Box>
    </Box>
  );
};

