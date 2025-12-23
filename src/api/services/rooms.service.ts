import type { Rooms } from '@/types/rooms.types'
import { apiClient } from '../api-client'

class RoomsService {
  public async getAll(): Promise<Rooms> {
    return (await apiClient.get<Promise<Rooms>>('/rooms')).data
  }
}

export const roomsService = new RoomsService()
