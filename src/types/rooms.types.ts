export interface Rooms {
  rooms: Room[];
}

export interface Room {
  id: string;
  name: string;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
}