export const PART_OF_SPEECH = ["noun","verb","adjective","adverb","phrase","idiom"];

export const SAMPLE_WORDS = [
  {
    id: 1, word: "Ephemeral", pos: "adjective",
    phonetic: "/ɪˈfem.ər.əl/",
    definition: "Lasting for a very short time.",
    example: "The ephemeral beauty of cherry blossoms reminds us to cherish the present.",
    mnemonic: "Sounds like 'a femur will' break — things that break are short-lived!",
    xp: 0, interval: 1, easeFactor: 2.5,
    nextReview: Date.now(), reviewCount: 0, correct: 0,
  },
  {
    id: 2, word: "Serendipity", pos: "noun",
    phonetic: "/ˌser.ənˈdɪp.ɪ.ti/",
    definition: "The occurrence of happy events by chance.",
    example: "Finding that job was pure serendipity.",
    mnemonic: "Seren-DIP-ity: you dip your hand in a bag and pull out gold!",
    xp: 0, interval: 1, easeFactor: 2.5,
    nextReview: Date.now(), reviewCount: 0, correct: 0,
  },
  {
    id: 3, word: "Mellifluous", pos: "adjective",
    phonetic: "/məˈlɪf.lu.əs/",
    definition: "Sweet or musical; pleasant to hear.",
    example: "Her mellifluous voice captivated the entire audience.",
    mnemonic: "Melli = honey + fluent = flowing with honey-like sweetness.",
    xp: 0, interval: 1, easeFactor: 2.5,
    nextReview: Date.now(), reviewCount: 0, correct: 0,
  },
  {
    id: 4, word: "Labyrinthine", pos: "adjective",
    phonetic: "/ˌlæb.ɪˈrɪn.θaɪn/",
    definition: "Resembling a labyrinth; intricate and confusing.",
    example: "The city's labyrinthine alleyways were both beautiful and disorienting.",
    mnemonic: "Lab + rhino + thine: a rhino got lost in the lab maze!",
    xp: 0, interval: 1, easeFactor: 2.5,
    nextReview: Date.now(), reviewCount: 0, correct: 0,
  },
  {
    id: 5, word: "Sonder", pos: "noun",
    phonetic: "/ˈsɒn.dər/",
    definition: "The realization that each passerby has a life as vivid as one's own.",
    example: "Sitting in the café, she felt a deep sonder watching strangers walk by.",
    mnemonic: "Son + der: your son wonders about other people's stories.",
    xp: 0, interval: 1, easeFactor: 2.5,
    nextReview: Date.now(), reviewCount: 0, correct: 0,
  },
];