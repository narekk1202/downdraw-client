import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'

type RoomItemProps = {
  id: string
  name: string
  createdAt: string
}

const RoomItem = ({ id, name, createdAt }: RoomItemProps) => {
  return (
    <Link to="/draw-room/$roomId" params={{ roomId: id }}>
      <div className="flex items-center justify-between p-4 border bg-card text-card-foreground shadow-sm transition-all hover:shadow-md hover:border-primary/50 cursor-pointer group">
        <div className="flex flex-col gap-1.5">
          <span className="font-semibold text-sm tracking-tight group-hover:text-primary transition-colors">
            {name}
          </span>
          <time className="text-xs text-muted-foreground" dateTime={createdAt}>
            {new Date(createdAt).toLocaleDateString(undefined, {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </time>
        </div>
        <div className="text-muted-foreground group-hover:text-primary transition-colors">
          <ArrowRight className="w-4 h-4" />
        </div>
      </div>
    </Link>
  )
}

export default RoomItem
