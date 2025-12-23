import { getUser, setUsername } from '@/utils/user'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '../ui/button'
import { Input } from '../ui/input'

const UsernameBox = () => {
  const [username, setNewUsername] = useState('')

  const handleSetUsername = () => {
    setUsername(username)
    toast.success('Username updated successfully!')
  }

  useEffect(() => {
    const storedUsername = getUser()
    if (storedUsername) {
      setNewUsername(storedUsername.name)
    }
  }, [])

  return (
    <div className="max-w-96 w-full flex flex-col gap-4 items-center p-5 rounded-lg border-2 mt-16">
      <h2 className="font-bold text-center">Set Username</h2>

      <Input
        placeholder="Enter the room name.."
        value={username}
        onChange={(e) => setNewUsername(e.target.value)}
      />

      <Button onClick={handleSetUsername}>Set Username</Button>
    </div>
  )
}

export default UsernameBox
