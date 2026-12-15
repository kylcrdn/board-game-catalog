// Ivan: hardcoded demo records. Images intentionally blank; use a fallback.
const defaults = { publisher: '', description: '', image: '', favorite: false, status: 'owned' };
export const seedGames = [
  { ...defaults, id: 'game-001', title: 'Catan', genre: 'Strategy', gameType: 'Economic', designer: 'Klaus Teuber', minPlayers: 3, maxPlayers: 4, duration: 60, dateAdded: '2026-01-01T00:00:00.000Z' },
  { ...defaults, id: 'game-002', title: 'Ticket to Ride', genre: 'Family', gameType: 'Route Building', designer: 'Alan R. Moon', minPlayers: 2, maxPlayers: 5, duration: 45, favorite: true, dateAdded: '2026-01-02T00:00:00.000Z' },
  { ...defaults, id: 'game-003', title: 'Terraforming Mars', genre: 'Strategy', gameType: 'Economic', designer: 'Jacob Fryxelius', minPlayers: 1, maxPlayers: 5, duration: 120, favorite: true, dateAdded: '2026-01-03T00:00:00.000Z' },
  { ...defaults, id: 'game-004', title: 'Carcassonne', genre: 'Tile Placement', gameType: 'Tile Placement', designer: 'Klaus-Jürgen Wrede', minPlayers: 2, maxPlayers: 5, duration: 35, dateAdded: '2026-01-04T00:00:00.000Z' },
  { ...defaults, id: 'game-005', title: 'Wingspan', genre: 'Engine Building', gameType: 'Card Game', designer: 'Elizabeth Hargrave', minPlayers: 1, maxPlayers: 5, duration: 70, status: 'wishlist', dateAdded: '2026-01-05T00:00:00.000Z' },
  { ...defaults, id: 'game-006', title: 'Ark Nova', genre: 'Strategy', gameType: 'Other', designer: 'Mathias Wigge', minPlayers: 1, maxPlayers: 4, duration: 150, status: 'wishlist', dateAdded: '2026-01-06T00:00:00.000Z' }
];
