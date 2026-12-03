// The words of Knight's Lexicon: target words grouped by category (the words a round
// hides), and a wider list of everyday words that count as bonus words. All lists are
// written for this game; a word counts when it is in the union of the two lists.
export const CATEGORIES = {
  ANIMALS: ['BEAR', 'WOLF', 'FOX', 'DEER', 'HORSE', 'TIGER', 'EAGLE', 'SHARK', 'PANDA', 'ZEBRA', 'OTTER', 'MOOSE', 'BADGER', 'COYOTE', 'FALCON', 'JAGUAR', 'MONKEY', 'RABBIT', 'TURTLE', 'CAMEL'],
  FOOD: ['APPLE', 'BREAD', 'CHEESE', 'HONEY', 'LEMON', 'MELON', 'PEACH', 'PIZZA', 'PASTA', 'SUGAR', 'SALAD', 'SOUP', 'STEAK', 'TACO', 'MANGO', 'GRAPE', 'ONION', 'CARROT', 'POTATO', 'BUTTER'],
  NATURE: ['RIVER', 'OCEAN', 'FOREST', 'MEADOW', 'STORM', 'CLOUD', 'RAIN', 'SNOW', 'LEAF', 'STONE', 'SAND', 'CLIFF', 'VALLEY', 'DESERT', 'ISLAND', 'GARDEN', 'FLOWER', 'BRANCH', 'SUNSET', 'MOON'],
  TRAVEL: ['TRAIN', 'PLANE', 'HOTEL', 'BEACH', 'ROAD', 'BRIDGE', 'CASTLE', 'MARKET', 'MUSEUM', 'TICKET', 'CAMERA', 'JOURNEY', 'HARBOR', 'VILLAGE', 'TOWER', 'MAP', 'TRIP', 'BOAT'],
  MUSIC: ['SONG', 'PIANO', 'GUITAR', 'DRUM', 'VIOLIN', 'BANJO', 'FLUTE', 'TRUMPET', 'MELODY', 'RHYTHM', 'CHORUS', 'TEMPO', 'BEAT', 'NOTE', 'HARMONY', 'TUNE'],
  SPORT: ['SOCCER', 'TENNIS', 'GOLF', 'RUGBY', 'BOXING', 'SKIING', 'SURFING', 'RUNNER', 'JUMP', 'THROW', 'CATCH', 'GOAL', 'MEDAL', 'RACE', 'SWIM', 'CHESS', 'YOGA', 'DARTS'],
  HOUSE: ['CHAIR', 'TABLE', 'LAMP', 'SOFA', 'KITCHEN', 'BEDROOM', 'WINDOW', 'DOOR', 'ROOF', 'STAIR', 'CARPET', 'MIRROR', 'CANDLE', 'SHELF', 'CLOCK', 'PHONE', 'BOOK', 'PLATE', 'SPOON', 'BED'],
  MIND: ['HEART', 'BRAIN', 'HAND', 'DREAM', 'SMILE', 'LAUGH', 'THINK', 'BRAVE', 'CALM', 'HAPPY', 'KIND', 'SMART', 'FOCUS', 'PEACE', 'POWER', 'MAGIC'],
};

