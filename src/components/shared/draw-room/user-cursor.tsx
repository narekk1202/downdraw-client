import { RemoteCursor } from '@/types/socket.types'
import { Pen } from 'lucide-react'

const UserCursor = ({ cursor }: { cursor: RemoteCursor }) => {
  return (
    <div
      key={cursor.userId}
      className="absolute pointer-events-none z-50 transition-all duration-75 ease-out"
      style={{
        left: `${cursor.position.x * 100}%`,
        top: `${cursor.position.y * 100}%`,
        transform: 'translate(-2px, -2px)',
      }}
    >
      <Pen className="text-indigo-500 w-4 h-4" fill="#615FFF" />
      <span className="absolute left-4 top-2 bg-indigo-500 text-white text-[10px] px-1.5 py-0.5 rounded-md rounded-tl-none whitespace-nowrap shadow-sm">
        {cursor.userName}
      </span>
    </div>
  )
}

export default UserCursor
