/** Three.js and the 3D thread live in their own file. Only computers that will use it download it. */
export const load3d = () => import("./world").then((m) => m.ThreadWorld);
