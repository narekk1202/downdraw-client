export const createSocketUrl = (roomId: string, userId: string, userName: string) => {
	const wsBaseUrl = import.meta.env.VITE_WEBSOCKET_BASE_URL || 'ws://localhost:8787/api';
	return `${wsBaseUrl}/rooms/${roomId}/ws?userId=${userId}&userName=${encodeURIComponent(userName)}`;
}