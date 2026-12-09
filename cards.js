// Decision cards for The Emperor of Byzantium.
// Text and choices are taken from the drafted set (cards 1, 3, 6, 8, 9,
// 10, 15, 18, 24, and 29). The draft scored meters from -2 to +2; this
// game's meters run 0–100, so each step is scaled: ±1 → ±8, ±2 → ±16.
// A meter omitted from a choice is 0.
window.CARDS = [
  {
    id: "1",
    petitioner: "General Nikephoros",
    text: "Your general returns from the eastern frontier in triumph. He asks to parade through the capital with his legions and be named Caesar.",
    left: {
      label: "Grant the triumph",
      effects: { treasury: -8, army: 16, church: 0, people: 8 }
    },
    right: {
      label: "Deny him, citing the cost",
      effects: { treasury: 8, army: -16, church: 0, people: 0 }
    },
    note: "A triumph was both honour and danger — a popular general with an army behind him was the classic route to the throne."
  },
  {
    id: "3",
    petitioner: "Prefect of the City",
    text: "Grain ships are late and bread prices in the capital have doubled. The Prefect asks for treasury funds to subsidise the dole.",
    left: {
      label: "Subsidise the bread",
      effects: { treasury: -16, army: 0, church: 0, people: 16 }
    },
    right: {
      label: "Let the market settle",
      effects: { treasury: 8, army: 0, church: 0, people: -16 }
    },
    note: "The grain dole kept Constantinople fed — and quiet. A hungry capital rioted."
  },
  {
    id: "6",
    petitioner: "A bishop",
    text: "A bishop demands you condemn the Three Chapters — writings the Monophysites hate. The churches of the east threaten schism if you refuse; Rome threatens schism if you condemn.",
    left: {
      label: "Condemn the Three Chapters",
      effects: { treasury: 0, army: 0, church: -16, people: 8 }
    },
    right: {
      label: "Refuse",
      effects: { treasury: 0, army: 0, church: 8, people: -16 }
    },
    note: "The Three Chapters controversy (543–553) split east from west; Justinian condemned the writings to win back the Monophysites — and quarrelled with the Pope over it."
  },
  {
    id: "8",
    petitioner: "The Harbourmaster",
    text: "A grain ship from Alexandria has docked with half its crew dead of a sweating sickness. The harbourmaster asks whether to quarantine it.",
    left: {
      label: "Quarantine the ship",
      effects: { treasury: -8, army: 0, church: 0, people: 16 }
    },
    right: {
      label: "Unload it — the city needs grain",
      effects: { treasury: 8, army: 0, church: 0, people: -16 }
    },
    note: "Plague reached Constantinople by sea in 542 and returned for centuries."
  },
  {
    id: "9",
    petitioner: "The Imperial Architect",
    text: "After the earthquake, the great dome of Hagia Sophia is cracked. The architect says it can be rebuilt higher and stronger — for a fortune.",
    left: {
      label: "Rebuild it grander",
      effects: { treasury: -16, army: 0, church: 16, people: 8 }
    },
    right: {
      label: "Patch it cheaply",
      effects: { treasury: 8, army: 0, church: -8, people: -8 }
    },
    note: "Hagia Sophia's dome fell in 558 and was rebuilt higher under Justinian."
  },
  {
    id: "10",
    petitioner: "Your generals",
    text: "Your generals have captured the usurper who raised a rebellion in the east. They ask what is to be done with him.",
    left: {
      label: "Execute him",
      effects: { treasury: 0, army: 8, church: -8, people: -8 }
    },
    right: {
      label: "Exile him to a monastery",
      effects: { treasury: 0, army: -8, church: 8, people: 8 }
    },
    note: "After the Nika Riot in 532, Justinian executed the would-be emperor Hypatius — and spent the rest of his reign watching for the next one."
  },
  {
    id: "15",
    petitioner: "Master of the Mint",
    text: "The Master of the Mint suggests lightening the gold nomisma — less gold per coin, more coins for the treasury. Merchants will notice.",
    left: {
      label: "Debase the coin",
      effects: { treasury: 16, army: 0, church: -8, people: -8 }
    },
    right: {
      label: "Keep the coin pure",
      effects: { treasury: -8, army: 0, church: 0, people: 8 }
    },
    note: "The nomisma was the dollar of the Middle Ages — trusted for 700 years because it was rarely debased. When emperors did debase it, trade suffered."
  },
  {
    id: "18",
    petitioner: "A border commander",
    text: "Bulgar raiders have crossed the Danube and burned three villages. The border commander asks for troops; your treasurer suggests paying them to leave.",
    left: {
      label: "Send the army",
      effects: { treasury: -8, army: -8, church: 0, people: 8 }
    },
    right: {
      label: "Pay them off",
      effects: { treasury: -16, army: 0, church: 0, people: -8 }
    },
    note: "In 559 the Kutrigur Bulgars under Zabergan raided to the very walls of Constantinople — Belisarius, recalled from retirement, drove them off."
  },
  {
    id: "24",
    petitioner: "The Patriarch",
    text: "The Patriarch has preached against your new tax, calling it a burden on the poor. The crowds loved it.",
    left: {
      label: "Silence him",
      effects: { treasury: 0, army: 0, church: -16, people: -8 }
    },
    right: {
      label: "Endure it, and quietly ease the tax",
      effects: { treasury: -8, army: 0, church: 8, people: 8 }
    },
    note: "Patriarchs deposed emperors with sermons as surely as generals did with armies."
  },
  {
    id: "29",
    petitioner: "A Hunnic captain",
    text: "A Hunnic captain offers his mounted archers — men who shoot from the saddle at full gallop. He wants a contract and gold.",
    left: {
      label: "Hire them",
      effects: { treasury: -8, army: 16, church: 0, people: 0 }
    },
    right: {
      label: "Decline",
      effects: { treasury: 8, army: -8, church: 0, people: 0 }
    },
    note: "Belisarius won his great victories with Hunnic horse archers — the composite bow, fired from horseback, was the wonder weapon of Justinian's wars."
  }
];
