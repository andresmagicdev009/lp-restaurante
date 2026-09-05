import Button from '@/components/Button'
import { BotMessageSquare } from 'lucide-react'

const ButtonPreview = () => {
    return (
        <div className="min-h-screen flex items-center justify-center">
           <Button shape="circle" size={80} iconSize={52} leftIcon={<BotMessageSquare />} />
        </div>
    )
}

export default ButtonPreview
