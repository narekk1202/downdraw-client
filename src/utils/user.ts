import { LocalUser } from '@/types/local-user.types'

export const createUser = (): LocalUser => {
  const userId = crypto.randomUUID()
  const userName = `User-${userId.slice(0, 8)}`

  const existingUser = JSON.parse(localStorage.getItem('user') || 'null')
  if (existingUser) {
    return existingUser
  }

  const newUser = { id: userId, name: userName }
  localStorage.setItem('user', JSON.stringify(newUser))
  return newUser
}

export const getUser = (): LocalUser | null => {
  const existingUser = JSON.parse(localStorage.getItem('user') || 'null')
  return existingUser
}

export const setUsername = (name: string): LocalUser | null => {
  const existingUser = JSON.parse(localStorage.getItem('user') || 'null')
  if (existingUser) {
    const updatedUser = { ...existingUser, name }
    localStorage.setItem('user', JSON.stringify(updatedUser))
    return updatedUser
  }
  return null
}
