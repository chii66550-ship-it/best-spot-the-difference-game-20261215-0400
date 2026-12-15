// scenes.js — the three levels of Twin Lanterns and where their differences hide.
// Each scene is painted twice from the same painter (see paintHarbor.js and friends):
// the left panel in its "original" state, the right panel with every difference below
// applied. A difference is data — a centre in panel coordinates (the panel is
// 580x580), a generous click radius, and a plain-words label used for the found list
// and screen-reader announcements. Painters read the same ids to decide what changes,
// so the picture and the answer key can never drift apart.

export const PANEL_W = 580;
export const PANEL_H = 580;

export const SCENES = [
  {
    id: 'harbor',
    name: 'Harbor at Dusk',
    tagline: 'Lanterns coming on, gulls going home.',
    parSeconds: 150,
    differences: [
      { id: 'extra-gull', x: 118, y: 92, r: 34, label: 'An extra gull joins the flock' },
      { id: 'lighthouse-stripe', x: 494, y: 238, r: 32, label: 'A lighthouse stripe turns blue' },
      { id: 'sail-colour', x: 212, y: 408, r: 40, label: 'The big sail blushes pink' },
      { id: 'pier-lantern', x: 356, y: 448, r: 32, label: 'A pier lantern has gone out' },
      { id: 'lit-window', x: 110, y: 308, r: 30, label: 'One cottage window goes dark' },
      { id: 'boat-flag', x: 432, y: 438, r: 30, label: 'The little boat loses its flag' },
      { id: 'buoy-stripe', x: 300, y: 540, r: 30, label: 'The buoy swaps its stripe' },
    ],
  },
  {
    id: 'garden',
    name: 'Garden Tea Party',
    tagline: 'Cake, a cat, and somebody\u2019s missing cup.',
    parSeconds: 180,
    differences: [
      { id: 'bunting-flag', x: 224, y: 104, r: 32, label: 'A bunting flag changes colour' },
      { id: 'butterfly', x: 472, y: 128, r: 32, label: 'The butterfly trades wings' },
      { id: 'cake-cherry', x: 222, y: 300, r: 30, label: 'The top cherry is eaten' },
      { id: 'teapot-colour', x: 316, y: 338, r: 38, label: 'The teapot turns mint' },
      { id: 'missing-cup', x: 402, y: 372, r: 30, label: 'A teacup vanishes' },
      { id: 'cat-bow', x: 136, y: 434, r: 32, label: 'The cat loses its bow' },
      { id: 'sunflower', x: 504, y: 486, r: 34, label: 'A sunflower centre pales' },
    ],
  },
  {
    id: 'market',
    name: 'Night Market',
    tagline: 'Steam, signs and a hundred small lights.',
    parSeconds: 210,
    differences: [
      { id: 'moon-star', x: 486, y: 74, r: 32, label: 'A star winks out by the moon' },
      { id: 'string-lantern', x: 157, y: 140, r: 32, label: 'A string lantern turns teal' },
      { id: 'awning-stripe', x: 292, y: 246, r: 38, label: 'An awning stripe changes' },
      { id: 'tea-sign', x: 292, y: 330, r: 40, label: 'The tea sign is misspelled' },
      { id: 'missing-jar', x: 104, y: 404, r: 32, label: 'A pickle jar is gone' },
      { id: 'fish-sign', x: 538, y: 322, r: 32, label: 'The hanging fish flips' },
      { id: 'umbrella', x: 424, y: 512, r: 36, label: 'An umbrella changes colour' },
    ],
  },
];

export function sceneById(id) {
  return SCENES.find((scene) => scene.id === id) ?? SCENES[0];
}
