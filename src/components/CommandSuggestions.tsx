import React from "react";
import { Box, Text } from "ink";

const RED = "#fc4c34";

export interface CommandSuggestion {
  id: string;
  name: string;
  description: string;
  shortcut?: string;
}

interface CommandSuggestionsProps {
  suggestions: CommandSuggestion[];
  selectedIndex: number;
  query: string;
  visible: boolean;
}

export const CommandSuggestions: React.FC<CommandSuggestionsProps> = ({
  suggestions,
  selectedIndex,
  query,
  visible,
}) => {
  if (!visible || suggestions.length === 0) {
    return null;
  }

  return (
    <Box
      flexDirection="column"
      borderStyle="round"
      borderColor="gray"
      paddingX={1}
      paddingY={0}
      marginTop={1}
      maxHeight={8}
    >
      <Box marginBottom={1}>
        <Text dimColor italic>
          💡 Command suggestions for "{query}"
        </Text>
      </Box>
      
      <Box flexDirection="column">
        {suggestions.slice(0, 6).map((suggestion, index) => {
          const isSelected = index === selectedIndex;
          return (
            <Box key={suggestion.id} flexDirection="row">
              <Text color={isSelected ? RED : undefined}>
                {isSelected ? "▶ " : "  "}
              </Text>
              <Text bold={isSelected} color={isSelected ? RED : undefined}>
                /{suggestion.name}
              </Text>
              <Text dimColor> - {suggestion.description}</Text>
              {suggestion.shortcut && (
                <Text color="gray"> ({suggestion.shortcut})</Text>
              )}
            </Box>
          );
        })}
      </Box>
      
      <Box marginTop={1} borderStyle="single" borderColor="gray" paddingX={1}>
        <Text dimColor>↑↓: Navigate • Tab: Complete • Enter: Execute • Esc: Close</Text>
      </Box>
    </Box>
  );
};
