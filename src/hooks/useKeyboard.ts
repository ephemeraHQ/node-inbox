import { useInput } from "ink";
import { useStore } from "../store/state.js";

interface UseKeyboardOptions {
  onSelectConversation?: () => void;
  onSwitchConversation?: (direction: "next" | "prev") => void;
  onToggleSidebar?: () => void;
  onToggleCommandPalette?: () => void;
  onEscape?: () => void;
  disabled?: boolean;
}

export const useKeyboard = (options: UseKeyboardOptions = {}) => {
  const {
    onSelectConversation,
    onSwitchConversation,
    onToggleSidebar,
    onToggleCommandPalette,
    onEscape,
    disabled = false,
  } = options;

  const {
    nextConversation,
    prevConversation,
    toggleSidebar,
    toggleCommandPalette,
    showCommandPalette,
    currentConversation,
  } = useStore();

  useInput(
    (input, key) => {
      if (disabled) return;

      // Command palette is open - different keybindings
      if (showCommandPalette) {
        if (key.escape) {
          onEscape?.();
        }
        return;
      }

      // In main menu (no conversation) - navigation mode
      const inMainMenu = !currentConversation;

      // Ctrl+B or Cmd+B - Toggle sidebar (macOS uses Cmd)
      if (input === "b" && (key.ctrl || key.meta)) {
        onToggleSidebar?.();
        toggleSidebar();
        return;
      }

      // Ctrl+K or Cmd+K - Toggle command palette (macOS uses Cmd)
      if (input === "k" && (key.ctrl || key.meta)) {
        onToggleCommandPalette?.();
        toggleCommandPalette();
        return;
      }

      // Ctrl+N - Next conversation
      if (input === "n" && key.ctrl) {
        onSwitchConversation?.("next");
        nextConversation();
        return;
      }

      // Ctrl+P - Previous conversation
      if (input === "p" && key.ctrl) {
        onSwitchConversation?.("prev");
        prevConversation();
        return;
      }

      // Up arrow - Navigate in main menu or switch conversations
      if (key.upArrow) {
        if (inMainMenu) {
          prevConversation();
        } else {
          onSwitchConversation?.("prev");
        }
        return;
      }

      // Down arrow - Navigate in main menu or switch conversations
      if (key.downArrow) {
        if (inMainMenu) {
          nextConversation();
        } else {
          onSwitchConversation?.("next");
        }
        return;
      }

      // Enter - Select conversation (works in main menu and sidebar)
      if (key.return) {
        onSelectConversation?.();
        return;
      }

      // Escape - Go back to main menu or cancel input
      if (key.escape) {
        onEscape?.();
        if (currentConversation) {
          useStore.getState().setCurrentConversation(null);
          useStore.getState().selectConversation(-1);
        }
        return;
      }

      // Any other key in main menu - activate input for searching/typing
      if (inMainMenu && !key.ctrl && !key.meta && input && input.length === 1) {
        // Let the input component handle this
        return;
      }
    },
    { isActive: !disabled },
  );
};

