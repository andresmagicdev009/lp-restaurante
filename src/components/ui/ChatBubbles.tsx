import type { ReactNode, CSSProperties } from 'react'
import { motion } from 'motion/react'
import { palette } from '@/lib/palette'

export interface ChatMessage {
  id: string
  text: string
  sender: 'user' | 'bot'
  timestamp?: Date
  avatar?: ReactNode
}

interface ChatBubblesProps {
  messages:       ChatMessage[]
  bg?:            CSSProperties['background']
  borderRadius?:  number | string
  userBubbleBg?:  CSSProperties['background']
  botBubbleBg?:   CSSProperties['background']
  userTextColor?: string
  botTextColor?:  string
  padding?:       number | string
  fontFamily?:    string
  className?:     string
}

const renderText = (text: string) =>
  text.split(/(\*[^*]+\*)/).map((part, i) =>
    part.startsWith('*') && part.endsWith('*')
      ? <strong key={i} className="font-semibold">{part.slice(1, -1)}</strong>
      : <span key={i}>{part}</span>
  )

const BotAvatar = () => (
  <div
    className="flex size-7 shrink-0 items-center justify-center rounded-full"
    style={{ background: `radial-gradient(circle at 40% 35%, ${palette.dorado}, ${palette.vino})` }}
  >
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" style={{ color: palette.crema }}>
      <path d="M12 2C12 2 8 7 8 11a4 4 0 0 0 8 0c0-1.5-.8-3-2-4.5C13.2 8 13 9 12 9.5 11 9 10 7.5 10 6c0 0 2-2 2-4z"/>
    </svg>
  </div>
)

export default function ChatBubbles({
  messages,
  bg,
  borderRadius,
  userBubbleBg,
  botBubbleBg,
  userTextColor,
  botTextColor,
  padding,
  fontFamily = "'Nunito Variable', sans-serif",
  className = '',
}: ChatBubblesProps) {
  const radius = borderRadius !== undefined
    ? (typeof borderRadius === 'number' ? `${borderRadius}px` : borderRadius)
    : undefined
  const paddingValue = padding !== undefined
    ? (typeof padding === 'number' ? `${padding}px` : padding)
    : undefined

  return (
    <div
      className={`flex flex-col gap-3 px-4 py-4 ${className}`}
      style={{ fontFamily, background: bg }}
    >
      {messages.map((msg, i) => (
        <motion.div
          key={msg.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, delay: i * 0.05 }}
          className={`flex items-end gap-2 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
        >
          {msg.sender === 'bot' && (
            msg.avatar
              ? <div className="mb-0.5 shrink-0">{msg.avatar}</div>
              : <div className="mb-0.5"><BotAvatar /></div>
          )}

          <div className={`flex max-w-[80%] flex-col gap-1 ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
            <div
              className="px-4 py-2.5 leading-relaxed whitespace-pre-wrap text-sm"
              style={
                msg.sender === 'user'
                  ? {
                      borderRadius: radius ?? '1rem 1rem 0.15rem 1rem',
                      background: userBubbleBg ?? `linear-gradient(135deg, ${palette.vino}, ${palette.vinoDark})`,
                      color: userTextColor ?? palette.crema,
                      boxShadow: '0 2px 12px rgba(107,31,31,0.25)',
                      padding: paddingValue,
                    }
                  : {
                      borderRadius: radius ?? '1rem 1rem 1rem 0.15rem',
                      background: botBubbleBg ?? '#f5f5f5',
                      border: '1px solid #e5e5e5',
                      color: botTextColor ?? palette.cafe,
                      padding: paddingValue,
                    }
              }
            >
              {renderText(msg.text)}
            </div>

            {msg.timestamp && (
              <span className="text-2xs text-gray-400 px-1">
                {msg.timestamp.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
          </div>
        </motion.div>
      ))}
    </div>
  )
}
