import React, { createContext, useContext, ReactNode } from "react";
import { Chat, User, Message } from "../types";
import { useAuth } from "../hooks/useAuth";
import { useChatManager } from "../hooks/useChatManager";

interface ChatContextType {
  selectedChat: Chat | null;
  setSelectedChat: (chat: Chat | null) => void;
  chats: Chat[];
  setChats: React.Dispatch<React.SetStateAction<Chat[]>>;
  fetchAgain: boolean;
  setFetchAgain: React.Dispatch<React.SetStateAction<boolean>>;
  socket: any; // Using 'any' to match the hook's socket type
  fetchChats: () => Promise<void>;
  updateMessageStatus: (chatId: string, status: 'delivered' | 'read') => void;
  isMomentsMessengerOpen: boolean;
  openMomentsMessenger: () => void;
  closeMomentsMessenger: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

const ChatProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const chatManager = useChatManager(user);
 
  return (
    <ChatContext.Provider value={chatManager}>{children}</ChatContext.Provider>
  );
};

export const useChatState = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error("useChatState must be used within a ChatProvider");
  }
  return context;
};

export default ChatProvider;