// Everyday words that count as bonus finds. Together with the
// categories above they form the whole word list the game accepts.
export const BONUS_WORDS = [
  'CAT', 'DOG', 'SUN', 'SKY', 'SEA', 'EGG', 'TEA', 'CUP', 'HAT', 'ICE', 'PIE', 'BUS', 'CAR', 'KEY', 'BOX', 'TOP', 'FUN', 'JOY', 'DAY', 'EAT', 'RUN', 'SIT', 'WIN', 'BAG', 'PEN', 'PIG', 'COW', 'HEN', 'ANT', 'BEE', 'OWL', 'ELK', 'EMU', 'APE', 'BAT', 'RAT', 'POT', 'PAN', 'JAR', 'CAN', 'FAN', 'MAP', 'NET', 'WEB', 'LOG', 'ROCK', 'FROG', 'TOAD', 'LION', 'WORM', 'FISH', 'BIRD', 'CAKE', 'MILK', 'SHOE', 'COAT', 'RING', 'BELL', 'BALL', 'GAME', 'PLAY', 'READ', 'WALK', 'TALK', 'SING', 'LOVE', 'HOPE', 'GOOD', 'FAST', 'SLOW', 'HIGH', 'WARM', 'COLD', 'DARK', 'GOLD', 'KING', 'MOON', 'STAR', 'TREE', 'FIRE', 'WIND', 'RAIN', 'SNOW', 'SAND', 'HILL', 'LAKE', 'POND', 'PATH', 'ROAD', 'DOOR', 'WALL', 'DESK', 'BED', 'COOK', 'BAKE', 'JUMP', 'SWIM', 'CLIMB', 'DRIVE', 'RIDE', 'SAIL', 'FLY', 'DIVE', 'HUNT', 'FARM', 'SHOP', 'WORK', 'REST', 'SLEEP', 'WAKE', 'SMILE', 'LAUGH', 'CRY', 'SHOUT', 'WHISPER', 'LISTEN', 'WATCH', 'LOOK', 'TOUCH', 'TASTE', 'SMELL', 'THINK', 'LEARN', 'TEACH', 'STUDY', 'WRITE', 'DRAW', 'PAINT', 'BUILD', 'BREAK', 'FIX', 'OPEN', 'CLOSE', 'PUSH', 'PULL', 'GIVE', 'TAKE', 'KEEP', 'FIND', 'LOSE', 'HELP', 'THANK', 'PLEASE', 'HELLO', 'WORLD', 'EARTH', 'LIGHT', 'SHADOW', 'BREEZE', 'MEADOW', 'GARDEN', 'FLOWER', 'PETAL', 'SEED', 'ROOT', 'LEAF', 'BRANCH', 'FOREST', 'JUNGLE', 'DESERT', 'OCEAN', 'RIVER', 'STREAM', 'BRIDGE', 'TOWER', 'CASTLE', 'PALACE', 'MARKET', 'SCHOOL', 'LIBRARY', 'MUSEUM', 'THEATRE', 'CINEMA', 'CONCERT', 'PICNIC', 'PARTY', 'FRIEND', 'FAMILY', 'MOTHER', 'FATHER', 'SISTER', 'BROTHER', 'BABY', 'CHILD', 'WOMAN', 'MAN', 'BOY', 'GIRL', 'HAPPY', 'BRAVE', 'CLEVER', 'GENTLE', 'HONEST', 'KIND', 'PROUD', 'QUIET', 'LOUD', 'SOFT', 'HARD', 'EASY', 'HEAVY', 'LIGHT', 'STRONG', 'WEAK', 'FAST', 'SLOW', 'RICH', 'POOR', 'YOUNG', 'OLD', 'NEW', 'TRUE', 'FREE', 'SAFE', 'WARM', 'COOL', 'SWEET', 'SOUR', 'FRESH', 'CLEAN', 'DIRTY', 'BRIGHT', 'SHINY', 'SMOOTH', 'SHARP', 'ROUND', 'SQUARE', 'BROWN', 'GREEN', 'YELLOW', 'PURPLE', 'ORANGE', 'SILVER', 'GOLDEN', 'WINTER', 'SUMMER', 'SPRING', 'AUTUMN', 'MORNING', 'EVENING', 'TONIGHT', 'TOMORROW', 'YESTERDAY', 'TODAY', 'ALWAYS', 'NEVER', 'SOMETIMES', 'TOGETHER', 'FOREVER', 'WONDER', 'MYSTERY', 'SECRET', 'TREASURE', 'JOURNEY', 'ADVENTURE', 'VICTORY', 'DEFEAT', 'CHALLENGE', 'PUZZLE', 'RIDDLE', 'ANSWER', 'QUESTION', 'STORY', 'LEGEND', 'MAGIC', 'WIZARD', 'DRAGON', 'KNIGHT', 'QUEEN', 'KING', 'PRINCE', 'HERO', 'PIRATE', 'SAILOR', 'FARMER', 'DOCTOR', 'TEACHER', 'SINGER', 'DANCER', 'PAINTER', 'WRITER', 'RUNNER', 'JUMPER', 'SWIMMER', 'GUITAR', 'PIANO', 'VIOLIN', 'TRUMPET', 'DRUM', 'FLUTE', 'BANJO', 'MELODY', 'RHYTHM', 'TEMPO', 'BEAT', 'NOTE', 'SONG', 'DANCE', 'BALLET', 'OPERA', 'CIRCUS', 'MAGICIAN',
];

/** Every word the game accepts, upper case, deduplicated. */
export const WORD_SET = (() => {
  const set = new Set(BONUS_WORDS);
  for (const words of Object.values(CATEGORIES)) {
    for (const word of words) set.add(word);
  }
  return set;
})();

/** True when `word` (any case) is a word this game accepts. */
export function isKnownWord(word) {
  return WORD_SET.has(String(word).toUpperCase());
}

/**
 * Pick `count` distinct target words from a category, preferring `minLength`,
 * while keeping their total letters within `maxTotal` so they can all fit on
 * one board. Falls back to the shortest words when the budget cannot be met.
 */
export function pickTargets(categoryName, count, minLength, rng, maxTotal) {
  const pool = CATEGORIES[categoryName].filter((word) => word.length >= minLength);
  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const picked = [];
  let total = 0;
  for (const word of shuffled) {
    if (picked.length >= count) break;
    if (total + word.length > maxTotal) continue;
    picked.push(word);
    total += word.length;
  }
  if (picked.length < count) {
    const rest = shuffled.filter((word) => !picked.includes(word)).sort((a, b) => a.length - b.length);
    for (const word of rest) {
      if (picked.length >= count) break;
      picked.push(word);
    }
  }
  return picked;
}

/** The category names, in display order. */
export const CATEGORY_NAMES = Object.keys(CATEGORIES);
