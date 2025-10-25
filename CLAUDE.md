# XMTP CLI Chat v2.0 - Architecture Documentation

## 🏗️ System Architecture

This document provides a technical overview of the XMTP CLI Chat application architecture for AI assistants and developers.

## Overview

The application is built using a modern React-based CLI framework (Ink) with clean separation of concerns following component-based architecture patterns. The codebase is fully typed with TypeScript and uses Zustand for state management.

## Directory Structure

```
src/
├── cli.tsx                 # Main entry point
├── components/             # React UI components
│   ├── Layout.tsx         # Main layout orchestrator
│   ├── Sidebar.tsx        # Conversation list sidebar
│   ├── ChatView.tsx       # Message display area
│   ├── StatusBar.tsx      # Bottom status bar
│   ├── Input.tsx          # Message input field
│   └── CommandPalette.tsx # Quick action picker
├── hooks/                  # Custom React hooks
│   ├── useXMTP.ts         # XMTP protocol integration
│   └── useKeyboard.ts     # Keyboard event handling
├── store/                  # State management
│   └── state.ts           # Zustand store
├── types/                  # TypeScript definitions
│   └── index.ts           # Shared types
└── utils/                  # Utility functions
    ├── formatters.ts      # Data formatting
    └── helpers.ts         # Helper functions
```

## Component Architecture

### Layout Component (`components/Layout.tsx`)

The root layout component that orchestrates the entire UI:

```typescript
<Layout>
  {showSidebar && <Sidebar />}
  <ChatView />
  {showCommandPalette && <CommandPalette />}
  <Input />
  <StatusBar />
</Layout>
```

**Props:**
- Conversation state (list, current, messages)
- UI state (sidebar, command palette visibility)
- Input handlers
- Status information

**Responsibilities:**
- Layout composition
- Responsive pane sizing
- Conditional rendering of UI elements

### Sidebar Component (`components/Sidebar.tsx`)

Displays the conversation list with navigation indicators:

**Features:**
- Conversation type badges ([D] for DM, [G] for Group)
- Selection indicator (▶)
- Active conversation indicator (●)
- Unread count badges
- Navigation hints

**Visual States:**
- Selected (highlighted)
- Current conversation (marked)
- Unread messages (bold + count)

### ChatView Component (`components/ChatView.tsx`)

Renders messages for the active conversation:

**Features:**
- Message list with timestamps
- Sender identification
- Multi-line message support
- Empty state placeholder
- Message scrolling

**Message Format:**
```
[HH:MM] Sender: Message content
```

### Input Component (`components/Input.tsx`)

Handles user text input:

**Features:**
- Command mode indicator (/)
- Placeholder text
- Real-time input
- Submit handling

### CommandPalette Component (`components/CommandPalette.tsx`)

Quick action selector:

**Features:**
- Fuzzy search
- Keyboard navigation
- Shortcut display
- Command execution

### StatusBar Component (`components/StatusBar.tsx`)

Displays connection and app status:

**Features:**
- Connection status indicator
- Wallet address (shortened)
- Conversation count
- Keybinding hints
- Error display

## Hook Architecture

### useXMTP Hook (`hooks/useXMTP.ts`)

Encapsulates all XMTP protocol logic:

**Responsibilities:**
1. Agent initialization
2. Conversation management
3. Message handling
4. Real-time streaming
5. Error handling

**Key Methods:**
- `setCurrentConversationById(id)` - Switch conversations
- `sendMessage(content)` - Send message
- `findOrCreateConversation(identifiers)` - Create/find conversation

**State Exposed:**
- `agent` - XMTP agent instance
- `conversations` - List of conversations
- `currentConversation` - Active conversation
- `messages` - Current conversation messages
- `isLoading` - Loading state
- `error` - Error messages

**Implementation Details:**
- Uses `useEffect` for initialization
- Manages WebSocket stream with refs
- Handles Ethereum address resolution
- Converts XMTP types to app types

### useKeyboard Hook (`hooks/useKeyboard.ts`)

Handles keyboard navigation and shortcuts:

**Keybindings:**
- `Ctrl+B` - Toggle sidebar
- `Ctrl+K` - Toggle command palette
- `Ctrl+N/P` - Next/previous conversation
- `↑/↓` - Navigate conversation list
- `Enter` - Select/submit
- `Esc` - Cancel/back

**Features:**
- Context-aware (different modes)
- Callback system
- Integration with Zustand store

## State Management

### Zustand Store (`store/state.ts`)

Global application state:

**State Categories:**

1. **Agent State**
   - `agent` - XMTP agent instance
   - `address` - Wallet address
   - `inboxId` - XMTP inbox ID
   - `url` - Network URL
   - `installations` - Installation count
   - `env` - Environment (dev/production)

2. **Conversation State**
   - `conversations` - Conversation list
   - `currentConversation` - Active conversation
   - `messages` - Message list

3. **UI State**
   - `showSidebar` - Sidebar visibility
   - `showCommandPalette` - Command palette visibility
   - `selectedConversationIndex` - Navigation index
   - `inputValue` - Input field value
   - `commandMode` - Command mode flag

4. **Status State**
   - `isLoading` - Loading flag
   - `loadingStatus` - Status message
   - `error` - Error message
   - `connectionStatus` - Connection state

**Actions:**
- State setters
- UI toggles
- Navigation methods (next/prev conversation)
- Selection methods

## Type System

### Core Types (`types/index.ts`)

**FormattedMessage:**
```typescript
{
  id: string;
  timestamp: string;
  sender: string;
  content: string;
  isFromSelf: boolean;
  sentAt: Date;
}
```

**ConversationInfo:**
```typescript
{
  id: string;
  conversation: Conversation;
  name: string;
  type: "dm" | "group";
  peerAddress?: string;
  peerInboxId?: string;
  unreadCount: number;
  lastMessageAt?: Date;
  lastMessage?: string;
}
```

