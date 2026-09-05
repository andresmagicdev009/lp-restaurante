import { AnimatePresence } from 'motion/react';
import { useChatBot } from '@/hooks/useChatBot';
import { ChatBotTrigger } from '@/components/ui/ChatBotTrigger';
import { ChatBotWindow } from '@/components/ui/ChatBotWindow';
import { OPT_RESERVAS } from '@/lib/chatBotResponses';

interface ChatBotProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  bg?: string;
  messagesBg?: string;
  bgImage?: string;
  bgImageOpacity?: number;
  bubbleBorderRadius?: number | string;
  userBubbleBg?: string;
  botBubbleBg?: string;
  bubbleFontFamily?: string;
  bubblePadding?: number | string;
  userTextColor?: string;
  botTextColor?: string;
}

export function ChatBot({
  open: controlledOpen,
  onOpenChange,
  bg = '#1a0a08',
  messagesBg = '#ffffff',
  bgImage,
  bgImageOpacity = 1,
  bubbleBorderRadius,
  userBubbleBg,
  botBubbleBg,
  bubbleFontFamily,
  bubblePadding,
  userTextColor,
  botTextColor,
}: ChatBotProps = {}) {
  const chat = useChatBot({ controlledOpen, onOpenChange });

  const handleOptionClick = (opt: string) => {
    if (opt === OPT_RESERVAS) {
      window.dispatchEvent(new CustomEvent('open-reservation-modal'));
      return;
    }
    chat.sendMessage(opt);
  };

  return (
    <>
      <AnimatePresence>
        {!chat.isOpen && (
          <ChatBotTrigger
            promoMessage={chat.promoMessages[chat.promoIndex]}
            promoIndex={chat.promoIndex}
            showTooltip={chat.showTooltip}
            onOpen={() => { chat.setIsOpen(true); chat.setShowTooltip(false); }}
            onCloseTooltip={() => chat.setShowTooltip(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {chat.isOpen && (
          <ChatBotWindow
            chatRef={chat.chatRef}
            chatBodyRef={chat.chatBodyRef}
            inputRef={chat.inputRef}
            messages={chat.messages}
            input={chat.input}
            isTyping={chat.isTyping}
            lang={chat.lang}
            t={chat.t}
            bg={bg}
            messagesBg={messagesBg}
            bgImage={bgImage}
            bgImageOpacity={bgImageOpacity}
            bubbleBorderRadius={bubbleBorderRadius}
            userBubbleBg={userBubbleBg}
            botBubbleBg={botBubbleBg}
            bubbleFontFamily={bubbleFontFamily}
            bubblePadding={bubblePadding}
            userTextColor={userTextColor}
            botTextColor={botTextColor}
            onClose={() => chat.setIsOpen(false)}
            onInputChange={chat.setInput}
            onKeyDown={chat.handleKeyDown}
            onSend={chat.sendMessage}
            onOptionClick={handleOptionClick}
          />
        )}
      </AnimatePresence>
    </>
  );
}
