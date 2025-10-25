import React from "react";
import { Box, Text } from "ink";
import TextInput from "ink-text-input";

const RED = "#fc4c34";

interface InputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  placeholder?: string;
  commandMode?: boolean;
}

export const Input: React.FC<InputProps> = ({
  value,
  onChange,
  onSubmit,
  placeholder = "Type a message...",
  commandMode = false,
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
          {commandMode && (
            <Text color={RED} bold>
              /{" "}
            </Text>
          )}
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
      {commandMode && (
        <Box marginTop={0} marginLeft={2}>
          <Text dimColor italic>
            💡 Press Enter to execute command
          </Text>
        </Box>
      )}
    </Box>
  );
};

