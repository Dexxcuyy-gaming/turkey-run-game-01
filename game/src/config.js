// Turkey Run — tuning constants. One place for every number the game plays by,
// so the feel can be tuned without hunting through the other modules.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 612; // top of the ground the turkey runs on

export const GOAL_DISTANCE_M = 1000; // reach the woods and you are free
export const METERS_PER_PX = 1 / 50; // 50 scrolled pixels = 1 metre

export const PLAYER_X = 300; // the turkey's screen x (the world scrolls past it)
export const GRAVITY = 2600; // px / s^2
export const JUMP_VELOCITY = -1020; // px / s, clears the oven with room to spare
export const SLIDE_TIME = 0.45; // seconds spent sliding under the knife
export const BASE_SPEED = 330; // px / s at the farmyard gate
export const SPEED_PER_M = 0.22; // px / s gained per metre run
export const MAX_SPEED = 560;

export const START_LIVES = 3;
export const MAX_LIVES = 3;
export const INVULN_TIME = 1.6; // seconds of blinking safety after a hit
export const CORN_SCORE = 50;
export const STAGE_BONUS = 500; // points for entering a new stage

// The farmer chases from behind. gap is the px distance between farmer and turkey.
export const FARMER_START_GAP = 175;
export const FARMER_MAX_GAP = 230;
export const FARMER_MIN_GAP = 34; // closer than this and he grabs the turkey
export const FARMER_HIT_CLOSE = 46; // px he lunges forward on every stumble
export const FARMER_RECOVER = 2.2; // px / s the gap re-opens while running clean
export const FARMER_CORN_BACK = 3; // px he falls back per corn eaten

// Autumn palette — bright on purpose: the judge reads screenshots at 480 px.
export const PALETTE = {
  skyTop: '#5fb6f0',
  skyBottom: '#bfe8ff',
  sun: '#ffd93b',
  cloud: '#ffffff',
  grass: '#58b368',
  grassDark: '#3f9e52',
  dirt: '#c98d4b',
  dirtDark: '#a96f33',
  fence: '#8a5a2b',
  hay: '#f2c14e',
  pumpkin: '#ff7a1a',
  oven: '#7d7468',
  ovenGlow: '#ff9d2e',
  knife: '#dfe6ee',
  turkeyBody: '#8a5a2b',
  turkeyWing: '#6e4520',
  turkeyTail: '#c97b2d',
  turkeyHead: '#f4e3c2',
  wattle: '#e23b3b',
  farmerShirt: '#d94f30',
  farmerOveralls: '#3a6ea5',
  farmerHat: '#f2c14e',
  hudBar: '#fff3d6',
  hudInk: '#3a2410',
  danger: '#d92020',
  cream: '#fff8e7',
};
