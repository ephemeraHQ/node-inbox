import "dotenv/config";
import React, { useState, useEffect } from "react";
import { render, Box, Text, useApp, useInput } from "ink";
import type { XmtpEnv } from "@xmtp/agent-sdk";
import { privateKeyToAddress } from "viem/accounts";
import { Layout } from "./components/Layout.js";
import type { Command } from "./components/CommandPalette.js";
import { CommandSuggestion } from "./components/CommandSuggestions.js";
import { useXMTP } from "./hooks/useXMTP.js";
import { useKeyboard } from "./hooks/useKeyboard.js";
import { useStore } from "./store/state.js";

const RED = "#fc4c34";

// ============================================================================
// Help Display
// ============================================================================
function showHelp(): void {
  console.log(`
XMTP CLI Chat Interface v2.0
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Chat with your XMTP conversations directly from the terminal.

USAGE:
  yarn dev [options]

OPTIONS:
  --agent <address...>   Connect to agent(s) by Ethereum address or inbox ID
                        Single address: creates/opens a DM
                        Multiple addresses: creates a group chat
  -h, --help            Show this help message

KEYBINDINGS:
  Cmd+B (macOS) / Ctrl+B  Toggle sidebar
  Cmd+K (macOS) / Ctrl+K  Open command palette
  Ctrl+N/P              Next/previous conversation
  ↑↓                    Navigate conversations
  Enter                 Open selected conversation / Send message
  Esc                   Go back to main screen / Cancel input
  Ctrl+C                Quit

COMMANDS:
  /back              Return to main conversation list
  /list              Toggle sidebar visibility
  /chat <n>          Switch to conversation number
  /new <address>     Create new conversation with address
  /refresh           Refresh inbox and update conversations
  /exit, /quit       Exit application

EXAMPLES:
  yarn dev
  yarn dev --agent 0x7c40611372d354799d138542e77243c284e460b2
  yarn dev --agent 0x... 0x... (creates group)

ENVIRONMENT VARIABLES:
  XMTP_ENV                       Default environment (dev/production)
  XMTP_CLIENT_WALLET_KEY         Wallet private key
  XMTP_CLIENT_DB_ENCRYPTION_KEY  Database encryption key
`);
}

// ============================================================================
// Main App Component
// ============================================================================
interface AppProps {
  env: XmtpEnv;
  agentIdentifiers?: string[];
}

