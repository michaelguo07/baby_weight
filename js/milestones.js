// CDC Developmental Milestones for 0-24 months
// Source: CDC "Learn the Signs. Act Early." program

const MILESTONES = [
  {
    ageMonths: 2,
    label: '2 Months',
    items: [
      { id: 'm2_1', category: 'Social', text: 'Begins to smile at people' },
      { id: 'm2_2', category: 'Social', text: 'Can briefly calm self (may bring hands to mouth)' },
      { id: 'm2_3', category: 'Language', text: 'Coos, makes gurgling sounds' },
      { id: 'm2_4', category: 'Language', text: 'Turns head toward sounds' },
      { id: 'm2_5', category: 'Cognitive', text: 'Pays attention to faces' },
      { id: 'm2_6', category: 'Cognitive', text: 'Begins to follow things with eyes' },
      { id: 'm2_7', category: 'Movement', text: 'Can hold head up, begins to push up during tummy time' },
      { id: 'm2_8', category: 'Movement', text: 'Makes smoother movements with arms and legs' }
    ]
  },
  {
    ageMonths: 4,
    label: '4 Months',
    items: [
      { id: 'm4_1', category: 'Social', text: 'Smiles spontaneously, especially at people' },
      { id: 'm4_2', category: 'Social', text: 'Likes to play with people, may cry when playing stops' },
      { id: 'm4_3', category: 'Language', text: 'Begins to babble' },
      { id: 'm4_4', category: 'Language', text: 'Copies some movements and facial expressions' },
      { id: 'm4_5', category: 'Cognitive', text: 'Reaches for toy with one hand' },
      { id: 'm4_6', category: 'Cognitive', text: 'Follows moving things with eyes side to side' },
      { id: 'm4_7', category: 'Movement', text: 'Holds head steady, unsupported' },
      { id: 'm4_8', category: 'Movement', text: 'May be able to roll over from tummy to back' },
      { id: 'm4_9', category: 'Movement', text: 'Pushes down on legs when feet on hard surface' }
    ]
  },
  {
    ageMonths: 6,
    label: '6 Months',
    items: [
      { id: 'm6_1', category: 'Social', text: 'Knows familiar faces, begins to know if someone is a stranger' },
      { id: 'm6_2', category: 'Social', text: 'Likes to play with others, especially parents' },
      { id: 'm6_3', category: 'Language', text: 'Responds to own name' },
      { id: 'm6_4', category: 'Language', text: 'Strings vowels together when babbling ("ah", "eh", "oh")' },
      { id: 'm6_5', category: 'Cognitive', text: 'Brings things to mouth' },
      { id: 'm6_6', category: 'Cognitive', text: 'Shows curiosity about things, tries to get things out of reach' },
      { id: 'm6_7', category: 'Movement', text: 'Rolls over in both directions (front to back, back to front)' },
      { id: 'm6_8', category: 'Movement', text: 'Begins to sit without support' }
    ]
  },
  {
    ageMonths: 9,
    label: '9 Months',
    items: [
      { id: 'm9_1', category: 'Social', text: 'May be afraid of strangers' },
      { id: 'm9_2', category: 'Social', text: 'May be clingy with familiar adults' },
      { id: 'm9_3', category: 'Social', text: 'Has favorite toys' },
      { id: 'm9_4', category: 'Language', text: 'Understands "no"' },
      { id: 'm9_5', category: 'Language', text: 'Makes a lot of different sounds like "mamamama" and "bababababa"' },
      { id: 'm9_6', category: 'Cognitive', text: 'Watches the path of something as it falls' },
      { id: 'm9_7', category: 'Cognitive', text: 'Plays peek-a-boo' },
      { id: 'm9_8', category: 'Movement', text: 'Stands holding on' },
      { id: 'm9_9', category: 'Movement', text: 'Can get into sitting position' },
      { id: 'm9_10', category: 'Movement', text: 'Crawls' }
    ]
  },
  {
    ageMonths: 12,
    label: '12 Months',
    items: [
      { id: 'm12_1', category: 'Social', text: 'Is shy or nervous with strangers' },
      { id: 'm12_2', category: 'Social', text: 'Cries when mom or dad leaves' },
      { id: 'm12_3', category: 'Social', text: 'Has favorite things and people' },
      { id: 'm12_4', category: 'Language', text: 'Responds to simple spoken requests' },
      { id: 'm12_5', category: 'Language', text: 'Says "mama" and "dada" and exclamations like "uh-oh!"' },
      { id: 'm12_6', category: 'Cognitive', text: 'Explores things in different ways (shaking, banging, throwing)' },
      { id: 'm12_7', category: 'Cognitive', text: 'Finds hidden things easily' },
      { id: 'm12_8', category: 'Movement', text: 'Gets to a sitting position without help' },
      { id: 'm12_9', category: 'Movement', text: 'Pulls up to stand, walks holding on to furniture' },
      { id: 'm12_10', category: 'Movement', text: 'May take a few steps without holding on' }
    ]
  },
  {
    ageMonths: 15,
    label: '15 Months',
    items: [
      { id: 'm15_1', category: 'Social', text: 'Copies other children' },
      { id: 'm15_2', category: 'Social', text: 'Shows you an object they like' },
      { id: 'm15_3', category: 'Social', text: 'Claps when excited' },
      { id: 'm15_4', category: 'Language', text: 'Tries to say one or two words besides "mama" or "dada"' },
      { id: 'm15_5', category: 'Language', text: 'Looks at a familiar object when you name it' },
      { id: 'm15_6', category: 'Cognitive', text: 'Follows one-step verbal commands (e.g., "sit down")' },
      { id: 'm15_7', category: 'Movement', text: 'Takes a few steps on their own' },
      { id: 'm15_8', category: 'Movement', text: 'Uses fingers to feed self' }
    ]
  },
  {
    ageMonths: 18,
    label: '18 Months',
    items: [
      { id: 'm18_1', category: 'Social', text: 'Likes to hand things to others as play' },
      { id: 'm18_2', category: 'Social', text: 'May have temper tantrums' },
      { id: 'm18_3', category: 'Social', text: 'May be afraid of strangers' },
      { id: 'm18_4', category: 'Language', text: 'Says several single words' },
      { id: 'm18_5', category: 'Language', text: 'Says and shakes head "no"' },
      { id: 'm18_6', category: 'Language', text: 'Points to show someone what they want' },
      { id: 'm18_7', category: 'Cognitive', text: 'Knows what ordinary things are for (phone, brush, spoon)' },
      { id: 'm18_8', category: 'Cognitive', text: 'Points to get the attention of others' },
      { id: 'm18_9', category: 'Movement', text: 'Walks alone' },
      { id: 'm18_10', category: 'Movement', text: 'May walk up steps and run' },
      { id: 'm18_11', category: 'Movement', text: 'Drinks from a cup, eats with a spoon' }
    ]
  },
  {
    ageMonths: 24,
    label: '24 Months',
    items: [
      { id: 'm24_1', category: 'Social', text: 'Copies others, especially adults and older children' },
      { id: 'm24_2', category: 'Social', text: 'Gets excited when with other children' },
      { id: 'm24_3', category: 'Social', text: 'Shows more and more independence' },
      { id: 'm24_4', category: 'Language', text: 'Points to things in a book' },
      { id: 'm24_5', category: 'Language', text: 'Says sentences with 2 to 4 words' },
      { id: 'm24_6', category: 'Language', text: 'Follows simple instructions' },
      { id: 'm24_7', category: 'Cognitive', text: 'Finds things even when hidden under 2 or 3 covers' },
      { id: 'm24_8', category: 'Cognitive', text: 'Begins to sort shapes and colors' },
      { id: 'm24_9', category: 'Cognitive', text: 'Plays simple make-believe games' },
      { id: 'm24_10', category: 'Movement', text: 'Stands on tiptoe' },
      { id: 'm24_11', category: 'Movement', text: 'Kicks a ball' },
      { id: 'm24_12', category: 'Movement', text: 'Begins to run' },
      { id: 'm24_13', category: 'Movement', text: 'Climbs onto and down from furniture without help' }
    ]
  }
];
