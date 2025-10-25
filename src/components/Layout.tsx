import React from "react";
import { Box, Text } from "ink";
import { Sidebar } from "./Sidebar.js";
import { ChatView } from "./ChatView.js";
import { StatusBar } from "./StatusBar.js";
import { Input } from "./Input.js";
import { CommandPalette, type Command } from "./CommandPalette.js";
import { CommandSuggestion } from "./CommandSuggestions.js";
import type { ConversationInfo, FormattedMessage } from "../types/index.js";

interface LayoutProps {
  // Sidebar props
  conversations: ConversationInfo[];
  selectedConversationIndex: number;
  showSidebar: boolean;

  // Chat props
  currentConversation: ConversationInfo | null;
  messages: FormattedMessage[];

  // Input props
  inputValue: string;
  onInputChange: (value: string) => void;
  onInputSubmit: (value: string) => void;
  commandMode: boolean;
  isInputActive?: boolean;

  // Status bar props
  connectionStatus: "connected" | "disconnected" | "connecting";
  address: string;
  error?: string;
  statusMessage?: string;

  // Command palette props
  showCommandPalette: boolean;
  commands: Command[];
  onCommandExecute: (command: Command) => void;
  onCommandPaletteClose: () => void;
  
  // Command suggestions props
  suggestions?: CommandSuggestion[];
  selectedSuggestionIndex?: number;
  showSuggestions?: boolean;
  onSuggestionSelect?: (suggestion: CommandSuggestion) => void;
}

export const Layout: React.FC<LayoutProps> = ({
  conversations,
  selectedConversationIndex,
  showSidebar,
  currentConversation,
  messages,
  inputValue,
  onInputChange,
  onInputSubmit,
  commandMode,
  isInputActive = false,
  connectionStatus,
  address,
  error,
  statusMessage,
  showCommandPalette,
  commands,
  onCommandExecute,
  onCommandPaletteClose,
  suggestions = [],
  selectedSuggestionIndex = 0,
  showSuggestions = false,
  onSuggestionSelect,
}) => {
  return (
    <Box flexDirection="column" padding={1}>
      {/* Main content area */}
      <Box flexDirection="row" flexGrow={1}>
        {/* Sidebar */}
        {showSidebar && (
          <Sidebar
            conversations={conversations}
            selectedIndex={selectedConversationIndex}
            currentConversationId={currentConversation?.id || null}
            width={40}
          />
        )}

        {/* Chat view + Input (right side) - wrapped in border */}
        <Box
          flexDirection="column"
          flexGrow={1}
          marginLeft={showSidebar ? 1 : 0}
          borderStyle="round"
          borderColor="gray"
          paddingX={1}
          paddingY={0}
        >
          {/* Chat view */}
          <ChatView
            conversation={currentConversation}
            messages={messages}
            height={15}
            allConversations={conversations}
            selectedConversationIndex={selectedConversationIndex}
            onSelectConversation={(_index) => {
              // This will be handled by the main app
            }}
          />

          {/* Input inside chat window border */}
          <Box marginTop={1}>
            {isInputActive || currentConversation ? (
              <Input
                value={inputValue}
                onChange={onInputChange}
                onSubmit={onInputSubmit}
                placeholder={
                  currentConversation
                    ? "Type a message..."
                    : "Enter Ethereum address or inbox ID..."
                }
                commandMode={commandMode}
                suggestions={suggestions}
                selectedSuggestionIndex={selectedSuggestionIndex}
                showSuggestions={showSuggestions}
                onSuggestionSelect={onSuggestionSelect}
              />
            ) : (
              <Box
                borderStyle="round"
                borderColor="gray"
                paddingX={1}
                width="100%"
              >
                <Text dimColor>
                  {conversations.length === 0
                    ? "No conversations available. Press Enter to start a new chat..."
                    : selectedConversationIndex === -1
                    ? "Press Enter to start typing address..."
                    : "↑↓ to navigate • Enter to open chat • Type to search"}
                </Text>
              </Box>
            )}
          </Box>
        </Box>
      </Box>

      {/* Command palette overlay */}
      {showCommandPalette && (
        <Box marginY={1}>
          <CommandPalette
            commands={commands}
            onClose={onCommandPaletteClose}
            onExecute={onCommandExecute}
          />
        </Box>
      )}

      {/* Status bar */}
      <Box marginTop={1}>
        <StatusBar
          connectionStatus={connectionStatus}
          address={address}
          conversationCount={conversations.length}
          error={error}
          statusMessage={statusMessage}
        />
      </Box>
    </Box>
  );
};

