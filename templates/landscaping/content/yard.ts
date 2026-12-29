/** The 3D yard: what customers can pick and the words each pick puts on the scope list. Remove an option here to stop offering it. `short` is the home page button. */
export const yard = {
  presets: [
    { id: 'lowwater', label: 'Low water', hint: 'Flagstone, native grasses, aspens', pick: { patio: 'flagstone', planting: 'native', lights: ['path'], trees: 'aspen' } },
    { id: 'easycare', label: 'Easy care', hint: 'Pavers, clipped evergreens, one shade tree', pick: { patio: 'paver', planting: 'evergreen', lights: [], trees: 'shade' } },
    { id: 'evening', label: 'Evening patio', hint: 'Brick, flowers, string lights', pick: { patio: 'brick', planting: 'flower', lights: ['string', 'path'], trees: 'shade' } },
  ],
  patio: [
    { id: 'flagstone', label: 'Flagstone', short: 'Flagstone', scope: 'Patio: natural flagstone, irregular pattern, on a compacted base' },
    { id: 'paver', label: 'Concrete pavers', short: 'Pavers', scope: 'Patio: large concrete pavers with edge restraint, on a compacted base' },
    { id: 'brick', label: 'Clay brick', short: 'Brick', scope: 'Patio: clay brick in a herringbone pattern, on a compacted base' },
    { id: 'gravel', label: 'Gravel', short: 'Gravel', scope: 'Patio: compacted gravel with steel edging' },
  ],
  planting: [
    { id: 'native', label: 'Grasses and sage', short: 'Grasses', scope: 'Planting: dry-climate grasses and sages along the fence, with mulch' },
    { id: 'evergreen', label: 'Clipped evergreen', short: 'Evergreen', scope: 'Planting: rounded evergreen shrubs in even groups, with mulch' },
    { id: 'flower', label: 'Flower border', short: 'Flowers', scope: 'Planting: mixed perennial flower border, with mulch' },
  ],
  lights: [
    { id: 'path', label: 'Path lights', short: 'Path', scope: 'Lighting: low-voltage path lights along the beds' },
    { id: 'string', label: 'String lights', short: 'String', scope: 'Lighting: string lights over the patio on posts' },
  ],
  trees: [
    { id: 'none', label: 'Keep it open', short: 'None', scope: '' },
    { id: 'aspen', label: 'Three aspens', short: 'Aspens', scope: 'Trees: a group of three aspens' },
    { id: 'shade', label: 'One shade tree', short: 'Shade tree', scope: 'Trees: one shade tree, species to suit the site' },
  ],
  /** House colors in the home page preview, so people can match their own walls. A color picker sits after them. */
  house: [{ label: 'White', hex: '#ffffff' }, { label: 'Sand', hex: '#d8bf98' }, { label: 'Sage', hex: '#93a68c' }, { label: 'Blue gray', hex: '#7f95a6' }, { label: 'Charcoal', hex: '#5a5f61' }],
  always: 'Stepping stones from the patio across the lawn',
};
export type Pick = { patio: string; planting: string; lights: string[]; trees: string };
