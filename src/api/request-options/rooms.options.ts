import { mutationOptions, queryOptions } from '@tanstack/react-query'
import { roomsService } from '../services/rooms.service'

export const roomsOptions = {
  getAll: queryOptions({ queryKey: ['rooms'], queryFn: roomsService.getAll }),
  create: mutationOptions({
    mutationFn: (name: string) => roomsService.create({ name }),
  }),
}
