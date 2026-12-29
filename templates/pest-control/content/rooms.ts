/** Rooms in the house check. `short` is the label on the picture. Order = top of the house to the bottom. */
export const rooms = [
  { id: 'attic', name: 'Attic or ceiling', short: 'Attic' },
  { id: 'bedroom', name: 'Bedroom', short: 'Bedroom' },
  { id: 'bathroom', name: 'Bathroom', short: 'Bathroom' },
  { id: 'kitchen', name: 'Kitchen', short: 'Kitchen' },
  { id: 'walls', name: 'Inside the walls', short: 'Walls' },
  { id: 'living', name: 'Living room', short: 'Living room' },
  { id: 'garage', name: 'Garage', short: 'Garage' },
  { id: 'crawl', name: 'Under the house', short: 'Under the house' },
  { id: 'yard', name: 'Yard or outside wall', short: 'Yard' },
] as const;
export type RoomId = (typeof rooms)[number]['id'];
