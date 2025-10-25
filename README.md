# XMTP CLI Chat v2.0 🚀

The coolest terminal-based chat interface for XMTP protocol! Built with React + Ink for a beautiful TUI experience.

![XMTP CLI](screenshot.png)

## ✨ Features

### 🎨 Beautiful UI
- **Split-pane layout** with conversation sidebar
- **Real-time message streaming** with instant updates
- **Color-coded messages** for easy reading
- **Status bar** with connection info and shortcuts

### ⌨️ Power User Experience
- **Vim-inspired keybindings** for navigation
- **Command palette** (Ctrl+K) for quick actions
- **Keyboard-first** navigation (no mouse needed!)
- **Smart conversation switching** (Ctrl+N/P)

### 💬 Full XMTP Support
- **Direct messages** (1-on-1 chats)
- **Group chats** with multiple participants
- **Real-time sync** across all your installations
- **Ethereum address** and InboxId support

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Yarn package manager

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd xmtp-node-inbox

# Install dependencies
yarn install

# Set up environment variables
cp .env.example .env
# Edit .env with your keys (or let the CLI generate them)

# Start the CLI
yarn dev
```

### Environment Variables

```bash
# Optional - CLI will auto-generate if not provided
XMTP_CLIENT_WALLET_KEY=your_private_key
XMTP_CLIENT_DB_ENCRYPTION_KEY=your_32_byte_hex_key

# Optional - defaults to 'production'
XMTP_ENV=production  # or 'dev'

# Optional - auto-connect to this wallet on dev
XMTP_WALLET_KEY=target_wallet_private_key
```

## 📖 Usage

### Start a Conversation

```bash
# Launch CLI and select a conversation
yarn dev

# Connect directly to an address
yarn dev --agent 0x7c40611372d354799d138542e77243c284e460b2

# Create a group chat
yarn dev --agent 0x... 0x... 0x...
```

### Keybindings

| Key | Action |
|-----|--------|
| `Ctrl+B` | Toggle sidebar |
| `Ctrl+K` | Open command palette |
| `Ctrl+N` | Next conversation |
| `Ctrl+P` | Previous conversation |
| `↑` / `↓` | Navigate conversation list |
| `Enter` | Select conversation / Send message |
| `Esc` | Cancel / Close palette |
| `Ctrl+C` | Quit application |

### Commands

Type these in the message input:

- `/list` - Show conversation list
- `/chat <number>` - Switch to conversation by number
- `/exit` or `/quit` - Exit the application
- Any address - Start a new conversation

## 🏗️ Architecture

```
src/
├── components/          # React components
│   ├── Layout.tsx      # Main layout with split panes
│   ├── Sidebar.tsx     # Conversation list
│   ├── ChatView.tsx    # Message display
│   ├── StatusBar.tsx   # Bottom status bar
│   ├── Input.tsx       # Message input
│   └── CommandPalette.tsx  # Command picker
├── hooks/
│   ├── useXMTP.ts      # XMTP client logic
│   └── useKeyboard.ts  # Keyboard navigation
├── store/
│   └── state.ts        # Zustand global state
├── types/
│   └── index.ts        # TypeScript types
├── utils/
│   ├── formatters.ts   # Message/date formatting
│   └── helpers.ts      # Utility functions
└── cli.tsx             # Main entry point
```

## 🎯 Design Philosophy

### Clean Architecture
- **Separation of concerns** - UI, logic, and state are cleanly separated
- **Reusable components** - Each component has a single responsibility
- **Type-safe** - Full TypeScript coverage for reliability

### User Experience
- **Keyboard-first** - Navigate without touching the mouse
- **Responsive** - Adapts to terminal size
- **Informative** - Clear status, errors, and loading states
- **Discoverable** - Command palette and hints

### Performance
- **Efficient rendering** - Only re-render what changed
- **Stream processing** - Handle real-time messages smoothly
- **Lazy loading** - Load messages on demand

## 🛠️ Development

```bash
# Run in development mode with hot reload
yarn dev

# Lint code
yarn lint

# Format code
yarn format
```

## 📦 Tech Stack

- **[Ink](https://github.com/vadimdemedes/ink)** - React for CLI
- **[Zustand](https://github.com/pmndrs/zustand)** - State management
- **[XMTP Agent SDK](https://github.com/xmtp/agent-sdk)** - XMTP protocol
- **[TypeScript](https://www.typescriptlang.org/)** - Type safety
- **[Viem](https://viem.sh/)** - Ethereum utilities

## 🎨 Customization

The UI uses a consistent color theme defined in each component:
- **Primary**: `#fc4c34` (XMTP Red)
- Modify colors in component files to customize

## 🐛 Troubleshooting

### Database Issues
If you see database errors, delete the local DB files:
```bash
rm *.db3*
```

### Connection Problems
Check your network and XMTP environment:
- `production` - Main XMTP network
- `dev` - Development/test network

### Key Generation
If no keys are provided, the CLI will auto-generate them. For persistent identity, save the generated keys to `.env`.

## 🤝 Contributing

We love contributions! Here's how:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing`)
5. Open a Pull Request

## 📄 License

MIT License - see [LICENSE.md](LICENSE.md)

## 🙏 Acknowledgments

- XMTP team for the amazing protocol
- Ink team for the React CLI framework
- The open source community

## 📞 Support

- [XMTP Documentation](https://xmtp.org/docs)
- [GitHub Issues](./issues)
- [XMTP Discord](https://discord.gg/xmtp)

---

**Built with ❤️ for the XMTP community**
