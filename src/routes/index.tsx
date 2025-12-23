import { roomsOptions } from '@/api/request-options/rooms.options'
import RoomItem from '@/components/shared/room-item'
import UsernameBox from '@/components/shared/username-box'
import { Button } from '@/components/ui/button'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/')({ component: App })

function App() {
  const { data, isLoading } = useQuery(roomsOptions.getAll)

  return (
    <main className="max-w-7xl mx-auto flex flex-col items-center p-3">
      <h1 className="text-2xl font-bold">Welcome to Downdraw</h1>

      <UsernameBox />
      <div className="max-w-96 w-full flex flex-col gap-4 items-center p-5 rounded-lg border-2 mt-16">
        <h2 className="font-bold text-center">Existing Rooms</h2>

        <div className="flex flex-col gap-2 w-full max-w-md">
          {!isLoading &&
            data?.rooms.map((room) => (
              <RoomItem
                id={room.id}
                key={room.id}
                name={room.name}
                createdAt={room.createdAt}
              />
            ))}
          {isLoading && <p className="text-center">Loading rooms...</p>}
          {!isLoading && data?.rooms.length === 0 && (
            <p className="text-center">No rooms available. Create one!</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Link to="/create-room">
            <Button variant={'secondary'}>Create New Room</Button>
          </Link>
        </div>
      </div>
    </main>
  )
}
