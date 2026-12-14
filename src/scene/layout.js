// Shared dimensions (metres). x: right, y: up, z: toward the viewer. Desk top surface at DESK_Y.
export const DESK_Y = 0.74;
export const DESK = { w: 1.6, d: 0.76, back: -0.4, thick: 0.028 };
export const WALL_Z = -0.41;
export const MAT = { w: 1.0, d: 0.42, x: 0.04, z: 0.1, thick: 0.003 };
export const TOP = DESK_Y + MAT.thick; // surface of the mat

// Seated point of view: eye ~1.2 m high, ~38 cm behind the desk's front edge.
export const SEAT_VIEW = { pos: [0.0, 1.27, 1.0], target: [0.0, 0.91, -0.2] };
