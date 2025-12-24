import { getUser } from '@/utils/user'

type ConnectedUsersProps = {
  connectedUsers: {
    id: string
    name: string
  }[]
}

const ConnectedUsers = ({ connectedUsers }: ConnectedUsersProps) => {
  return (
    <div className="w-1/4 min-h-screen border-2 flex flex-col items-start p-3 gap-2">
      <h1 className="font-bold">Connected Users</h1>
      <div className="flex flex-col gap-1 w-full">
        {connectedUsers.map((user) => (
          <div
            key={user.id}
            className="p-2 border rounded bg-secondary text-secondary-foreground text-sm"
          >
            {user.name} {user.id === getUser()?.id && '(You)'}
          </div>
        ))}
      </div>
    </div>
  )
}

export default ConnectedUsers
