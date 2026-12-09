(function () {
  var START_YEAR = 527;
  var METERS = ["treasury", "army", "church", "people"];
  var TAXES = {
    low: { label: "Low", effects: { treasury: -8, army: 0, church: 0, people: 8 } },
    normal: { label: "Normal", effects: { treasury: 0, army: 0, church: 0, people: 0 } },
    high: { label: "High", effects: { treasury: 16, army: 0, church: 0, people: -8 } }
  };
  var FOCUSES = {
    army: { label: "Army", effects: { treasury: -8, army: 8, church: 0, people: 0 } },
    church: { label: "Church", effects: { treasury: -8, army: 0, church: 8, people: 0 } },
    people: { label: "Public works", effects: { treasury: -8, army: 0, church: 0, people: 8 } },
    save: { label: "Save", effects: { treasury: 8, army: 0, church: 0, people: 0 } }
  };
  var METER_LABELS = {
    treasury: "Treasury",
    army: "Army",
    church: "Church",
    people: "People"
  };
  var PROJECTS = [
    { id: "walls", name: "Walls of Constantinople", cost: 16, years: 3, meter: "army", bonus: 8, blurb: "Repair the land walls." },
    { id: "monastery", name: "A monastery", cost: 12, years: 3, meter: "church", bonus: 8, blurb: "Found a house of prayer." },
    { id: "cistern", name: "A great cistern", cost: 12, years: 3, meter: "people", bonus: 8, blurb: "Store water for a siege." },
    { id: "xenon", name: "A xenon", cost: 8, years: 3, meter: "people", bonus: 8, blurb: "Build a hospital for the poor." }
  ];
  var ENDINGS = {
    treasury: {
      empty: {
        title: "Bankruptcy",
        text: "The treasury is empty; the court hands the crown to a richer man."
      },
      full: {
        title: "The Miser",
        text: "You hoard gold while the empire starves; the people rise."
      }
    },
    army: {
      empty: {
        title: "No Swords Left",
        text: "A usurper walks into the palace unopposed."
      },
      full: {
        title: "The Generals Rule",
        text: "The army that loves you decides it no longer needs you."
      }
    },
    church: {
      empty: {
        title: "Excommunicated",
        text: "The Patriarch declares you unfit; the people abandon you."
      },
      full: {
        title: "The Patriarch Rules",
        text: "The church grows so strong the emperor becomes its servant."
      }
    },
    people: {
      empty: {
        title: "The Mob",
        text: "The capital rises; the palace burns."
      },
      full: {
        title: "The Mob Rules",
        text: "The crowd that adored you now rules in your name, and you are no longer needed."
      }
    }
  };
  var PORTRAITS = {
    "General Nikephoros": { initials: "GN", shape: "shield", color: "#5B1A5E" },
    "Prefect of the City": { initials: "PC", shape: "circle", color: "#1E3A5F" },
    "A bishop": { initials: "B", shape: "diamond", color: "#5B1A5E" },
    "The Harbourmaster": { initials: "H", shape: "circle", color: "#1A4A6A" },
    "The Imperial Architect": { initials: "IA", shape: "square", color: "#6B4A1B" },
    "Your generals": { initials: "YG", shape: "shield", color: "#3E2A5C" },
    "Master of the Mint": { initials: "MM", shape: "square", color: "#6B4A1B" },
    "A border commander": { initials: "BC", shape: "shield", color: "#1E3A5F" },
    "The Patriarch": { initials: "P", shape: "diamond", color: "#5B1A5E" },
    "A Hunnic captain": { initials: "HC", shape: "circle", color: "#3E2A5C" }
  };

  var app = document.getElementById("app");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var state = {};
  var drag = null;
  var timer = 0;
  var presented = true;

  function esc(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function shuffle(list, avoidId) {
    var deck = list.slice();
    var i;
    for (i = deck.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = deck[i];
      deck[i] = deck[j];
      deck[j] = tmp;
    }
    if (avoidId && deck.length > 1 && deck[deck.length - 1].id === avoidId) {
      var swap = deck[0];
      deck[0] = deck[deck.length - 1];
      deck[deck.length - 1] = swap;
    }
    return deck;
  }

  function drawNext() {
    var avoid = state.card ? state.card.id : null;
    if (state.deck.length === 0) state.deck = shuffle(window.CARDS, avoid);
    state.card = state.deck.pop();
  }

  function startGame() {
    stopRace();
    window.clearTimeout(timer);
    drag = null;
    presented = true;
    state = {
      meters: { treasury: 50, army: 50, church: 50, people: 50 },
      yearsRuled: 0,
      deck: shuffle(window.CARDS, null),
      card: null,
      phase: "play",
      side: null,
      ending: null,
      locked: false,
      seasonTax: null,
      seasonFocus: null,
      seasonResult: null,
      works: [],
      built: [],
      buildNotice: ""
    };
    state.card = state.deck.pop();
    render();
  }

  function endingFor(effects) {
    var best = null;
    METERS.forEach(function (key) {
      var raw = state.meters[key] + effects[key];
      var dir = null;
      var over = 0;
      if (raw <= 0) {
        dir = "empty";
        over = -raw;
      } else if (raw >= 100) {
        dir = "full";
        over = raw - 100;
      }
      if (!dir) return;
      if (!best || over > best.over) best = { key: key, dir: dir, over: over };
    });
    if (!best) return null;
    var found = ENDINGS[best.key][best.dir];
    return { meter: best.key, title: found.title, text: found.text };
  }

  function resolve(side) {
    var effects = state.card[side].effects;
    var meters = {};
    METERS.forEach(function (key) {
      var raw = state.meters[key] + effects[key];
      meters[key] = Math.max(0, Math.min(100, raw));
    });
    return { side: side, meters: meters, ending: endingFor(effects) };
  }

  function present(result) {
    if (presented) return;
    presented = true;
    state.meters = result.meters;
    state.ending = result.ending;
    state.side = result.side;
    state.locked = false;
    if (state.card.note) {
      state.phase = "note";
    } else {
      state.yearsRuled += 1;
      if (state.ending) state.phase = "end";
      else {
        drawNext();
        state.phase = "play";
      }
    }
    render();
  }

  function choose(side) {
    if (state.phase !== "play" || state.locked) return;
    if (!state.card || !state.card[side]) return;
    state.locked = true;
    presented = false;
    drag = null;
    var cardEl = app.querySelector(".card");
    if (cardEl && cardEl.style.transform.indexOf("130%") === -1) {
      cardEl.style.transform = side === "left"
        ? "translateX(-130%) rotate(-10deg)"
        : "translateX(130%) rotate(10deg)";
    }
    clearArmed();
    var result = resolve(side);
    window.clearTimeout(timer);
    timer = window.setTimeout(function () {
      present(result);
    }, reduceMotion ? 0 : 180);
  }

  function continueFromNote() {
    if (state.phase !== "note") return;
    state.yearsRuled += 1;
    state.didSeason = false;
    state.didMap = false;
    state.didRace = false;
    state.didBuild = false;
    state.didPlot = false;
    state.buildNotice = "";
    if (!state.ending) advanceWorks();
    nextInterlude();
    render();
  }

  function nextInterlude() {
    if (state.ending) {
      state.phase = "end";
      return;
    }
    if (state.yearsRuled % 3 === 0 && !state.didSeason) {
      state.didSeason = true;
      state.phase = "season";
      state.seasonTax = null;
      state.seasonFocus = null;
      state.seasonResult = null;
      return;
    }
    if (state.yearsRuled % 4 === 0 && !state.didMap) {
      state.didMap = true;
      openMap();
      return;
    }
    if ((state.yearsRuled === 2 || state.yearsRuled % 5 === 0) && !state.didRace) {
      state.didRace = true;
      openRace();
      return;
    }
    if (state.yearsRuled % 6 === 0 && !state.didBuild && availableProjects().length) {
      state.didBuild = true;
      openBuild();
      return;
    }
    if (state.yearsRuled % 7 === 0 && !state.didPlot) {
      state.didPlot = true;
      openPlot();
      return;
    }
    drawNext();
    state.phase = "play";
  }

  function seasonEffects() {
    var tax = TAXES[state.seasonTax].effects;
    var focus = FOCUSES[state.seasonFocus].effects;
    var effects = {};
    METERS.forEach(function (key) {
      effects[key] = tax[key] + focus[key];
    });
    return effects;
  }

  function seasonLine(effects) {
    var focusBit = state.seasonFocus === "save"
      ? "saved to the treasury"
      : "spent on " + (state.seasonFocus === "people" ? "public works" : "the " + state.seasonFocus);
    var parts = METERS.filter(function (key) {
      return effects[key] !== 0;
    }).map(function (key) {
      var amount = effects[key];
      var shown = amount > 0 ? "+" + amount : "−" + Math.abs(amount);
      return METER_LABELS[key] + " " + shown;
    });
    return TAXES[state.seasonTax].label + " tax, " + focusBit + ". " + parts.join(", ") + ".";
  }

  function applySeason() {
    if (state.phase !== "season" || state.seasonResult) return;
    if (!state.seasonTax || !state.seasonFocus) return;
    var effects = seasonEffects();
    var meters = {};
    METERS.forEach(function (key) {
      meters[key] = Math.max(0, Math.min(100, state.meters[key] + effects[key]));
    });
    state.ending = endingFor(effects);
    state.meters = meters;
    state.seasonResult = seasonLine(effects);
    render();
  }

  function continueFromSeason() {
    if (state.phase !== "season" || !state.seasonResult) return;
    nextInterlude();
    render();
  }

  var RACE_LANES = [
    { id: "blues", name: "Blues", color: "#2E6BB5" },
    { id: "greens", name: "Greens", color: "#1D6B3A" },
    { id: "reds", name: "Reds", color: "#8C1D3A" },
    { id: "whites", name: "Whites", color: "#F4EBD4" }
  ];
  var raceFrame = 0;
  var raceWhip = null;

  function stopRace() {
    if (raceFrame) cancelAnimationFrame(raceFrame);
    raceFrame = 0;
    raceWhip = null;
  }

  function openRace() {
    stopRace();
    state.phase = "race";
    state.raceStage = "bet";
    state.raceBet = null;
    state.raceWinner = null;
    state.raceResult = null;
  }

  function laneName(id) {
    var i;
    for (i = 0; i < RACE_LANES.length; i++) {
      if (RACE_LANES[i].id === id) return RACE_LANES[i].name;
    }
    return id;
  }

  function finishRace(winner) {
    if (state.phase !== "race" || state.raceStage !== "run") return;
    stopRace();
    var won = winner === state.raceBet;
    var effects = {
      treasury: won ? 8 : 0,
      army: 0,
      church: 0,
      people: won ? 8 : -8
    };
    var meters = {};
    METERS.forEach(function (key) {
      meters[key] = Math.max(0, Math.min(100, state.meters[key] + effects[key]));
    });
    state.ending = endingFor(effects);
    state.meters = meters;
    state.raceWinner = winner;
    state.raceStage = "done";
    var delta = won ? "Treasury +8, People +8." : "People −8.";
    state.raceResult = "The " + laneName(winner) + " take the race. " + delta;
    render();
  }

  function startRaceLoop() {
    stopRace();
    var pos = { blues: 0, greens: 0, reds: 0, whites: 0 };
    var speed = { blues: 8, greens: 8, reds: 8, whites: 8 };
    var burstUntil = { blues: 0, greens: 0, reds: 0, whites: 0 };
    var whipUntil = 0;
    var cooldownUntil = 0;
    var start = performance.now();
    var last = start;

    raceWhip = function () {
      var now = performance.now();
      if (state.raceStage !== "run" || now < cooldownUntil) return;
      whipUntil = now + 400;
      cooldownUntil = now + 1400;
    };

    function frame(now) {
      if (state.phase !== "race" || state.raceStage !== "run") return;
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      var best = -1;
      var leader = "blues";
      RACE_LANES.forEach(function (lane) {
        var id = lane.id;
        if (now >= burstUntil[id]) {
          speed[id] = 5.5 + Math.random() * 5;
          burstUntil[id] = now + 1800 + Math.random() * 1600;
        }
        var velocity = speed[id];
        if (id === state.raceBet && now < whipUntil) velocity += 3;
        pos[id] += velocity * dt;
        if (pos[id] > best) {
          best = pos[id];
          leader = id;
        }
        var fill = document.querySelector('[data-lane="' + id + '"]');
        if (fill) fill.style.width = Math.max(0, Math.min(100, pos[id])) + "%";
      });
      var whipBtn = document.getElementById("whip");
      var whipNote = document.getElementById("whip-note");
      if (whipBtn) {
        var wait = cooldownUntil - now;
        whipBtn.disabled = wait > 0;
        if (whipNote) {
          whipNote.textContent = wait > 0
            ? "Whip again in " + (Math.ceil(wait / 100) / 10) + "s"
            : "Whip ready";
        }
      }
      if (best >= 100 || now - start >= 15000) {
        finishRace(leader);
        return;
      }
      raceFrame = requestAnimationFrame(frame);
    }
    raceFrame = requestAnimationFrame(frame);
  }

  function continueFromRace() {
    if (state.phase !== "race" || state.raceStage !== "done") return;
    stopRace();
    nextInterlude();
    render();
  }

  var MAP_REGIONS = [
    { id: "italy", name: "Italy", at: "in Italy", threats: ["Ostrogoths hold Italy.", "Ostrogoth bands raid the Italian cities."], note: "Belisarius took Rome from the Ostrogoths in 536." },
    { id: "africa", name: "North Africa", at: "in North Africa", threats: ["Vandals still trouble North Africa.", "Moors raid the African coast."], note: "Belisarius retook North Africa in 533." },
    { id: "egypt", name: "Egypt", at: "in Egypt", threats: ["A grain riot shakes Egypt.", "Alexandria is short of grain, and the crowd is angry."], note: "Grain ships from Egypt fed Constantinople." },
    { id: "danube", name: "the Balkans", at: "in the Balkans", threats: ["Slavs press the Danube.", "Slav raiders are across the Danube."], note: "The Danube frontier was held by farmer-soldiers in the forts." },
    { id: "persia", name: "the Persian frontier", at: "on the Persian frontier", threats: ["Persians gather on the eastern frontier.", "A Persian army watches the frontier."], note: "Rome and Persia bought peace with gold for centuries." }
  ];

  function mapRegionById(id) {
    var i;
    for (i = 0; i < MAP_REGIONS.length; i++) {
      if (MAP_REGIONS[i].id === id) return MAP_REGIONS[i];
    }
    return null;
  }

  function openMap() {
    state.phase = "map";
    state.mapStage = "choose";
    state.mapRegion = null;
    state.mapResult = null;
    state.mapNote = null;
    state.mapThreats = {};
    MAP_REGIONS.forEach(function (region) {
      state.mapThreats[region.id] = region.threats[Math.floor(Math.random() * region.threats.length)];
    });
  }

  function applyMap(action) {
    if (state.phase !== "map" || state.mapStage !== "choose" || !state.mapRegion) return;
    var region = mapRegionById(state.mapRegion);
    var effects = { treasury: -8, army: 0, church: 0, people: 0 };
    var line;
    if (action === "army") {
      if (Math.random() < 0.6) {
        effects.army = 8;
        effects.people = 8;
        line = "The army restores order " + region.at + ". Treasury −8, Army +8, People +8.";
      } else {
        effects.army = -8;
        line = "The army is beaten " + region.at + ". Treasury −8, Army −8.";
      }
    } else {
      var roll = Math.random();
      if (roll < 0.4) {
        effects.people = 8;
        line = "The envoy's gold brings quiet " + region.at + ". Treasury −8, People +8.";
      } else if (roll < 0.8) {
        effects.church = 8;
        line = "The envoy's gold brings quiet " + region.at + ". Treasury −8, Church +8.";
      } else {
        line = "The gold never arrives " + region.at + ". Treasury −8.";
      }
    }
    var meters = {};
    METERS.forEach(function (key) {
      meters[key] = Math.max(0, Math.min(100, state.meters[key] + effects[key]));
    });
    state.ending = endingFor(effects);
    state.meters = meters;
    state.mapResult = line;
    state.mapNote = region.note;
    state.mapStage = "done";
    render();
  }

  function continueFromMap() {
    if (state.phase !== "map" || state.mapStage !== "done") return;
    nextInterlude();
    render();
  }

  function mapSvg() {
    function region(id, path, label, x, y) {
      var picked = state.mapRegion === id ? " picked" : "";
      return '<g class="region' + picked + '" data-region="' + id + '">' +
        '<path d="' + path + '"/>' +
        '<text x="' + x + '" y="' + y + '" text-anchor="middle">' + label + "</text></g>";
    }
    return '<svg class="empire-map" viewBox="0 0 360 280" role="group" aria-label="Map of the empire">' +
      '<rect class="sea" width="360" height="280" rx="12"/>' +
      '<path class="land-shape" d="M 232 70 C 258 52, 300 48, 318 66 C 332 82, 326 104, 304 114 C 278 124, 250 112, 236 94 C 228 84, 226 76, 232 70 Z"/>' +
      '<path class="land-shape" d="M 300 116 C 318 122, 326 146, 316 168 C 308 184, 292 180, 290 162 C 288 142, 292 124, 300 116 Z"/>' +
      '<path class="land-shape" d="M 196 162 C 220 156, 228 166, 206 172 C 186 176, 180 166, 196 162 Z"/>' +
      '<path class="land-shape" d="M 286 148 C 304 144, 310 154, 294 158 C 278 162, 274 152, 286 148 Z"/>' +
      '<path class="land-shape" d="M 108 176 C 124 170, 132 182, 118 188 C 104 194, 96 184, 108 176 Z"/>' +
      region("italy", "M 58 40 C 86 30, 104 46, 98 66 C 92 86, 108 100, 102 122 C 98 140, 114 154, 122 168 C 114 178, 98 170, 94 156 C 90 146, 80 152, 72 166 C 62 174, 50 160, 56 142 C 62 118, 44 100, 42 78 C 40 56, 44 44, 58 40 Z", "Italy", 78, 108) +
      region("danube", "M 132 26 C 168 16, 206 22, 214 46 C 220 62, 204 76, 184 80 C 176 104, 170 132, 162 158 C 154 142, 148 112, 136 88 C 122 66, 116 42, 132 26 Z", "Balkans", 170, 58) +
      region("persia", "M 312 46 C 340 38, 352 58, 348 86 C 344 112, 326 124, 310 112 C 296 100, 294 68, 312 46 Z", "Persia", 326, 82) +
      region("egypt", "M 286 186 C 318 176, 348 188, 352 214 C 356 240, 330 258, 300 254 C 276 250, 266 222, 278 202 C 282 192, 282 188, 286 186 Z", "Egypt", 318, 222) +
      '<path class="nile" d="M 318 200 C 314 220, 308 238, 304 254" fill="none"/>' +
      region("africa", "M 22 198 C 70 182, 140 176, 200 184 C 236 190, 258 184, 270 200 C 250 218, 180 230, 90 232 C 36 234, 14 218, 18 204 C 20 198, 20 198, 22 198 Z", "Africa", 130, 212) +
      '<g class="city" aria-hidden="true">' +
      '<line x1="230" y1="36" x2="230" y2="68" />' +
      '<circle cx="230" cy="74" r="5"/>' +
      '<text class="city-label" x="230" y="28" text-anchor="middle">Constantinople</text>' +
      "</g></svg>";
  }

  function provinceButtons() {
    var provinces = [
      { id: "italy", label: "Italy" },
      { id: "danube", label: "Balkans" },
      { id: "persia", label: "Persian frontier" },
      { id: "egypt", label: "Egypt" },
      { id: "africa", label: "North Africa" }
    ];
    return '<div class="province-buttons">' + provinces.map(function (province) {
      var picked = state.mapRegion === province.id ? " picked" : "";
      return '<button type="button" class="province-btn' + picked + '" data-region="' + province.id + '">' +
        province.label + "</button>";
    }).join("") + "</div>";
  }

  function mapMarkup() {
    var region = mapRegionById(state.mapRegion);
    var body;
    var action;
    if (state.mapStage === "done") {
      body =
        '<p class="note-kicker">Empire</p>' +
        '<h2 class="note-choice">' + esc(state.mapResult) + "</h2>" +
        '<p class="season-result">' + esc(state.mapNote) + "</p>";
      action = '<button type="button" class="wide-btn" data-action="map-continue">' +
        (state.ending ? "See how the reign ends" : "Continue") + "</button>";
    } else {
      var status = region ? state.mapThreats[region.id] : "Tap a province.";
      var ready = state.mapRegion ? "" : " disabled";
      body =
        '<p class="note-kicker">Empire</p>' +
        '<h2 class="note-choice">Choose one province</h2>' +
        mapSvg() +
        provinceButtons() +
        '<p class="map-status">' + esc(status) + "</p>";
      action =
        '<div class="map-actions">' +
        '<button type="button" class="wide-btn" data-map-action="army"' + ready + ">Send army</button>" +
        '<button type="button" class="wide-btn" data-map-action="envoy"' + ready + ">Send envoy with gold</button>" +
        "</div>";
    }
    return headerMarkup() + metersMarkup() +
      '<div class="stage"><article class="card">' + body + "</article>" + action + "</div>";
  }

  function raceMarkup() {
    var body;
    var action = "";
    if (state.raceStage === "bet") {
      body =
        '<p class="note-kicker">Hippodrome</p>' +
        '<h2 class="note-choice">Back a faction</h2>' +
        '<p class="season-result">Choose the Blues or the Greens. The Reds and the Whites race as well.</p>' +
        '<div class="picks picks-2">' +
        '<button type="button" class="pick pick-blues" data-bet="blues">Blues</button>' +
        '<button type="button" class="pick pick-greens" data-bet="greens">Greens</button>' +
        "</div>";
    } else if (state.raceStage === "run") {
      var lanes = RACE_LANES.map(function (lane) {
        return '<div class="lane"><span class="lane-name">' + lane.name + "</span>" +
          '<div class="track"><div class="chariot-fill" data-lane="' + lane.id + '" style="background:' + lane.color + '"></div></div></div>';
      }).join("");
      body =
        '<p class="note-kicker">Hippodrome</p>' +
        '<h2 class="note-choice">You back the ' + esc(laneName(state.raceBet)) + "</h2>" +
        '<div class="season-body">' + lanes + "</div>";
      action =
        '<button type="button" class="wide-btn" id="whip">Whip!</button>' +
        '<p id="whip-note" class="whip-note">Whip ready</p>';
    } else {
      body =
        '<p class="note-kicker">Hippodrome</p>' +
        '<h2 class="note-choice">' + esc(state.raceResult) + "</h2>" +
        '<p class="season-result">The Nika riots of 532 began at the Hippodrome.</p>';
      action = '<button type="button" class="wide-btn" data-action="race-continue">' +
        (state.ending ? "See how the reign ends" : "Continue") + "</button>";
    }
    return headerMarkup() + metersMarkup() +
      '<div class="stage"><article class="card">' + body + "</article>" + action + "</div>";
  }

  function yearNumber() {
    return START_YEAR + state.yearsRuled;
  }

  function reignPhrase() {
    if (state.yearsRuled === 0) return "Your coronation year";
    if (state.yearsRuled === 1) return "1 year on the throne";
    return state.yearsRuled + " years on the throne";
  }

  function portraitMarkup(petitioner) {
    var info = PORTRAITS[petitioner] || { initials: "?", shape: "circle", color: "#1E3A5F" };
    var shape = "";
    if (info.shape === "shield") {
      shape = '<path d="M40 6 L70 18 V42 C70 58 40 74 40 74 C40 74 10 58 10 42 V18 Z" fill="' + info.color + '" stroke="#C9A227" stroke-width="3"/>';
    } else if (info.shape === "diamond") {
      shape = '<polygon points="40,4 74,40 40,76 6,40" fill="' + info.color + '" stroke="#C9A227" stroke-width="3"/>';
    } else if (info.shape === "square") {
      shape = '<rect x="8" y="8" width="64" height="64" rx="8" fill="' + info.color + '" stroke="#C9A227" stroke-width="3"/>';
    } else {
      shape = '<circle cx="40" cy="40" r="32" fill="' + info.color + '" stroke="#C9A227" stroke-width="3"/>';
    }
    return (
      '<svg class="portrait" viewBox="0 0 80 80" aria-hidden="true">' +
      shape +
      '<text x="40" y="42" text-anchor="middle" dominant-baseline="middle" fill="#F6F0E0" font-size="22" font-family="Georgia, serif" font-weight="700">' +
      esc(info.initials) +
      "</text></svg>"
    );
  }

  function metersMarkup() {
    return (
      '<div class="meters">' +
      METERS.map(function (key) {
        var value = state.meters[key];
        var danger = value <= 20 || value >= 80 ? " is-danger" : "";
        return (
          '<div class="meter' + danger + '" role="img" aria-label="' + METER_LABELS[key] + " " + value + '">' +
          '<span class="meter-name">' + METER_LABELS[key] + "</span>" +
          '<div class="meter-row">' +
          '<div class="meter-track"><div class="meter-fill" style="width:' + value + '%"></div></div>' +
          '<span class="meter-value">' + value + "</span>" +
          "</div></div>"
        );
      }).join("") +
      "</div>"
    );
  }

  function projectById(id) {
    var i;
    for (i = 0; i < PROJECTS.length; i++) {
      if (PROJECTS[i].id === id) return PROJECTS[i];
    }
    return null;
  }

  function projectBusy(id) {
    var i;
    if (state.built.indexOf(id) !== -1) return true;
    for (i = 0; i < state.works.length; i++) {
      if (state.works[i].id === id) return true;
    }
    return false;
  }

  function availableProjects() {
    return PROJECTS.filter(function (project) {
      return !projectBusy(project.id);
    });
  }

  function advanceWorks() {
    var still = [];
    var notes = [];
    state.works.forEach(function (work) {
      work.left -= 1;
      if (work.left > 0) {
        still.push(work);
        return;
      }
      var project = projectById(work.id);
      state.built.push(work.id);
      var effects = { treasury: 0, army: 0, church: 0, people: 0 };
      effects[project.meter] = project.bonus;
      if (!state.ending) state.ending = endingFor(effects);
      METERS.forEach(function (key) {
        state.meters[key] = Math.max(0, Math.min(100, state.meters[key] + effects[key]));
      });
      notes.push(project.name + " is finished. " + METER_LABELS[project.meter] + " +" + project.bonus + ".");
    });
    state.works = still;
    if (notes.length) state.buildNotice = notes.join(" ");
  }

  function worksMarkup() {
    if (!state.works.length && !state.built.length && !state.buildNotice) return "";
    var lines = "";
    if (state.buildNotice) lines += '<p class="works-note">' + esc(state.buildNotice) + "</p>";
    state.works.forEach(function (work) {
      var project = projectById(work.id);
      var left = work.left === 1 ? "1 year left" : work.left + " years left";
      lines += "<p>" + esc(project.name) + " — " + left + "</p>";
    });
    state.built.forEach(function (id) {
      var project = projectById(id);
      lines += "<p>" + esc(project.name) + " — stands. " + METER_LABELS[project.meter] + " +" + project.bonus + "</p>";
    });
    return '<div class="works">' + lines + "</div>";
  }

  function openBuild() {
    state.phase = "build";
    state.buildStage = "choose";
    state.buildResult = "";
  }

  function startProject(id) {
    if (state.phase !== "build" || state.buildStage !== "choose") return;
    var project = projectById(id);
    if (!project || projectBusy(id)) return;
    var effects = { treasury: -project.cost, army: 0, church: 0, people: 0 };
    var meters = {};
    METERS.forEach(function (key) {
      meters[key] = Math.max(0, Math.min(100, state.meters[key] + effects[key]));
    });
    state.ending = endingFor(effects);
    state.meters = meters;
    if (!state.ending) state.works.push({ id: id, left: project.years });
    state.buildStage = "done";
    state.buildResult = state.ending
      ? project.name + " empties the treasury. Treasury −" + project.cost + "."
      : project.name + " is begun. Treasury −" + project.cost + ". It will stand in " + project.years + " years.";
    render();
  }

  function continueFromBuild() {
    if (state.phase !== "build" || state.buildStage !== "done") return;
    nextInterlude();
    render();
  }

  function buildMarkup() {
    var body;
    var action;
    if (state.buildStage === "done") {
      body =
        '<p class="note-kicker">Works</p>' +
        '<h2 class="note-choice">' + esc(state.buildResult) + "</h2>";
      action = '<button type="button" class="wide-btn" data-action="build-continue">' +
        (state.ending ? "See how the reign ends" : "Continue") + "</button>";
    } else {
      var buttons = availableProjects().map(function (project) {
        return '<button type="button" class="wide-btn build-btn" data-build="' + project.id + '">' +
          '<span class="build-name">' + esc(project.name) + "</span>" +
          '<span class="build-meta">' + esc(project.blurb) + " " + project.cost + " treasury · " + project.years + " years · then " + METER_LABELS[project.meter] + " +" + project.bonus + "</span>" +
          "</button>";
      }).join("");
      body =
        '<p class="note-kicker">Works</p>' +
        '<h2 class="note-choice">Choose a building</h2>' +
        '<p class="season-result">The work takes three years. The bonus lasts once it stands.</p>';
      action = '<div class="build-actions">' + buttons + "</div>";
    }
    return headerMarkup() + metersMarkup() +
      '<div class="stage"><article class="card">' + body + "</article>" + action + "</div>";
  }

  function headerMarkup() {
    return (
      '<header class="top">' +
      '<img class="emperor-img" src="img/emperor.jpg" alt="The Emperor">' +
      '<h1 class="game-title">The Emperor of Byzantium</h1>' +
      '<p class="emperor-name">Justinian</p>' +
      '<p class="yearline">Year ' + yearNumber() + " · " + esc(reignPhrase()) + "</p>" +
      worksMarkup() +
      "</header>"
    );
  }

  function playMarkup() {
    var card = state.card;
    return (
      headerMarkup() +
      metersMarkup() +
      '<div class="stage">' +
      '<article class="card" data-card-id="' + esc(card.id) + '">' +
      (card.id ? '<img class="portrait-img" src="img/card-' + esc(card.id) + '.jpg" alt="' + esc(card.petitioner) + '">' : portraitMarkup(card.petitioner)) +
      '<h2 class="petitioner">' + esc(card.petitioner) + "</h2>" +
      '<p class="dilemma">' + esc(card.text) + "</p>" +
      "</article>" +
      '<div class="choices">' +
      '<button type="button" class="choice choice-left" data-choice="left">' +
      '<svg class="choice-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="#C9A227" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '<span class="choice-label">' + esc(card.left.label) + "</span>" +
      "</button>" +
      '<button type="button" class="choice choice-right" data-choice="right">' +
      '<svg class="choice-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5 L16 12 L9 19" fill="none" stroke="#C9A227" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '<span class="choice-label">' + esc(card.right.label) + "</span>" +
      "</button>" +
      "</div>" +
      '<p class="hint">Swipe, tap, or press an arrow key.</p>' +
      "</div>"
    );
  }

  function noteMarkup() {
    var card = state.card;
    var choice = card[state.side];
    var rows = METERS.filter(function (key) {
      return choice.effects[key] !== 0;
    }).map(function (key) {
      var amount = choice.effects[key];
      var cls = amount > 0 ? "delta-up" : "delta-down";
      var shown = amount > 0 ? "+" + amount : "−" + Math.abs(amount);
      return "<li><span>" + METER_LABELS[key] + '</span><span class="' + cls + '">' + shown + "</span></li>";
    }).join("");

    return (
      headerMarkup() +
      metersMarkup() +
      '<div class="stage">' +
      '<article class="card note-card">' +
      '<p class="note-kicker">You chose</p>' +
      '<h2 class="note-choice">' + esc(choice.label) + "</h2>" +
      '<ul class="deltas">' + rows + "</ul>" +
      '<p class="note-text">' + esc(card.note) + "</p>" +
      "</article>" +
      '<button type="button" class="wide-btn" data-action="continue">' +
      (state.ending ? "See how the reign ends" : "Continue") +
      "</button>" +
      "</div>"
    );
  }

  function endMarkup() {
    var endYear = START_YEAR + state.yearsRuled - 1;
    var span = state.yearsRuled <= 1 ? String(START_YEAR) : START_YEAR + "–" + endYear;
    var ruled = state.yearsRuled === 1 ? "1 year ruled" : state.yearsRuled + " years ruled";
    return (
      '<section class="ending">' +
      '<p class="eyebrow">The reign is over</p>' +
      '<p class="score">' + esc(ruled) + "</p>" +
      '<p class="span">' + esc(span) + "</p>" +
      '<h1 class="ending-title">' + esc(state.ending.title) + "</h1>" +
      '<p class="ending-text">' + esc(state.ending.text) + "</p>" +
      metersMarkup() +
      worksMarkup() +
      '<button type="button" class="wide-btn" data-action="again">Play Again</button>' +
      "</section>"
    );
  }

  function pickButtons(group, selected, attr) {
    return Object.keys(group).map(function (id) {
      var picked = selected === id ? " picked" : "";
      return '<button type="button" class="pick' + picked + '" data-' + attr + '="' + id + '">' +
        esc(group[id].label) + "</button>";
    }).join("");
  }

  function seasonMarkup() {
    var body;
    var action;
    if (state.seasonResult) {
      body = '<p class="note-kicker">Season</p><p class="season-result">' + esc(state.seasonResult) + "</p>";
      action = '<button type="button" class="wide-btn" data-action="season-continue">' +
        (state.ending ? "See how the reign ends" : "Continue") + "</button>";
    } else {
      body =
        '<p class="note-kicker">Season</p>' +
        '<h2 class="note-choice">Set the tax and the spending</h2>' +
        '<div class="season-body">' +
        '<p class="season-label">Tax</p>' +
        '<div class="picks picks-3">' + pickButtons(TAXES, state.seasonTax, "tax") + "</div>" +
        '<p class="season-label">Spending</p>' +
        '<div class="picks picks-2">' + pickButtons(FOCUSES, state.seasonFocus, "focus") + "</div>" +
        "</div>";
      action = '<button type="button" class="wide-btn" data-action="season-decide"' +
        (state.seasonTax && state.seasonFocus ? "" : " disabled") + ">Decide</button>";
    }
    return headerMarkup() + metersMarkup() +
      '<div class="stage"><article class="card">' + body + "</article>" + action + "</div>";
  }

  var PLOTS = [
  {
    who: "the chamberlain Eusebios, a eunuch who keeps the palace doors,",
    rumor: "is said to sell offices after dark.",
    investigate: { chance: 0.6, good: { treasury: 8, people: 8, line: "The inquiry finds the bribes, and the court trusts you. Treasury +8, People +8." }, bad: { treasury: -8, line: "Eusebios hides the trail, and the search costs gold. Treasury −8." } },
    exile: { chance: 0.5, good: { people: 8, line: "The palace is quieter without him. People +8." }, bad: { church: -8, people: -8, line: "He was innocent, and the exile angers the Church and the people. Church −8, People −8." } },
    trust: { chance: 0.4, good: { people: 8, line: "Your trust steadies the household. People +8." }, bad: { treasury: -8, line: "He goes on selling offices. Treasury −8." } }
  },
  {
    who: "General Maurianos",
    rumor: "is rumored to sound out the tagmata for a coup.",
    investigate: { chance: 0.6, good: { army: 8, people: 8, line: "Loyal officers name the plotters. Army +8, People +8." }, bad: { army: -8, line: "The spies insult the officers. Army −8." } },
    exile: { chance: 0.4, good: { army: 8, line: "The general is sent to a monastery, and the camp settles. Army +8." }, bad: { army: -8, people: -8, line: "The army loved him. The exile looks wrongful. Army −8, People −8." } },
    trust: { chance: 0.55, good: { army: 8, line: "He swears the oath again, and the regiments cheer. Army +8." }, bad: { army: -8, treasury: -8, line: "The rumor was true. A pay chest disappears. Army −8, Treasury −8." } }
  },
  {
    who: "Lady Anthousa, a cousin in the empress's household,",
    rumor: "gathers a faction of her own in the gynaeceum.",
    investigate: { chance: 0.6, good: { church: 8, people: 8, line: "A quiet word unravels the faction. Church +8, People +8." }, bad: { people: -8, line: "The household hears of your spies and turns cold. People −8." } },
    exile: { chance: 0.45, good: { people: 8, line: "She leaves the city, and the whispering stops. People +8." }, bad: { church: -8, people: -8, line: "Exiling the empress's kinswoman angers the Church and the people. Church −8, People −8." } },
    trust: { chance: 0.5, good: { people: 8, line: "She is flattered, and the faction dissolves. People +8." }, bad: { treasury: -8, people: -8, line: "She spends your name, and the treasury feels it. Treasury −8, People −8." } }
  },
  {
    who: "the logothete Andreas",
    rumor: "is said to skim the tax before it reaches the chest.",
    investigate: { chance: 0.65, good: { treasury: 8, people: 8, line: "The missing gold is found and returned. Treasury +8, People +8." }, bad: { treasury: -8, line: "The accounts are a maze, and the clerks cost you more. Treasury −8." } },
    exile: { chance: 0.5, good: { treasury: 8, line: "A new logothete fills the chest. Treasury +8." }, bad: { church: -8, people: -8, line: "Andreas was honest. His exile shames the court. Church −8, People −8." } },
    trust: { chance: 0.4, good: { people: 8, line: "He works the harder for being trusted. People +8." }, bad: { treasury: -8, line: "The skimming goes on. Treasury −8." } }
  },
  {
    who: "the spatharios Damian, an officer of the palace guard,",
    rumor: "meets men with knives in the stables.",
    investigate: { chance: 0.6, good: { army: 8, people: 8, line: "The guard is purged of the plot, and the city sleeps. Army +8, People +8." }, bad: { army: -8, line: "The watch resents being watched. Army −8." } },
    exile: { chance: 0.55, good: { army: 8, line: "Damian is sent away, and the night watch holds. Army +8." }, bad: { church: -8, people: -8, line: "The stables were only gossip. The exile angers the people and the Church. Church −8, People −8." } },
    trust: { chance: 0.45, good: { army: 8, line: "Damian stands his next watch with pride. Army +8." }, bad: { army: -8, treasury: -8, line: "The plot was real. A gate is left open, and gold is lost. Army −8, Treasury −8." } }
  },
  {
    who: "the silentiary Niketas, who stands by the throne-room curtain,",
    rumor: "decides in secret who may speak to you.",
    investigate: { chance: 0.6, good: { people: 8, church: 8, line: "You learn who has been turned away. People +8, Church +8." }, bad: { people: -8, line: "Niketas warns his friends, and the court grows wary. People −8." } },
    exile: { chance: 0.4, good: { people: 8, line: "A new silentiary opens the curtain fairly. People +8." }, bad: { church: -8, people: -8, line: "He had only been cautious. The exile looks cruel. Church −8, People −8." } },
    trust: { chance: 0.5, good: { people: 8, line: "He uses the trust well, and petitioners are heard. People +8." }, bad: { treasury: -8, army: -8, line: "He sells the audience. Treasury −8, Army −8." } }
  }
];

function blankEffects() {
  return { treasury: 0, army: 0, church: 0, people: 0 };
}

function openPlot() {
  state.phase = "plot";
  state.plotStage = "choose";
  state.plot = PLOTS[Math.floor(Math.random() * PLOTS.length)];
  state.plotResult = "";
}

function applyPlot(kind) {
  if (state.phase !== "plot" || state.plotStage !== "choose") return;
  var response = state.plot[kind];
  var result = Math.random() < response.chance ? response.good : response.bad;
  var effects = blankEffects();
  METERS.forEach(function (key) {
    if (result[key]) effects[key] = result[key];
  });
  var meters = {};
  METERS.forEach(function (key) {
    meters[key] = Math.max(0, Math.min(100, state.meters[key] + effects[key]));
  });
  state.ending = endingFor(effects);
  state.meters = meters;
  state.plotResult = result.line;
  state.plotStage = "done";
  render();
}

function continueFromPlot() {
  if (state.phase !== "plot" || state.plotStage !== "done") return;
  nextInterlude();
  render();
}

function plotMarkup() {
  var body;
  var action;
  if (state.plotStage === "done") {
    body =
      '<p class="note-kicker">Intrigue</p>' +
      '<h2 class="note-choice">' + esc(state.plotResult) + "</h2>";
    action = '<button type="button" class="wide-btn" data-action="plot-continue">' +
      (state.ending ? "See how the reign ends" : "Continue") + "</button>";
  } else {
    body =
      '<p class="note-kicker">Intrigue</p>' +
      '<h2 class="note-choice">A whisper at court</h2>' +
      '<p class="season-result">Word comes that ' + esc(state.plot.who) + " " + esc(state.plot.rumor) + "</p>";
    action =
      '<div class="plot-actions">' +
      '<button type="button" class="wide-btn" data-plot="investigate">Investigate quietly</button>' +
      '<button type="button" class="wide-btn" data-plot="exile">Exile the suspect</button>' +
      '<button type="button" class="wide-btn" data-plot="trust">Show trust</button>' +
      "</div>";
  }
  return headerMarkup() + metersMarkup() +
    '<div class="stage"><article class="card">' + body + "</article>" + action + "</div>";
}

function render() {
    if (state.phase === "end") app.innerHTML = endMarkup();
    else if (state.phase === "note") app.innerHTML = noteMarkup();
    else if (state.phase === "season") app.innerHTML = seasonMarkup();
    else if (state.phase === "map") app.innerHTML = mapMarkup();
    else if (state.phase === "build") app.innerHTML = buildMarkup();
    else if (state.phase === "plot") app.innerHTML = plotMarkup();
    else if (state.phase === "race") {
      app.innerHTML = raceMarkup();
      if (state.raceStage === "run") startRaceLoop();
    } else app.innerHTML = playMarkup();
  }

  function clearArmed() {
    var armed = app.querySelectorAll(".choice.armed");
    Array.prototype.forEach.call(armed, function (el) {
      el.classList.remove("armed");
    });
  }

  function setArmed(side) {
    clearArmed();
    var button = app.querySelector('[data-choice="' + side + '"]');
    if (button) button.classList.add("armed");
  }

  app.addEventListener("click", function (event) {
    var choiceBtn = event.target.closest("[data-choice]");
    if (choiceBtn) {
      choose(choiceBtn.getAttribute("data-choice"));
      return;
    }
    if (event.target.closest("[data-action='continue']")) {
      continueFromNote();
      return;
    }
    var taxBtn = event.target.closest("[data-tax]");
    if (taxBtn && state.phase === "season" && !state.seasonResult) {
      state.seasonTax = taxBtn.getAttribute("data-tax");
      render();
      return;
    }
    var focusBtn = event.target.closest("[data-focus]");
    if (focusBtn && state.phase === "season" && !state.seasonResult) {
      state.seasonFocus = focusBtn.getAttribute("data-focus");
      render();
      return;
    }
    if (event.target.closest("[data-action='season-decide']")) {
      applySeason();
      return;
    }
    if (event.target.closest("[data-action='season-continue']")) {
      continueFromSeason();
      return;
    }
    var betBtn = event.target.closest("[data-bet]");
    if (betBtn && state.phase === "race" && state.raceStage === "bet") {
      state.raceBet = betBtn.getAttribute("data-bet");
      state.raceStage = "run";
      render();
      return;
    }
    if (event.target.closest("#whip")) {
      if (raceWhip) raceWhip();
      return;
    }
    if (event.target.closest("[data-action='race-continue']")) {
      continueFromRace();
      return;
    }
    var regionBtn = event.target.closest("[data-region]");
    if (regionBtn && state.phase === "map" && state.mapStage === "choose") {
      state.mapRegion = regionBtn.getAttribute("data-region");
      render();
      return;
    }
    var mapAction = event.target.closest("[data-map-action]");
    if (mapAction && state.phase === "map" && state.mapStage === "choose") {
      applyMap(mapAction.getAttribute("data-map-action"));
      return;
    }
    if (event.target.closest("[data-action='map-continue']")) {
      continueFromMap();
      return;
    }
    var buildBtn = event.target.closest("[data-build]");
    if (buildBtn && state.phase === "build" && state.buildStage === "choose") {
      startProject(buildBtn.getAttribute("data-build"));
      return;
    }
    if (event.target.closest("[data-action='build-continue']")) {
      continueFromBuild();
      return;
    }
    var plotBtn = event.target.closest("[data-plot]");
    if (plotBtn && state.phase === "plot" && state.plotStage === "choose") {
      applyPlot(plotBtn.getAttribute("data-plot"));
      return;
    }
    if (event.target.closest("[data-action='plot-continue']")) {
      continueFromPlot();
      return;
    }
    if (event.target.closest("[data-action='again']")) startGame();
  });

  app.addEventListener("pointerdown", function (event) {
    if (state.phase !== "play" || state.locked) return;
    if (event.button !== undefined && event.button !== 0) return;
    if (event.target.closest("button") || event.target.closest("[data-region]") || event.target.closest(".empire-map")) return;
    var card = event.target.closest(".card");
    if (!card) return;
    drag = {
      card: card,
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      dx: 0,
      horizontal: null
    };
  });

  app.addEventListener("pointermove", function (event) {
    if (!drag || event.pointerId !== drag.id) return;
    var dx = event.clientX - drag.x;
    var dy = event.clientY - drag.y;
    if (drag.horizontal === null) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      drag.horizontal = Math.abs(dx) > Math.abs(dy);
      if (drag.horizontal) {
        drag.card.classList.add("is-dragging");
        if (drag.card.setPointerCapture) drag.card.setPointerCapture(event.pointerId);
      }
    }
    if (!drag.horizontal) return;
    drag.dx = dx;
    var rot = Math.max(-8, Math.min(8, dx / 24));
    drag.card.style.transform = "translateX(" + dx + "px) rotate(" + rot + "deg)";
    if (dx <= -24) setArmed("left");
    else if (dx >= 24) setArmed("right");
    else clearArmed();
  });

  function endDrag(event) {
    if (!drag || (event && event.pointerId !== drag.id)) return;
    var dx = drag.dx;
    var card = drag.card;
    var horizontal = drag.horizontal;
    drag = null;
    card.classList.remove("is-dragging");
    clearArmed();
    if (horizontal && dx <= -72) {
      card.style.transform = "translateX(-130%) rotate(-10deg)";
      choose("left");
      return;
    }
    if (horizontal && dx >= 72) {
      card.style.transform = "translateX(130%) rotate(10deg)";
      choose("right");
      return;
    }
    card.style.transform = "";
  }

  app.addEventListener("pointerup", endDrag);
  app.addEventListener("pointercancel", endDrag);

  document.addEventListener("keydown", function (event) {
    if (state.phase === "play") {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        choose("left");
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        choose("right");
      }
      return;
    }
    if (state.phase === "note" && (event.key === "Enter" || event.key === " " || event.key === "ArrowRight" || event.key === "ArrowLeft")) {
      event.preventDefault();
      continueFromNote();
      return;
    }
    if (state.phase === "season" && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      if (state.seasonResult) continueFromSeason();
      else applySeason();
      return;
    }
    if (state.phase === "race") {
      if (state.raceStage === "run" && (event.key === " " || event.key === "Enter")) {
        event.preventDefault();
        if (raceWhip) raceWhip();
      } else if (state.raceStage === "done" && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        continueFromRace();
      }
      return;
    }
    if (state.phase === "plot" && state.plotStage === "done" && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      continueFromPlot();
      return;
    }
    if (state.phase === "build" && state.buildStage === "done" && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      continueFromBuild();
      return;
    }
    if (state.phase === "map" && state.mapStage === "done" && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      continueFromMap();
      return;
    }
    if (state.phase === "end" && event.key === "Enter") {
      event.preventDefault();
      startGame();
    }
  });

  if (!window.CARDS || !window.CARDS.length) {
    app.innerHTML = '<p class="boot">The decision cards did not load.</p>';
    return;
  }

  startGame();
})();