const App: React.FC<AppProps> = ({ env, agentIdentifiers }) => {
  const { exit } = useApp();
  
  // Global state
  const {
    showSidebar,
    showCommandPalette,
    toggleCommandPalette,
    setCommandMode,
    selectedConversationIndex,
    conversations: storeConversations,
    setConversations,
    statusMessage,
    setStatusMessage,
  } = useStore();

  // Local state
  const [inputValue, setInputValue] = useState("");
  const [error, setError] = useState("");
  const [errorTimeout, setErrorTimeout] = useState<NodeJS.Timeout | null>(null);
  const [isInputActive, setIsInputActive] = useState(false);
  
  // Command suggestions state
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(0);
  
  
  // Handle suggestion navigation
  const handleSuggestionNavigation = (direction: 'up' | 'down') => {
    if (!showSuggestions || suggestions.length === 0) return;
    
    if (direction === 'up') {
      setSelectedSuggestionIndex(prev => 
        prev > 0 ? prev - 1 : suggestions.length - 1
      );
    } else {
      setSelectedSuggestionIndex(prev => 
        prev < suggestions.length - 1 ? prev + 1 : 0
      );
    }
  };
  
  // Handle suggestion selection
  const handleSuggestionSelect = (suggestion: CommandSuggestion) => {
    // Find the corresponding command
    const command = commands.find(cmd => cmd.id === suggestion.id);
    if (command) {
      setInputValue(`/${command.name.toLowerCase().replace(/\s+/g, '-')}`);
      setShowSuggestions(false);
      setSelectedSuggestionIndex(0);
    }
  };
  
  // Handle input change with suggestions
  const handleInputChange = (value: string) => {
    setInputValue(value);
    
    // Show suggestions when user types "/"
    if (value.startsWith("/")) {
      setShowSuggestions(true);
      setSelectedSuggestionIndex(0);
    } else {
      setShowSuggestions(false);
      setSelectedSuggestionIndex(0);
    }
  };
  
  // Custom keyboard handler for suggestions
  useInput((input, key) => {
    if (!isInputActive || !showSuggestions) return;
    
    // Handle arrow keys for suggestion navigation
    if (key.upArrow) {
      handleSuggestionNavigation('up');
      return;
    }
    
    if (key.downArrow) {
      handleSuggestionNavigation('down');
      return;
    }
    
    // Handle tab for suggestion completion
    if (key.tab && suggestions.length > 0) {
      const selectedSuggestion = suggestions[selectedSuggestionIndex];
      if (selectedSuggestion) {
        handleSuggestionSelect(selectedSuggestion);
      }
      return;
    }
    
    // Handle enter to execute selected suggestion
    if (key.return && suggestions.length > 0) {
      const selectedSuggestion = suggestions[selectedSuggestionIndex];
      if (selectedSuggestion) {
        // Find the corresponding command and execute it
        const command = commands.find(cmd => cmd.id === selectedSuggestion.id);
        if (command) {
          setInputValue(`/${command.name.toLowerCase().replace(/\s+/g, '-')}`);
          setShowSuggestions(false);
          setSelectedSuggestionIndex(0);
          // Execute the command immediately
          command.action();
        }
      }
      return;
    }
  }, { isActive: isInputActive && showSuggestions });

  // XMTP hook
  const {
    agent,
    address,
    conversations,
    currentConversation,
    messages,
    isLoading,
    error: xmtpError,
    setCurrentConversationById,
    sendMessage,
    findOrCreateConversation,
    refreshConversations,
  } = useXMTP({
    env,
    agentIdentifiers,
    onError: (err) => setErrorWithTimeout(err),
    onStatusChange: (status) => {
      if (status) {
        // Show loading status
      }
    },
  });

  // Update store when conversations change
  useEffect(() => {
    setConversations(conversations);
  }, [conversations, setConversations]);

  // Auto-clear errors
  const setErrorWithTimeout = (message: string, timeoutMs = 5000) => {
    setError(message);
    if (errorTimeout) clearTimeout(errorTimeout);
    const timeout = setTimeout(() => {
      setError("");
      setErrorTimeout(null);
    }, timeoutMs);
    setErrorTimeout(timeout);
  };

  // Commands
  const commands: Command[] = [
    {
      id: "toggle-sidebar",
      name: "Toggle Sidebar",
      description: "Show/hide the conversation list",
      shortcut: "Cmd+B (macOS) / Ctrl+B",
      action: () => useStore.getState().toggleSidebar(),
    },
    {
      id: "next-conversation",
      name: "Next Conversation",
      description: "Switch to the next conversation",
      shortcut: "Ctrl+N",
      action: () => useStore.getState().nextConversation(),
    },
    {
      id: "prev-conversation",
      name: "Previous Conversation",
      description: "Switch to the previous conversation",
      shortcut: "Ctrl+P",
      action: () => useStore.getState().prevConversation(),
    },
    {
      id: "list-conversations",
      name: "List Conversations",
      description: "Show all conversations",
      action: () => useStore.getState().toggleSidebar(),
    },
    {
      id: "new-chat",
      name: "New Chat",
      description: "Start a new conversation",
      action: () => {
        useStore.getState().setCurrentConversation(null);
        useStore.getState().selectConversation(-1);
        setIsInputActive(true);
      },
    },
    {
      id: "quit",
      name: "Quit",
      description: "Exit the application",
      shortcut: "Ctrl+C",
      action: () => exit(),
    },
  ];

  // Command suggestions logic
  const getCommandSuggestions = (query: string): CommandSuggestion[] => {
    if (!query.startsWith("/")) return [];
    
    const commandQuery = query.slice(1).toLowerCase();
    return commands.filter(cmd => 
      cmd.name.toLowerCase().includes(commandQuery) ||
      cmd.description.toLowerCase().includes(commandQuery)
    ).slice(0, 6).map(cmd => ({
      id: cmd.id,
      name: cmd.name,
      description: cmd.description,
      shortcut: cmd.shortcut,
    }));
  };
  
  const suggestions = getCommandSuggestions(inputValue);

  // Keyboard navigation
  useKeyboard({
    onSelectConversation: async () => {
      // Handle "New Chat" selection or when no conversations exist
      if (selectedConversationIndex === -1 || storeConversations.length === 0) {
        // "New Chat" selected or no conversations - activate input for typing address
        setIsInputActive(true);
        return;
      }
      
      // Open/switch to the selected conversation
      if (storeConversations[selectedConversationIndex]) {
        await setCurrentConversationById(
          storeConversations[selectedConversationIndex].id,
        );
        setIsInputActive(true); // Activate input for chatting
      }
    },
    onToggleCommandPalette: () => {
      toggleCommandPalette();
    },
    onEscape: () => {
      if (showCommandPalette) {
        toggleCommandPalette();
        return;
      }
      if (showSuggestions) {
        setShowSuggestions(false);
        setSelectedSuggestionIndex(0);
        return;
      }
      if (isInputActive) {
        setIsInputActive(false);
        setInputValue("");
        return;
      }
      setCommandMode(false);
    },
    disabled: isLoading || isInputActive, // Disable when input is active
  });

  // Handle input submit
  const handleInputSubmit = async (value: string) => {
    if (!value.trim()) return;

    const message = value.trim();
    setInputValue("");

    // Command mode
    if (message.startsWith("/")) {
      const cmd = message.slice(1).toLowerCase().trim();

      if (cmd === "exit" || cmd === "quit") {
        exit();
        return;
      }

      if (cmd === "back") {
        // Go back to main conversation selector
        const store = useStore.getState();
        store.setCurrentConversation(null);
        setError("");
        // Also reset selection to "New Chat" and deactivate input
        store.selectConversation(-1);
        setIsInputActive(false);
        // Show status message
        setStatusMessage("Returned to main menu");
        // Clear status message after 3 seconds
        setTimeout(() => setStatusMessage(""), 3000);
        return;
      }

      if (cmd === "list") {
        const store = useStore.getState();
        store.toggleSidebar();
        setStatusMessage(store.showSidebar ? "Sidebar shown" : "Sidebar hidden");
        setTimeout(() => setStatusMessage(""), 3000);
        return;
      }

      if (cmd.startsWith("chat ")) {
        const parts = cmd.split(" ");
        const index = parseInt(parts[1]) - 1;
        if (
          !isNaN(index) &&
          index >= 0 &&
          index < storeConversations.length
        ) {
          await setCurrentConversationById(storeConversations[index].id);
          setStatusMessage(`Switched to conversation ${index + 1}`);
          setTimeout(() => setStatusMessage(""), 3000);
          return;
        }
        setErrorWithTimeout("Invalid conversation number");
        return;
      }

      if (cmd.startsWith("new ")) {
        const parts = cmd.split(" ");
        const address = parts[1];
        if (!address) {
          setErrorWithTimeout("Please provide an address: /new <address>");
          return;
        }
        try {
          setError("");
          await findOrCreateConversation([address]);
          setStatusMessage(`Created conversation with ${address.slice(0, 6)}...${address.slice(-4)}`);
          setTimeout(() => setStatusMessage(""), 3000);
          return;
        } catch (err: unknown) {
          setErrorWithTimeout(`Failed to create conversation: ${(err as Error).message}`);
          return;
        }
      }

      if (cmd === "refresh") {
        try {
          setError("");
          if (agent) {
            setStatusMessage("Refreshing conversations...");
            await refreshConversations();
            setStatusMessage(`Found ${conversations.length} conversations`);
            setTimeout(() => setStatusMessage(""), 3000);
          } else {
            setErrorWithTimeout("Not connected to XMTP");
          }
          return;
        } catch (err: unknown) {
          setErrorWithTimeout(`Failed to refresh: ${(err as Error).message}`);
          return;
        }
      }

      setErrorWithTimeout("Unknown command. Try /back, /list, /chat <n>, /new <address>, /refresh, or /exit");
      return;
    }

    // If not in a conversation, try to connect to address
    if (!currentConversation) {
      try {
        setError("");
        await findOrCreateConversation([message]);
      } catch (err: unknown) {
        setErrorWithTimeout(`Failed to connect: ${(err as Error).message}`);
      }
      return;
    }

    // Send message
    try {
      await sendMessage(message);
    } catch (err: unknown) {
      setErrorWithTimeout(`Failed to send: ${(err as Error).message}`);
    }
  };

  // Show loading state
  if (isLoading || !agent) {
    return (
      <Box flexDirection="column" padding={2}>
        <Box marginBottom={1}>
          <Text color={RED} bold>
            🔄 Initializing XMTP Client...
          </Text>
        </Box>
        {agent && (
          <Box flexDirection="column" marginLeft={2}>
            <Text dimColor>✓ Agent initialized</Text>
            <Text dimColor>
              Address: {address.slice(0, 10)}...{address.slice(-8)}
            </Text>
          </Box>
        )}
      </Box>
    );
  }

  return (
    <Layout
      conversations={storeConversations}
      selectedConversationIndex={selectedConversationIndex}
      showSidebar={showSidebar}
      currentConversation={currentConversation}
      messages={messages}
      inputValue={inputValue}
      onInputChange={handleInputChange}
      onInputSubmit={handleInputSubmit}
      commandMode={inputValue.startsWith("/")}
      isInputActive={isInputActive}
      connectionStatus={agent ? "connected" : "disconnected"}
      address={address}
      error={error || xmtpError}
      statusMessage={statusMessage}
      showCommandPalette={showCommandPalette}
      commands={commands}
      onCommandExecute={(cmd) => cmd.action()}
      onCommandPaletteClose={() => toggleCommandPalette()}
      suggestions={suggestions}
      selectedSuggestionIndex={selectedSuggestionIndex}
      showSuggestions={showSuggestions}
      onSuggestionSelect={handleSuggestionSelect}
    />
  );
};