**AppState:**
- See Zustand Store section for complete structure

## Data Flow

### Message Reception Flow

```
XMTP Network
  ↓
WebSocket Stream (useXMTP)
  ↓
formatMessage() (formatters.ts)
  ↓
setMessages() / addMessage() (store)
  ↓
ChatView Component
  ↓
Terminal Display
```

### Message Send Flow

```
User Input
  ↓
handleInputSubmit() (cli.tsx)
  ↓
sendMessage() (useXMTP)
  ↓
conversation.send() (XMTP SDK)
  ↓
XMTP Network
  ↓
(echoed back via stream)
```

### Conversation Switch Flow

```
Keyboard Input (↑/↓/Ctrl+N/P)
  ↓
useKeyboard Hook
  ↓
nextConversation() / prevConversation() (store)
  ↓
selectedConversationIndex updated
  ↓
Sidebar re-renders with new selection
  ↓
User presses Enter
  ↓
setCurrentConversationById() (useXMTP)
  ↓
loadMessages() + startMessageStream()
  ↓
ChatView updates
```

## Utility Functions

### Formatters (`utils/formatters.ts`)

- `formatMessage()` - Convert XMTP message to display format
- `formatAddress()` - Shorten Ethereum address
- `formatTime()` - Relative time display

### Helpers (`utils/helpers.ts`)

- `isGroup()` - Type guard for group conversations
- `isDm()` - Type guard for DM conversations
- `isEthAddress()` - Validate Ethereum address
- `handleError()` - Error message formatting

## Entry Point (`cli.tsx`)

### Main Flow

1. **Parse Arguments**
   - Extract CLI flags
   - Load environment variables
   - Auto-detect agent addresses

2. **Initialize App**
   - Render React app with Ink
   - Initialize XMTP (via useXMTP)
   - Set up keyboard handlers

3. **Loading State**
   - Display initialization progress
   - Show agent information

4. **Main UI**
   - Render Layout with all components
   - Handle input and commands
   - Process keyboard shortcuts

5. **Command Processing**
   - `/list` - Toggle sidebar
   - `/chat <n>` - Switch conversation
   - `/exit` - Quit application
   - Address input - Start conversation

## Performance Considerations

### Optimization Strategies

1. **Message Windowing**
   - Only render visible messages (last N)
   - Prevents UI lag with long conversations

2. **Lazy Loading**
   - Conversations loaded on demand
   - Messages loaded per conversation

3. **Efficient Streaming**
   - Single WebSocket connection
   - Filter messages by conversation ID

4. **React Optimization**
   - Zustand prevents unnecessary re-renders
   - Component memoization where needed

## Error Handling

### Error Display

Errors are shown in the StatusBar with auto-clear:
- 5-second timeout by default
- Visual red indicator
- Clear error messages

### Error Sources

1. **XMTP Errors**
   - Network connection issues
   - Authentication failures
   - Protocol errors

2. **User Input Errors**
   - Invalid commands
   - Invalid addresses
   - Invalid conversation numbers

3. **Application Errors**
   - State management issues
   - Component rendering errors

## Extension Points

### Adding New Commands

1. Add command to `commands` array in `cli.tsx`:
```typescript
{
  id: "my-command",
  name: "My Command",
  description: "Does something cool",
  shortcut: "Ctrl+X",
  action: () => { /* implementation */ }
}
```

2. Add keybinding in `useKeyboard.ts` if needed

### Adding New UI Components

1. Create component in `src/components/`
2. Add to Layout if needed
3. Wire up state/props
4. Add TypeScript types

### Adding New Features

1. Define types in `types/index.ts`
2. Add state to Zustand store if needed
3. Implement logic in hooks
4. Create/update UI components
5. Wire up in main app

## Testing Strategy

### Manual Testing

1. **Basic Flow**
   - Start app
   - List conversations
   - Switch conversations
   - Send messages

2. **Keyboard Navigation**
   - Test all keybindings
   - Verify navigation works
   - Check command palette

3. **Error Cases**
   - Invalid input
   - Network disconnection
   - Invalid addresses

### Future: Automated Testing

Consider adding:
- Unit tests for utilities
- Integration tests for hooks
- E2E tests for user flows

## Deployment

### Build

The app runs via `tsx` (TypeScript execution):
```bash
yarn dev
```

### Distribution

For distribution, consider:
- Bundle with `esbuild` or `webpack`
- Create standalone executable with `pkg`
- Distribute via npm

## Known Limitations

1. **Message History**
   - Limited to last 50 messages per conversation
   - No pagination yet

2. **Search**
   - No message search yet
   - No conversation search

3. **Media**
   - Text-only messages
   - No image/file support yet

4. **Offline**
   - Requires active connection
   - No offline message queue

## Future Enhancements

See TODO in main README for planned features:
- Message reactions
- Thread support
- Enhanced search
- Configuration file
- Themes/customization
- Plugin system

## Debugging Tips

### Enable Debug Logging

Add to XMTP hook:
```typescript
console.log("[XMTP]", ...);
```

### Inspect State

Use Zustand dev tools or add:
```typescript
console.log(useStore.getState());
```

### Check Message Stream

Add logging in `startMessageStream()`:
```typescript
for await (const message of streamRef.current) {
  console.log("[Stream]", message);
  // ...
}
```

## Resources

- [Ink Documentation](https://github.com/vadimdemedes/ink)
- [XMTP Protocol](https://xmtp.org/docs)
- [Zustand Guide](https://github.com/pmndrs/zustand)
- [React Hooks](https://react.dev/reference/react)

---

Last Updated: 2025-10-24
Version: 2.0.0
