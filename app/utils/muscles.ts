// zones are in pixels of the original 848x1280 character images; f = front figure, b = back figure
export interface Zone { f: 'front' | 'back'; x: number; y: number; w: number; h: number }
export interface MuscleDef { key: string; api: string; zones: Zone[] }
const z = (f: 'front' | 'back', cx: number, cy: number, w: number, h: number): Zone => ({ f, x: ((cx - w / 2) / 848) * 100, y: ((cy - h / 2) / 1264) * 100, w: (w / 848) * 100, h: (h / 1264) * 100 })
export const MUSCLES: MuscleDef[] = [
  { key: 'chest', api: 'pectorals', zones: [z('front', 440, 415, 340, 170)] },
  { key: 'back', api: 'latissimus dorsi', zones: [z('back', 440, 470, 340, 280)] },
  { key: 'shoulders', api: 'deltoids', zones: [z('front', 235, 390, 160, 140), z('front', 645, 390, 160, 140), z('back', 235, 385, 160, 130), z('back', 645, 385, 160, 130)] },
  { key: 'biceps', api: 'biceps', zones: [z('front', 175, 520, 110, 160), z('front', 710, 520, 110, 160)] },
  { key: 'triceps', api: 'triceps', zones: [z('back', 185, 500, 120, 170), z('back', 705, 500, 120, 170)] },
  { key: 'abs', api: 'abdominals', zones: [z('front', 440, 545, 200, 200)] },
  { key: 'quads', api: 'quadriceps', zones: [z('front', 350, 900, 170, 260), z('front', 520, 900, 170, 260)] },
  { key: 'hamstrings', api: 'hamstrings', zones: [z('back', 355, 930, 160, 220), z('back', 520, 930, 160, 220)] },
  { key: 'glutes', api: 'glutes', zones: [z('back', 440, 745, 260, 110)] },
  { key: 'calves', api: 'calves', zones: [z('front', 330, 1080, 120, 180), z('front', 525, 1080, 110, 180), z('back', 315, 1090, 120, 170), z('back', 520, 1090, 110, 170)] }
]
