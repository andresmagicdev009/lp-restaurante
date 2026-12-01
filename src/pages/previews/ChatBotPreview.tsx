import { useState } from 'react'
import { ChatBot } from '@/components/ChatBot'
import Button from '@/components/Button'
import { BotMessageSquare } from 'lucide-react'
import bgGradient from '@/assets/background-gradient/image1.jpg'

const ChatBotPreview = () => {
  const [open, setOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        {/* Blinker solo la usan las previews: se carga aqui, no en index.html. */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Blinker:wght@300;400;600;700&display=swap" precedence="default" />
      <ChatBot
        open={open}
        onOpenChange={setOpen}
        bgImage={bgGradient}
        bgImageOpacity={0.3}
        bubbleBorderRadius={10}
        userBubbleBg="white"
        botBubbleBg="white"
        bubbleFontFamily="'Blinker', sans-serif"
        bubblePadding="8px 15px"
        userTextColor="black"
      />

      <Button
        shape="circle"
        size={80}
        iconSize={52}
        leftIcon={<BotMessageSquare />}
        onClick={() => setOpen(true)}
      />
    </div>
  )
}

export default ChatBotPreview