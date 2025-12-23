import { mutationOptions, queryOptions } from '@tanstack/react-query'
import { roomsService } from '../services/rooms.service'

export const roomsOptions = {
  getAll: queryOptions({ queryKey: ['rooms'], queryFn: roomsService.getAll }),
  getById: (roomId: string) =>
    queryOptions({
      queryKey: ['rooms', roomId],
      queryFn: ({ queryKey }) => roomsService.getById(queryKey[1] as string),
    }),
  create: mutationOptions({
    mutationFn: ({ name, creatorId }: { name: string; creatorId: string }) =>
      roomsService.create({ name, creatorId }),
  }),
  delete: mutationOptions({
    mutationFn: (roomId: string) => roomsService.delete(roomId),
  }),
}
