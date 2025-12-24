import { RemoteCursor } from '@/types/socket.types'
import { Pen } from 'lucide-react'

const UserCursor = ({ cursor }: { cursor: RemoteCursor }) => {
  return (
    <div
      key={cursor.userId}
      className="absolute pointer-events-none z-50 transition-all duration-75"
      style={{
        left: cursor.position.x,
        top: cursor.position.y,
        transform: 'translate(-2px, -2px)',
      }}
    >
      <Pen className="text-indigo-500" fill="#615FFF" />
      <span className="absolute left-6 top-0 bg-indigo-500 text-white text-xs px-2 py-0.5 rounded whitespace-nowrap">
        {cursor.userName}
      </span>
    </div>
  )
}

export default UserCursor
