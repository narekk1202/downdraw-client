import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/create-room/')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <main className="max-w-7xl mx-auto flex flex-col items-center p-3">
      <h1 className="text-2xl font-bold">Create a Room</h1>

      <div className="max-w-96 w-full flex flex-col gap-4 items-center p-5 rounded-lg border-2 mt-16">
        <h2 className="font-bold text-center">New Room</h2>

        <Input className="" placeholder="Enter the room name.." />
        <div className="flex items-center gap-2">
          <Link to='/'>
            <Button>Enter The Room</Button>
          </Link>
          <Button variant={'secondary'}>Create New Room</Button>
        </div>
      </div>
    </main>
  )
}