// ============================================================================
// CLI Entry Point
// ============================================================================
function parseArgs(): { env: XmtpEnv; help: boolean; agents?: string[] } {
  const args = process.argv.slice(2);
  const env = (process.env.XMTP_ENV as XmtpEnv) || "production";
  let help = false;
  const agents: string[] = [];

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    const nextArg = args[i + 1];

    if (arg === "--help" || arg === "-h") {
      help = true;
    } else if (arg === "--agent" && nextArg) {
      i++;
      while (i < args.length && !args[i].startsWith("--")) {
        agents.push(args[i]);
        i++;
      }
      i--;
    }
  }

  // Auto-detect agent address if not provided
  if (agents.length === 0) {
    const walletKey = process.env.XMTP_WALLET_KEY || "";
    if (walletKey) {
      const publicKey = privateKeyToAddress(walletKey as `0x${string}`);
      agents.push(publicKey);
    }
  }

  return { env, help, agents: agents.length > 0 ? agents : undefined };
}

async function main(): Promise<void> {
  const { env, help, agents } = parseArgs();

  if (help) {
    showHelp();
    process.exit(0);
  }

  const agentIdentifiers = agents ? [...agents] : [];

  render(<App env={env} agentIdentifiers={agentIdentifiers} />);
}

void main();

