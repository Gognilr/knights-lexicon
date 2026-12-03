// Tunables for Knight's Lexicon: one place holds every number that shapes a round,
// so the feel of the game can be tuned without touching the rules.
export const GAME_TITLE = "Knight's Lexicon";
export const BEST_KEY = 'knights-lexicon-best';
export const MUTE_KEY = 'knights-lexicon-muted';
export const STEP = 1 / 60;

/** Five rounds, easy to hard: board size, hidden words, seconds on the clock. */
export const ROUNDS = [
  { size: 4, targets: 3, seconds: 90, minLength: 3 },
  { size: 5, targets: 4, seconds: 85, minLength: 3 },
  { size: 5, targets: 4, seconds: 80, minLength: 4 },
  { size: 5, targets: 5, seconds: 75, minLength: 4 },
  { size: 5, targets: 5, seconds: 70, minLength: 4 },
];
export const TOTAL_ROUNDS = ROUNDS.length;

/** Points: a hidden word pays ten per letter squared, any other word half that. */
export const TARGET_POINTS_PER_LETTER_SQUARED = 10;
export const BONUS_POINTS_PER_LETTER_SQUARED = 5;
/** A word found within this many seconds of the last one grows the streak. */
export const STREAK_WINDOW_SECONDS = 12;
/** Each streak step adds this much to the multiplier, up to the cap. */
export const STREAK_STEP = 0.5;
export const STREAK_MULTIPLIER_CAP = 3;
/** A hint costs this many points and can never push the score below zero. */
export const HINT_COST = 50;
/** Clearing a round pays this many points per second left on the clock. */
export const TIME_BONUS_PER_SECOND = 5;
/** The shortest word the game accepts. */
export const MIN_WORD_LENGTH = 3;
