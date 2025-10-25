import React from "react";
import { Box, Text } from "ink";
import TextInput from "ink-text-input";
import { CommandSuggestions, CommandSuggestion } from "./CommandSuggestions";

const RED = "#fc4c34";

interface InputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  placeholder?: string;
  commandMode?: boolean;
  suggestions?: CommandSuggestion[];
  selectedSuggestionIndex?: number;
  showSuggestions?: boolean;
  onSuggestionSelect?: (suggestion: CommandSuggestion) => void;
}

export const Input: React.FC<InputProps> = ({
  value,
  onChange,
  onSubmit,
  placeholder = "Type a message...",
  commandMode = false,
  suggestions = [],
  selectedSuggestionIndex = 0,
  showSuggestions = false,
  onSuggestionSelect,
}) => {
  return (
    <Box flexDirection="column" width="100%">
      <Box
        borderStyle="round"
        borderColor={commandMode ? RED : "gray"}
        paddingX={1}
        width="100%"
      >
        <Box width="100%" flexDirection="row">
          <Box flexGrow={1}>
            <TextInput
              value={value}
              onChange={onChange}
              onSubmit={onSubmit}
              placeholder={placeholder}
              showCursor={true}
            />
          </Box>
        </Box>
      </Box>
      
      {/* Command suggestions */}
      <CommandSuggestions
        suggestions={suggestions}
        selectedIndex={selectedSuggestionIndex}
        query={value.startsWith("/") ? value.slice(1) : ""}
        visible={showSuggestions && commandMode}
      />
      
      {commandMode && !showSuggestions && (
        <Box marginTop={0} marginLeft={2}>
          <Text dimColor italic>
            💡 Press Enter to execute command
          </Text>
        </Box>
      )}
    </Box>
  );
};

