import { queryOptions } from '@tanstack/react-query'
import { roomsService } from '../services/rooms.service'

export const roomsQueryOptions = () =>
  queryOptions({
    queryKey: ['rooms'],
    queryFn: roomsService.getAll,
  })
