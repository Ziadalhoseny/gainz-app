// zones are % positions over public/img/bodymap.png (680x540); api = ExerciseDB targetMuscles value(s)
export interface Zone { x: number; y: number; w: number; h: number }
export interface MuscleDef { key: string; api: string; zones: Zone[] }
const z = (cx: number, cy: number, w: number, h: number): Zone => ({ x: (cx / 680) * 100 - (w / 680) * 50, y: (cy / 540) * 100 - (h / 540) * 50, w: (w / 680) * 100, h: (h / 540) * 100 })
export const MUSCLES: MuscleDef[] = [
  { key: 'chest', api: 'pectorals', zones: [z(165, 172, 130, 62)] },
  { key: 'back', api: 'latissimus dorsi', zones: [z(493, 185, 120, 90)] },
  { key: 'shoulders', api: 'deltoids', zones: [z(78, 160, 56, 50), z(232, 158, 56, 50), z(415, 160, 56, 50), z(572, 160, 56, 50)] },
  { key: 'biceps', api: 'biceps', zones: [z(52, 215, 44, 64), z(252, 212, 44, 64)] },
  { key: 'triceps', api: 'triceps', zones: [z(388, 215, 44, 64), z(600, 215, 44, 64)] },
  { key: 'abs', api: 'abdominals', zones: [z(158, 235, 70, 64)] },
  { key: 'quads', api: 'quadriceps', zones: [z(118, 365, 62, 110), z(190, 365, 62, 110)] },
  { key: 'hamstrings', api: 'hamstrings', zones: [z(455, 385, 60, 100), z(535, 385, 60, 100)] },
  { key: 'glutes', api: 'glutes', zones: [z(493, 300, 110, 50)] },
  { key: 'calves', api: 'calves', zones: [z(455, 470, 50, 60), z(535, 470, 50, 60), z(112, 440, 40, 56), z(192, 440, 40, 56)] }
]
