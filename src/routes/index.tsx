import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/')({ component: App })

function App() {
  return (
    <main className="max-w-7xl mx-auto flex flex-col items-center p-3">
      <h1 className="text-2xl font-bold">Welcome to Downdraw</h1>

      <div className="max-w-96 w-full flex flex-col gap-4 items-center p-5 rounded-lg border-2 mt-16">
        <h2 className="font-bold text-center">
          Enter the room code or create a new one
        </h2>

        <Input className="" placeholder="Enter the room code.." />
        <div className="flex items-center gap-2">
          <Button>Enter The Room</Button>
          <Link to="/create-room">
            <Button variant={'secondary'}>Create New Room</Button>
          </Link>
        </div>
      </div>
    </main>
  )
}
