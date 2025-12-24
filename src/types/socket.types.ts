export interface ConnectedUser {
	id: string
	name: string
}

export interface CursorPosition {
	x: number
	y: number
}

export interface RemoteCursor {
	userId: string
	userName: string
	position: CursorPosition
}