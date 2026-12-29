// Where each model sits. offset re-centres the file (in the file's own units); size scales it to the scene.
const heart = { offset: [0.9, -4.9, 9.5], rotation: [0, 0, 0], size: 0.2 };
export const placements = {
  "Normalmotion.glb": heart,
  "HeartFailure.glb": heart,
  "Abnormal.glb": heart,
  "normal-lung.glb": { offset: [3, 216, -142], rotation: [0, 0, 0], size: 0.026 },
  "pneumonia.glb": { offset: [-3, 440, -147], rotation: [0, 0, 0], size: 0.026 },
};
