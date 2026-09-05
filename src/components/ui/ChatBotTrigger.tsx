import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { FloatButtonChat } from '@/components/ui/FloatButtonChat';

interface TooltipProps {
  message: string;
  onClose: () => void;
}

function Tooltip({ message, onClose }: TooltipProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className="relative max-w-55 rounded-2xl border border-[#c4922a]/20 bg-[#faf6ee] px-4 py-2.5 shadow-[0_4px_20px_rgba(0,0,0,0.12)]"
      style={{ fontFamily: "'Nunito Variable', sans-serif" }}
    >
      <button
        onClick={(e) => { e.stopPropagation(); onClose(); }}
        className="absolute -top-2 -right-2 size-5 bg-[#8b121b] rounded-full flex items-center justify-center text-[#f5e6c8] hover:bg-[#6b0e14] transition-colors"
      >
        <X className="size-3" />
      </button>
      <p className="text-[#250F0D] text-sm font-semibold leading-snug text-center">{message}</p>
      <div className="absolute -bottom-1.75 right-6 h-0 w-0 border-l-[7px] border-l-transparent border-r-[7px] border-r-transparent border-t-[7px] border-t-[#faf6ee]" />
      <div className="absolute -bottom-2.25 right-6 h-0 w-0 border-l-[7px] border-l-transparent border-r-[7px] border-r-transparent border-t-[7px] border-t-[#c4922a]/20" style={{ zIndex: -1 }} />
    </motion.div>
  );
}

interface ChatBotTriggerProps {
  promoMessage: string;
  promoIndex: number;
  showTooltip: boolean;
  onOpen: () => void;
  onCloseTooltip: () => void;
}

export function ChatBotTrigger({ promoMessage, promoIndex, showTooltip, onOpen, onCloseTooltip }: ChatBotTriggerProps) {
  return (
    <FloatButtonChat
      size={80}
      stack={0}
      labelMode="none"
      onClick={onOpen}
      tooltip={
        <AnimatePresence mode="wait">
          {showTooltip && (
            <Tooltip key={promoIndex} message={promoMessage} onClose={onCloseTooltip} />
          )}
        </AnimatePresence>
      }
    />
  );
}
