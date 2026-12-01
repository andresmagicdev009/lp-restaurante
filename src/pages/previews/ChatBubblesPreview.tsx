import ChatBubbles from '@/components/ui/ChatBubbles'
import type { ChatMessage } from '@/components/ui/ChatBubbles'

const MESSAGES: ChatMessage[] = [
  {
    id: '1',
    text: '¡Hola! Bienvenido a *Leña Quiteña*. ¿En qué puedo ayudarte hoy?',
    sender: 'bot',
    timestamp: new Date('2024-01-01T12:00:00'),
  },
  {
    id: '2',
    text: 'Quisiera hacer una reserva para 4 personas.',
    sender: 'user',
    timestamp: new Date('2024-01-01T12:00:45'),
  },
  {
    id: '3',
    text: '¡Perfecto! ¿Para qué local prefieres?\n\n• *San Marcos*\n• *La Ronda*',
    sender: 'bot',
    timestamp: new Date('2024-01-01T12:01:10'),
  },
  {
    id: '4',
    text: 'San Marcos, por favor.',
    sender: 'user',
    timestamp: new Date('2024-01-01T12:01:30'),
  },
  {
    id: '5',
    text: 'Excelente elección. ¿Para qué fecha sería la reserva?',
    sender: 'bot',
    timestamp: new Date('2024-01-01T12:01:45'),
  },
]

const ChatBubblesPreview = () => {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        {/* Blinker solo la usan las previews: se carga aqui, no en index.html. */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Blinker:wght@300;400;600;700&display=swap" precedence="default" />
      <div
        className="w-full max-w-md rounded-3xl overflow-hidden shadow-xl"
        style={{ background: '#ffffff' }}
      >
        {/* Header */}
        <div
          className="px-5 py-4"
          style={{
            background: 'linear-gradient(135deg, #1a0a08 0%, #2d0f0c 50%, #3d1a0d 100%)',
            borderBottom: '1px solid rgba(196,146,42,0.3)',
            fontFamily: "'Nunito Variable', sans-serif",
          }}
        >
          <p className="text-sm font-bold tracking-wide" style={{ color: '#f5e6c8' }}>
            Leña Quiteña
          </p>
          <p className="text-xs" style={{ color: '#c4922a' }}>Parrilla Auténtica · En línea</p>
        </div>

        {/* Bubbles */}
        <ChatBubbles
          messages={MESSAGES}
          borderRadius={10}
          userBubbleBg="white"
          botBubbleBg="white"
          fontFamily="'Blinker', sans-serif"
          padding={15}
          userTextColor="black"
        />
      </div>
    </div>
  )
}

export default ChatBubblesPreview
