import type { Room, Rooms } from '@/types/rooms.types'
import { apiClient } from '../api-client'

class RoomsService {
  public async getAll(): Promise<Rooms> {
    return (await apiClient.get<Promise<Rooms>>('/rooms')).data
  }

  public async getById(id: string): Promise<Room | null> {
    return (await apiClient.get<Promise<Room>>(`/rooms/${id}`)).data
  }

  public async create({
    name,
    creatorId,
  }: {
    name: string
    creatorId: string
  }): Promise<Room> {
    return (
      await apiClient.post<Promise<Room>>('/rooms/create', { name, creatorId })
    ).data
  }

  public async delete(id: string) {
    return (await apiClient.delete(`/rooms/${id}`)).data
  }
}

export const roomsService = new RoomsService()
