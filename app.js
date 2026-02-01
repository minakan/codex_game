const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;

const SAVE_KEY = "orbital-salvage-save";

const UPGRADES = [
  {
    id: "fireRate",
    name: "Rapid Cannons",
    desc: "Increase rate of fire by 0.7 shots/sec.",
    baseCost: 120,
    scale: 1.45,
    max: 8,
  },
  {
    id: "damage",
    name: "Gauss Slugs",
    desc: "Boost projectile damage by +4.",
    baseCost: 160,
    scale: 1.5,
    max: 8,
  },
  {
    id: "hull",
    name: "Reinforced Hull",
    desc: "Increase hull integrity by +18.",
    baseCost: 200,
    scale: 1.55,
    max: 6,
  },
  {
    id: "shield",
    name: "Shield Emitter",
    desc: "Adds 18 shield and +0.6 regen/sec.",
    baseCost: 260,
    scale: 1.6,
    max: 6,
  },
  {
    id: "targeting",
    name: "Targeting AI",
    desc: "Raise critical hit chance by +2%.",
    baseCost: 220,
    scale: 1.5,
    max: 6,
  },
  {
    id: "bounty",
    name: "Bounty Scanner",
    desc: "Increase credits per meteor by +12%.",
    baseCost: 180,
    scale: 1.5,
    max: 10,
  },
  {
    id: "thrusters",
    name: "Vector Thrusters",
    desc: "Increase ship speed by +30.",
    baseCost: 150,
    scale: 1.45,
    max: 6,
  },
];

const SKILLS = [
  {
    id: "overdrive",
    name: "Overdrive Burst",
    type: "active",
    key: "1",
    max: 3,
    unlockLevel: 1,
    desc: "Temporarily boosts fire rate, damage, and shot speed.",
  },
  {
    id: "shieldPulse",
    name: "Shield Pulse",
    type: "active",
    key: "2",
    max: 3,
    unlockLevel: 2,
    desc: "Instantly restores hull and shields.",
  },
  {
    id: "gravityWell",
    name: "Gravity Well",
    type: "active",
    key: "3",
    max: 3,
    unlockLevel: 3,
    desc: "Slows all meteors for a short time.",
  },
  {
    id: "turret",
    name: "Auto Drone Bay",
    type: "passive",
    max: 5,
    unlockLevel: 2,
    desc: "Auto-fire drones. Upgrades increase drone count, damage, and fire rate.",
  },
  {
    id: "salvage",
    name: "Salvage Protocol",
    type: "passive",
    max: 5,
    unlockLevel: 2,
    desc: "Boost credits and XP from destroyed meteors.",
  },
  {
    id: "adaptive",
    name: "Adaptive Plating",
    type: "passive",
    max: 5,
    unlockLevel: 2,
    desc: "Reduce incoming damage from impacts.",
  },
  {
    id: "critMastery",
    name: "Critical Mastery",
    type: "passive",
    max: 5,
    unlockLevel: 3,
    desc: "Increase critical hit chance and damage.",
  },
  {
    id: "engineTuning",
    name: "Engine Tuning",
    type: "passive",
    max: 5,
    unlockLevel: 1,
    desc: "Increase ship and projectile speed.",
  },
];

const baseStats = {
  maxHull: 100,
  maxShield: 0,
  shieldRegen: 0,
  damage: 10,
  fireRate: 4,
  shotSpeed: 650,
  critChance: 0.05,
  critMultiplier: 2,
  bounty: 1,
  moveSpeed: 320,
};

const defaultState = {
  credits: 0,
  highScore: 0,
  shipLevel: 1,
  shipXp: 0,
  skillPoints: 1,
  lastDaily: null,
  upgrades: {
    fireRate: 0,
    damage: 0,
    hull: 0,
    shield: 0,
    targeting: 0,
    bounty: 0,
    thrusters: 0,
  },
  skills: {
    overdrive: 0,
    shieldPulse: 0,
    gravityWell: 0,
    turret: 0,
    salvage: 0,
    adaptive: 0,
    critMastery: 0,
    engineTuning: 0,
  },
};

const state = loadState();

const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");

const dom = {
  overlay: document.querySelector("#overlay"),
  startBtn: document.querySelector("#start-btn"),
  resumeBtn: document.querySelector("#resume-btn"),
  restartBtn: document.querySelector("#restart-btn"),
  fleetStatus: document.querySelector("#fleet-status"),
  hudScore: document.querySelector("#hud-score"),
  hudWave: document.querySelector("#hud-wave"),
  hudHull: document.querySelector("#hud-hull"),
  hudShield: document.querySelector("#hud-shield"),
  credits: document.querySelector("#credits"),
  highScore: document.querySelector("#high-score"),
  bounty: document.querySelector("#bounty"),
  shipLevel: document.querySelector("#ship-level"),
  skillPoints: document.querySelector("#skill-points"),
  xpFill: document.querySelector("#xp-fill"),
  xpMeta: document.querySelector("#xp-meta"),
  runTime: document.querySelector("#run-time"),
  runKills: document.querySelector("#run-kills"),
  critRate: document.querySelector("#crit-rate"),
  dailyBtn: document.querySelector("#daily-btn"),
  dailyMeta: document.querySelector("#daily-meta"),
  upgradeList: document.querySelector("#upgrade-list"),
  skillList: document.querySelector("#skill-list"),
};

const input = {
  left: false,
  right: false,
  fireHeld: false,
  pointerActive: false,
  pointerX: GAME_WIDTH / 2,
};

let gameState = "idle";
let lastTime = 0;
let fireCooldown = 0;
let spawnCooldown = 0;
let saveTimer = 0;
let saveDirty = false;
let uiTimer = 0;

const ship = {
  x: GAME_WIDTH / 2,
  y: GAME_HEIGHT - 55,
  radius: 18,
  hull: baseStats.maxHull,
  shield: 0,
};

let shipStats = computeShipStats();
let currentStats = { ...shipStats };

const bullets = [];
const meteors = [];
const particles = [];
const stars = createStars(70);

const run = {
  score: 0,
  kills: 0,
  time: 0,
  wave: 1,
  lastHit: -999,
};

const upgradeElements = new Map();
const skillElements = new Map();

const skillRuntime = {
  cooldowns: {},
  active: {},
  turretFire: 0,
};

buildUpgradeList();
buildSkillList();
refreshShipStats();
updateUI(true);
updateDailyUI();
updateOverlay();
resizeCanvas();
requestAnimationFrame(loop);

window.addEventListener("resize", resizeCanvas);

window.addEventListener("keydown", (event) => {
  if (event.code === "ArrowLeft" || event.code === "KeyA") {
    input.left = true;
  }
  if (event.code === "ArrowRight" || event.code === "KeyD") {
    input.right = true;
  }
  if (event.code === "Space") {
    event.preventDefault();
    input.fireHeld = true;
  }
  if (event.code === "Digit1" || event.code === "Numpad1") {
    activateSkill("overdrive");
  }
  if (event.code === "Digit2" || event.code === "Numpad2") {
    activateSkill("shieldPulse");
  }
  if (event.code === "Digit3" || event.code === "Numpad3") {
    activateSkill("gravityWell");
  }
  if (event.code === "KeyP") {
    if (gameState === "running") {
      pauseRun();
    } else if (gameState === "paused") {
      resumeRun();
    }
  }
});

window.addEventListener("keyup", (event) => {
  if (event.code === "ArrowLeft" || event.code === "KeyA") {
    input.left = false;
  }
  if (event.code === "ArrowRight" || event.code === "KeyD") {
    input.right = false;
  }
  if (event.code === "Space") {
    input.fireHeld = false;
  }
});

canvas.addEventListener("pointerdown", (event) => {
  const pos = screenToWorld(event.clientX, event.clientY);
  input.pointerActive = true;
  input.pointerX = pos.x;
  input.fireHeld = true;
  shoot();
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener("pointermove", (event) => {
  if (!input.pointerActive) {
    return;
  }
  const pos = screenToWorld(event.clientX, event.clientY);
  input.pointerX = pos.x;
});

canvas.addEventListener("pointerup", (event) => {
  input.pointerActive = false;
  input.fireHeld = false;
  canvas.releasePointerCapture(event.pointerId);
});

canvas.addEventListener("pointerleave", () => {
  input.pointerActive = false;
  input.fireHeld = false;
});

dom.startBtn.addEventListener("click", () => {
  startRun();
});

dom.resumeBtn.addEventListener("click", () => {
  resumeRun();
});

dom.restartBtn.addEventListener("click", () => {
  startRun();
});

dom.dailyBtn.addEventListener("click", () => {
  claimDaily();
});

window.addEventListener("beforeunload", () => {
  saveState();
});

function loadState() {
  try {
    const stored = localStorage.getItem(SAVE_KEY);
    if (!stored) {
      return { ...defaultState };
    }
    const parsed = JSON.parse(stored);
    return {
      ...defaultState,
      ...parsed,
      upgrades: {
        ...defaultState.upgrades,
        ...(parsed.upgrades || {}),
      },
      skills: {
        ...defaultState.skills,
        ...(parsed.skills || {}),
      },
    };
  } catch (error) {
    return { ...defaultState };
  }
}

function saveState() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (error) {
    // Ignore storage errors to keep gameplay running.
  }
}

function markDirty() {
  saveDirty = true;
}

function buildUpgradeList() {
  dom.upgradeList.innerHTML = "";
  upgradeElements.clear();

  UPGRADES.forEach((upgrade) => {
    const wrapper = document.createElement("div");
    wrapper.className = "upgrade";

    const info = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = upgrade.name;
    const desc = document.createElement("p");
    desc.textContent = upgrade.desc;
    const meta = document.createElement("div");
    meta.className = "upgrade-meta";

    info.append(title, desc, meta);

    const action = document.createElement("div");
    const button = document.createElement("button");
    button.className = "primary";
    button.addEventListener("click", () => buyUpgrade(upgrade.id));

    action.appendChild(button);

    wrapper.append(info, action);
    dom.upgradeList.appendChild(wrapper);

    upgradeElements.set(upgrade.id, { meta, button, upgrade });
  });

  updateUpgradeUI();
}

function updateUpgradeUI() {
  UPGRADES.forEach((upgrade) => {
    const elements = upgradeElements.get(upgrade.id);
    if (!elements) {
      return;
    }
    const level = state.upgrades[upgrade.id] || 0;
    const maxed = level >= upgrade.max;
    const cost = getUpgradeCost(upgrade, level);

    elements.meta.textContent = `Level ${level} / ${upgrade.max}`;
    elements.button.textContent = maxed ? "Maxed" : `Buy ${cost}`;
    elements.button.disabled = maxed || state.credits < cost;
  });
}

function getUpgradeCost(upgrade, level) {
  return Math.round(upgrade.baseCost * Math.pow(upgrade.scale, level));
}

function buyUpgrade(id) {
  const upgrade = UPGRADES.find((item) => item.id === id);
  if (!upgrade) {
    return;
  }
  const level = state.upgrades[id] || 0;
  if (level >= upgrade.max) {
    return;
  }
  const cost = getUpgradeCost(upgrade, level);
  if (state.credits < cost) {
    return;
  }

  state.credits -= cost;
  state.upgrades[id] = level + 1;
  markDirty();
  refreshShipStats();
  updateUpgradeUI();
  updateEconomyUI();
}

function initSkillRuntime() {
  SKILLS.forEach((skill) => {
    if (skill.type === "active") {
      if (!(skill.id in skillRuntime.cooldowns)) {
        skillRuntime.cooldowns[skill.id] = 0;
      }
      if (!(skill.id in skillRuntime.active)) {
        skillRuntime.active[skill.id] = 0;
      }
    }
  });
}

function buildSkillList() {
  dom.skillList.innerHTML = "";
  skillElements.clear();
  initSkillRuntime();

  SKILLS.forEach((skill) => {
    const wrapper = document.createElement("div");
    wrapper.className = "skill";

    const info = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = skill.name;
    const desc = document.createElement("p");
    desc.textContent = skill.desc;

    const tags = document.createElement("div");
    tags.className = "skill-tags";

    const typeTag = document.createElement("span");
    typeTag.className = `skill-tag${skill.type === "passive" ? " passive" : ""}`;
    typeTag.textContent = skill.type;
    tags.appendChild(typeTag);

    if (skill.type === "active") {
      const keyTag = document.createElement("span");
      keyTag.className = "skill-tag";
      keyTag.textContent = `Key ${skill.key}`;
      tags.appendChild(keyTag);
    }

    const meta = document.createElement("div");
    meta.className = "skill-meta";
    const metaPrimary = document.createElement("div");
    const metaSecondary = document.createElement("div");
    meta.append(metaPrimary, metaSecondary);

    info.append(title, desc, tags, meta);

    const actions = document.createElement("div");
    actions.className = "skill-actions";

    const upgradeButton = document.createElement("button");
    upgradeButton.className = "primary";
    upgradeButton.addEventListener("click", () => upgradeSkill(skill.id));
    actions.appendChild(upgradeButton);

    let useButton = null;
    if (skill.type === "active") {
      useButton = document.createElement("button");
      useButton.className = "ghost";
      useButton.addEventListener("click", () => activateSkill(skill.id));
      actions.appendChild(useButton);
    }

    wrapper.append(info, actions);
    dom.skillList.appendChild(wrapper);

    skillElements.set(skill.id, {
      skill,
      metaPrimary,
      metaSecondary,
      upgradeButton,
      useButton,
    });
  });

  updateSkillUI();
}

function getSkillLevel(id) {
  return state.skills[id] || 0;
}

function upgradeSkill(id) {
  const skill = SKILLS.find((item) => item.id === id);
  if (!skill) {
    return;
  }
  const level = getSkillLevel(id);
  if (state.shipLevel < skill.unlockLevel && level === 0) {
    return;
  }
  if (level >= skill.max) {
    return;
  }
  if (state.skillPoints < 1) {
    return;
  }

  state.skillPoints -= 1;
  state.skills[id] = level + 1;
  markDirty();
  updateSkillUI();
  refreshShipStats();
}

function canUseSkill(id) {
  const skill = SKILLS.find((item) => item.id === id);
  if (!skill || skill.type !== "active") {
    return false;
  }
  if (gameState !== "running") {
    return false;
  }
  const level = getSkillLevel(id);
  if (level <= 0) {
    return false;
  }
  if ((skillRuntime.cooldowns[id] || 0) > 0) {
    return false;
  }
  if ((skillRuntime.active[id] || 0) > 0 && id !== "shieldPulse") {
    return false;
  }
  return true;
}

function activateSkill(id) {
  const skill = SKILLS.find((item) => item.id === id);
  if (!skill || skill.type !== "active") {
    return;
  }
  if (!canUseSkill(id)) {
    return;
  }
  const level = getSkillLevel(id);
  if (id === "overdrive") {
    const data = getOverdriveData(level);
    skillRuntime.active.overdrive = data.duration;
    skillRuntime.cooldowns.overdrive = data.cooldown;
  } else if (id === "shieldPulse") {
    const data = getShieldPulseData(level);
    ship.hull = Math.min(shipStats.maxHull, ship.hull + data.hullHeal);
    if (shipStats.maxShield > 0) {
      ship.shield = Math.min(shipStats.maxShield, ship.shield + data.shieldHeal);
    }
    spawnImpact(ship.x, ship.y - 12, 18);
    skillRuntime.cooldowns.shieldPulse = data.cooldown;
  } else if (id === "gravityWell") {
    const data = getGravityWellData(level);
    skillRuntime.active.gravityWell = data.duration;
    skillRuntime.cooldowns.gravityWell = data.cooldown;
  }
  updateSkillUI();
}

function updateSkillUI() {
  SKILLS.forEach((skill) => {
    const elements = skillElements.get(skill.id);
    if (!elements) {
      return;
    }
    const level = getSkillLevel(skill.id);
    const maxed = level >= skill.max;
    const locked = state.shipLevel < skill.unlockLevel && level === 0;

    if (locked) {
      elements.metaPrimary.textContent = `Unlocks at Ship Lv ${skill.unlockLevel}`;
    } else {
      elements.metaPrimary.textContent = `Level ${level} / ${skill.max}`;
    }

    if (locked) {
      elements.metaSecondary.textContent = "Locked";
    } else if (level === 0) {
      elements.metaSecondary.textContent = "Untrained";
    } else if (skill.type === "active") {
      const activeLeft = skillRuntime.active[skill.id] || 0;
      const cooldownLeft = skillRuntime.cooldowns[skill.id] || 0;
      if (activeLeft > 0) {
        elements.metaSecondary.textContent = `Active ${activeLeft.toFixed(1)}s`;
      } else if (cooldownLeft > 0) {
        elements.metaSecondary.textContent = `Cooldown ${cooldownLeft.toFixed(1)}s`;
      } else {
        elements.metaSecondary.textContent = "Ready";
      }
    } else {
      elements.metaSecondary.textContent = "Always on";
    }

    if (locked) {
      elements.upgradeButton.textContent = `Unlock at Lv ${skill.unlockLevel}`;
      elements.upgradeButton.disabled = true;
    } else if (maxed) {
      elements.upgradeButton.textContent = "Maxed";
      elements.upgradeButton.disabled = true;
    } else {
      elements.upgradeButton.textContent = level === 0 ? "Unlock (1 SP)" : "Upgrade (1 SP)";
      elements.upgradeButton.disabled = state.skillPoints < 1;
    }

    if (elements.useButton) {
      const activeLeft = skillRuntime.active[skill.id] || 0;
      const cooldownLeft = skillRuntime.cooldowns[skill.id] || 0;
      if (locked) {
        elements.useButton.textContent = "Locked";
      } else if (level === 0) {
        elements.useButton.textContent = "Learn";
      } else if (activeLeft > 0) {
        elements.useButton.textContent = "Active";
      } else if (cooldownLeft > 0) {
        elements.useButton.textContent = "Cooling";
      } else {
        elements.useButton.textContent = "Use";
      }
      elements.useButton.disabled = !canUseSkill(skill.id);
    }
  });
}

function updateSkillTimers(delta) {
  Object.keys(skillRuntime.cooldowns).forEach((id) => {
    skillRuntime.cooldowns[id] = Math.max(0, skillRuntime.cooldowns[id] - delta);
  });
  Object.keys(skillRuntime.active).forEach((id) => {
    skillRuntime.active[id] = Math.max(0, skillRuntime.active[id] - delta);
  });
  skillRuntime.turretFire = Math.max(0, skillRuntime.turretFire - delta);
}

function updateSkillEffects() {
  const level = getSkillLevel("turret");
  if (level > 0) {
    const data = getTurretData(level);
    if (skillRuntime.turretFire <= 0) {
      fireTurretVolley(data);
      skillRuntime.turretFire = 1 / data.fireRate;
    }
  }
}

function resetSkillRuntime() {
  Object.keys(skillRuntime.cooldowns).forEach((id) => {
    skillRuntime.cooldowns[id] = 0;
  });
  Object.keys(skillRuntime.active).forEach((id) => {
    skillRuntime.active[id] = 0;
  });
  skillRuntime.turretFire = 0;
}

function fireTurretVolley(data) {
  const count = Math.max(1, data.count);
  const spacing = 18;
  const spread = (count - 1) * spacing;
  for (let i = 0; i < count; i += 1) {
    const offset = i * spacing - spread / 2;
    const originX = clamp(ship.x + offset, ship.radius, GAME_WIDTH - ship.radius);
    const originY = ship.y - ship.radius - 10;
    fireTurretShot(data, originX, originY);
  }
}

function fireTurretShot(data, originX, originY) {
  const target = findClosestMeteor();
  let angle = -Math.PI / 2;
  if (target) {
    angle = Math.atan2(target.y - originY, target.x - originX);
  }
  const speed = currentStats.shotSpeed * 0.9;
  bullets.push({
    x: originX,
    y: originY,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    radius: 3.5,
    damage: currentStats.damage * data.damageMultiplier,
    critChance: currentStats.critChance * 0.6,
    critMultiplier: currentStats.critMultiplier,
    color: "#59e1ff",
  });
}

function findClosestMeteor() {
  if (meteors.length === 0) {
    return null;
  }
  let closest = null;
  let closestDist = Infinity;
  meteors.forEach((meteor) => {
    const dx = meteor.x - ship.x;
    const dy = meteor.y - ship.y;
    const dist = dx * dx + dy * dy;
    if (dist < closestDist) {
      closestDist = dist;
      closest = meteor;
    }
  });
  return closest;
}

function computeShipStats() {
  const levelBonus = 1 + (state.shipLevel - 1) * 0.02;
  const upgrades = state.upgrades;

  const maxHull = baseStats.maxHull + upgrades.hull * 18 + (state.shipLevel - 1) * 4;
  const maxShield = baseStats.maxShield + upgrades.shield * 18;
  const shieldRegen = baseStats.shieldRegen + upgrades.shield * 0.6;
  const damage = (baseStats.damage + upgrades.damage * 4) * levelBonus;
  const fireRate = baseStats.fireRate + upgrades.fireRate * 0.7;
  const shotSpeed = baseStats.shotSpeed + upgrades.fireRate * 15;
  const critChance = baseStats.critChance + upgrades.targeting * 0.02;
  const bounty = baseStats.bounty + upgrades.bounty * 0.12 + (state.shipLevel - 1) * 0.01;
  const moveSpeed = baseStats.moveSpeed + upgrades.thrusters * 30;

  return {
    maxHull,
    maxShield,
    shieldRegen,
    damage,
    fireRate,
    shotSpeed,
    critChance,
    critMultiplier: baseStats.critMultiplier,
    bounty,
    moveSpeed,
  };
}

function updateEffectiveStats() {
  const stats = { ...shipStats };
  const skills = state.skills;

  const salvageLevel = skills.salvage || 0;
  const adaptiveLevel = skills.adaptive || 0;
  const critLevel = skills.critMastery || 0;
  const engineLevel = skills.engineTuning || 0;

  stats.bounty *= 1 + salvageLevel * 0.08;
  stats.xpMultiplier = 1 + salvageLevel * 0.06;

  stats.damageReduction = Math.min(0.4, adaptiveLevel * 0.06);

  stats.critChance += critLevel * 0.015;
  stats.critMultiplier += critLevel * 0.1;

  const engineBonus = 1 + engineLevel * 0.05;
  stats.moveSpeed *= engineBonus;
  stats.shotSpeed *= engineBonus;

  stats.meteorSlow = 0;

  const overdriveLevel = skills.overdrive || 0;
  if (overdriveLevel > 0 && (skillRuntime.active.overdrive || 0) > 0) {
    const data = getOverdriveData(overdriveLevel);
    stats.fireRate *= 1 + data.fireRateBonus;
    stats.damage *= 1 + data.damageBonus;
    stats.shotSpeed *= 1 + data.shotSpeedBonus;
  }

  const gravityLevel = skills.gravityWell || 0;
  if (gravityLevel > 0 && (skillRuntime.active.gravityWell || 0) > 0) {
    const data = getGravityWellData(gravityLevel);
    stats.meteorSlow = data.slow;
  }

  currentStats = stats;
}

function getOverdriveData(level) {
  return {
    duration: 4 + level,
    cooldown: Math.max(12, 18 - level * 1.5),
    fireRateBonus: 0.25 + level * 0.1,
    damageBonus: 0.12 + level * 0.04,
    shotSpeedBonus: 0.2 + level * 0.05,
  };
}

function getShieldPulseData(level) {
  return {
    cooldown: Math.max(14, 22 - level * 1.5),
    hullHeal: 18 + level * 8,
    shieldHeal: 24 + level * 12,
  };
}

function getGravityWellData(level) {
  return {
    duration: 4 + level,
    cooldown: Math.max(16, 26 - level * 2),
    slow: Math.min(0.6, 0.35 + level * 0.07),
  };
}

function getTurretData(level) {
  return {
    count: 1 + Math.floor((level - 1) / 2),
    fireRate: 1.4 + level * 0.4,
    damageMultiplier: 0.45 + level * 0.1,
  };
}

function refreshShipStats() {
  shipStats = computeShipStats();
  updateEffectiveStats();
  ship.hull = Math.min(ship.hull, shipStats.maxHull);
  ship.shield = Math.min(ship.shield, shipStats.maxShield);
  updateUpgradeUI();
  updateSkillUI();
  updateEconomyUI();
}

function startRun() {
  resetRun();
  gameState = "running";
  updateOverlay();
}

function resetRun() {
  bullets.length = 0;
  meteors.length = 0;
  particles.length = 0;
  run.score = 0;
  run.kills = 0;
  run.time = 0;
  run.wave = 1;
  run.lastHit = -999;

  ship.x = GAME_WIDTH / 2;
  ship.y = GAME_HEIGHT - 55;
  ship.hull = shipStats.maxHull;
  ship.shield = shipStats.maxShield;
  fireCooldown = 0;
  spawnCooldown = 1.2;
  resetSkillRuntime();
  updateEffectiveStats();
  updateUI(true);
}

function pauseRun() {
  if (gameState !== "running") {
    return;
  }
  gameState = "paused";
  updateOverlay();
}

function resumeRun() {
  if (gameState !== "paused") {
    return;
  }
  gameState = "running";
  updateOverlay();
}

function endRun() {
  gameState = "over";
  if (run.score > state.highScore) {
    state.highScore = run.score;
    markDirty();
  }
  updateUI(true);
  updateOverlay();
}

function updateOverlay() {
  dom.overlay.classList.toggle("show", gameState !== "running");
  dom.startBtn.style.display = gameState === "idle" ? "inline-flex" : "none";
  dom.resumeBtn.style.display = gameState === "paused" ? "inline-flex" : "none";
  dom.restartBtn.style.display = gameState === "over" ? "inline-flex" : "none";

  if (gameState === "running") {
    dom.fleetStatus.textContent = "Engaged";
  } else if (gameState === "paused") {
    dom.fleetStatus.textContent = "Paused";
  } else if (gameState === "over") {
    dom.fleetStatus.textContent = "Down";
  } else {
    dom.fleetStatus.textContent = "Docked";
  }
}

function loop(timestamp) {
  const delta = Math.min(0.033, (timestamp - lastTime) / 1000 || 0);
  lastTime = timestamp;

  if (gameState === "running") {
    update(delta);
  }

  render(delta);
  requestAnimationFrame(loop);
}

function update(delta) {
  run.time += delta;
  run.wave = 1 + Math.floor(run.time / 22);

  updateSkillTimers(delta);
  updateEffectiveStats();
  updateSkillEffects();

  updateShip(delta);
  updateBullets(delta);
  updateMeteors(delta);
  updateParticles(delta);
  updateStars(delta);
  handleSpawning(delta);
  handleShieldRegen(delta);

  fireCooldown = Math.max(0, fireCooldown - delta);
  if (input.fireHeld && fireCooldown <= 0) {
    shoot();
  }

  if (saveDirty) {
    saveTimer += delta;
    if (saveTimer > 3) {
      saveState();
      saveTimer = 0;
      saveDirty = false;
    }
  }

  uiTimer += delta;
  if (uiTimer >= 0.12) {
    updateUI();
    uiTimer = 0;
  }
}

function updateShip(delta) {
  if (input.pointerActive) {
    const targetX = clamp(input.pointerX, ship.radius, GAME_WIDTH - ship.radius);
    ship.x += (targetX - ship.x) * Math.min(1, delta * 8);
  } else {
    const direction = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    ship.x += direction * currentStats.moveSpeed * delta;
    ship.x = clamp(ship.x, ship.radius, GAME_WIDTH - ship.radius);
  }
}

function updateBullets(delta) {
  for (let i = bullets.length - 1; i >= 0; i -= 1) {
    const bullet = bullets[i];
    bullet.y += bullet.vy * delta;
    bullet.x += bullet.vx * delta;

    if (bullet.y < -40) {
      bullets.splice(i, 1);
      continue;
    }

    for (let j = meteors.length - 1; j >= 0; j -= 1) {
      const meteor = meteors[j];
      const dx = meteor.x - bullet.x;
      const dy = meteor.y - bullet.y;
      const dist = Math.hypot(dx, dy);
      if (dist < meteor.radius + bullet.radius) {
        const isCrit = Math.random() < bullet.critChance;
        const damage = bullet.damage * (isCrit ? bullet.critMultiplier : 1);
        meteor.hp -= damage;
        bullets.splice(i, 1);
        if (meteor.hp <= 0) {
          destroyMeteor(j, meteor);
        }
        break;
      }
    }
  }
}

function updateMeteors(delta) {
  const slowFactor = 1 - (currentStats.meteorSlow || 0);
  for (let i = meteors.length - 1; i >= 0; i -= 1) {
    const meteor = meteors[i];
    meteor.y += meteor.vy * delta * slowFactor;
    meteor.x += meteor.vx * delta * slowFactor;
    meteor.angle += meteor.spin * delta * slowFactor;

    if (meteor.y - meteor.radius > GAME_HEIGHT + 40) {
      meteors.splice(i, 1);
      applyDamage(meteor.impact);
      continue;
    }

    const dx = meteor.x - ship.x;
    const dy = meteor.y - ship.y;
    if (Math.hypot(dx, dy) < meteor.radius + ship.radius) {
      meteors.splice(i, 1);
      applyDamage(meteor.impact);
      spawnImpact(meteor.x, meteor.y, meteor.radius);
      continue;
    }
  }
}

function updateParticles(delta) {
  for (let i = particles.length - 1; i >= 0; i -= 1) {
    const particle = particles[i];
    particle.life -= delta;
    if (particle.life <= 0) {
      particles.splice(i, 1);
      continue;
    }
    particle.x += particle.vx * delta;
    particle.y += particle.vy * delta;
    particle.vx *= 0.98;
    particle.vy *= 0.98;
  }
}

function updateStars(delta) {
  stars.forEach((star) => {
    star.y += star.speed * delta;
    if (star.y > GAME_HEIGHT) {
      star.y = -5;
      star.x = Math.random() * GAME_WIDTH;
    }
  });
}

function handleSpawning(delta) {
  spawnCooldown -= delta;
  if (spawnCooldown > 0) {
    return;
  }

  const difficulty = 1 + run.wave * 0.08;
  spawnMeteor(difficulty);
  spawnCooldown = Math.max(0.35, 1.25 / difficulty + Math.random() * 0.2);
}

function spawnMeteor(difficulty) {
  const radius = randRange(14, 30 + run.wave * 1.4);
  const hp = radius * 2.1;
  const speed = randRange(60, 120) + run.wave * 6;
  const drift = randRange(-30, 30) * difficulty * 0.2;

  meteors.push({
    x: randRange(40, GAME_WIDTH - 40),
    y: -radius - 10,
    vx: drift,
    vy: speed,
    radius,
    hp,
    maxHp: hp,
    impact: radius * 2.2,
    value: Math.round(radius * 4.2 + run.wave * 6),
    angle: Math.random() * Math.PI,
    spin: randRange(-1.5, 1.5),
  });
}

function destroyMeteor(index, meteor) {
  meteors.splice(index, 1);
  spawnImpact(meteor.x, meteor.y, meteor.radius);

  const reward = Math.round(meteor.value * currentStats.bounty);
  state.credits += reward;
  run.score += reward;
  run.kills += 1;

  const xpGain = Math.round(meteor.value * 0.35 * (currentStats.xpMultiplier || 1));
  gainXp(xpGain);
  markDirty();
}

function spawnImpact(x, y, radius) {
  for (let i = 0; i < 8; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = randRange(40, 140);
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: randRange(2, 4) + radius * 0.02,
      life: randRange(0.4, 0.9),
      color: Math.random() > 0.5 ? "#ffb856" : "#59e1ff",
    });
  }
}

function shoot() {
  if (gameState !== "running" || fireCooldown > 0) {
    return;
  }
  bullets.push({
    x: ship.x,
    y: ship.y - ship.radius - 6,
    vx: 0,
    vy: -currentStats.shotSpeed,
    radius: 4,
    damage: currentStats.damage,
    critChance: currentStats.critChance,
    critMultiplier: currentStats.critMultiplier,
  });

  fireCooldown = 1 / currentStats.fireRate;
}

function applyDamage(amount) {
  const reduction = currentStats.damageReduction || 0;
  let remaining = amount * (1 - reduction);
  if (ship.shield > 0) {
    const absorbed = Math.min(ship.shield, remaining);
    ship.shield -= absorbed;
    remaining -= absorbed;
  }
  if (remaining > 0) {
    ship.hull = Math.max(0, ship.hull - remaining);
  }
  run.lastHit = run.time;

  if (ship.hull <= 0) {
    endRun();
  }
}

function handleShieldRegen(delta) {
  if (currentStats.maxShield <= 0) {
    return;
  }
  if (run.time - run.lastHit < 2) {
    return;
  }
  ship.shield = Math.min(
    currentStats.maxShield,
    ship.shield + currentStats.shieldRegen * delta
  );
}

function gainXp(amount) {
  state.shipXp += amount;
  let required = xpRequired(state.shipLevel);
  while (state.shipXp >= required) {
    state.shipXp -= required;
    state.shipLevel += 1;
    state.skillPoints += 1;
    markDirty();
    required = xpRequired(state.shipLevel);
  }
  refreshShipStats();
}

function xpRequired(level) {
  return Math.round(120 + (level - 1) * 30 + level * level * 2);
}

function updateUI(force) {
  dom.hudScore.textContent = run.score.toLocaleString();
  dom.hudWave.textContent = run.wave;
  dom.hudHull.textContent = Math.ceil(ship.hull);
  dom.hudShield.textContent = Math.ceil(ship.shield);

  dom.runTime.textContent = formatTime(run.time);
  dom.runKills.textContent = run.kills.toLocaleString();
  dom.critRate.textContent = `${Math.round(currentStats.critChance * 100)}%`;

  updateEconomyUI();
}

function updateEconomyUI() {
  updateEffectiveStats();
  dom.credits.textContent = state.credits.toLocaleString();
  dom.highScore.textContent = state.highScore.toLocaleString();
  dom.shipLevel.textContent = state.shipLevel;
  dom.skillPoints.textContent = state.skillPoints;

  const required = xpRequired(state.shipLevel);
  dom.xpFill.style.width = `${Math.min(100, (state.shipXp / required) * 100)}%`;
  dom.xpMeta.textContent = `${Math.round(state.shipXp)} / ${required}`;

  const expectedBounty = Math.round(90 * currentStats.bounty);
  dom.bounty.textContent = `${expectedBounty}`;

  updateUpgradeUI();
  updateSkillUI();
  updateDailyUI();
}

function updateDailyUI() {
  const now = Date.now();
  const available = isDailyAvailable(now);
  dom.dailyBtn.disabled = !available;
  if (available) {
    dom.dailyMeta.textContent = "Available now";
  } else {
    const next = nextDailyTime(now);
    dom.dailyMeta.textContent = `Next crate in ${formatDuration((next - now) / 1000)}`;
  }
}

function isDailyAvailable(now) {
  if (!state.lastDaily) {
    return true;
  }
  return now - state.lastDaily >= 24 * 60 * 60 * 1000;
}

function nextDailyTime(now) {
  if (!state.lastDaily) {
    return now;
  }
  return state.lastDaily + 24 * 60 * 60 * 1000;
}

function claimDaily() {
  const now = Date.now();
  if (!isDailyAvailable(now)) {
    return;
  }
  const reward = 450 + state.shipLevel * 30;
  state.credits += reward;
  state.lastDaily = now;
  markDirty();
  updateEconomyUI();
}

function render(delta) {
  ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  drawBackground(delta);
  drawStars();
  drawParticles();
  drawMeteors();
  drawShip();
  drawBullets();
}

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  gradient.addColorStop(0, "#05070e");
  gradient.addColorStop(1, "#0a1424");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
}

function drawStars() {
  ctx.save();
  stars.forEach((star) => {
    ctx.globalAlpha = star.alpha;
    ctx.fillStyle = "#dbe9ff";
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawShip() {
  ctx.save();
  ctx.translate(ship.x, ship.y);

  ctx.fillStyle = "#cfe6ff";
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(18, 18);
  ctx.lineTo(0, 8);
  ctx.lineTo(-18, 18);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#0b1630";
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(8, 10);
  ctx.lineTo(-8, 10);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(89, 225, 255, 0.6)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 4, 8, 0, Math.PI * 2);
  ctx.stroke();

  if (input.left || input.right || input.pointerActive) {
    ctx.fillStyle = "rgba(255, 184, 86, 0.7)";
    ctx.beginPath();
    ctx.moveTo(-6, 20);
    ctx.lineTo(0, 32);
    ctx.lineTo(6, 20);
    ctx.closePath();
    ctx.fill();
  }

  if (currentStats.maxShield > 0) {
    ctx.strokeStyle = "rgba(89, 225, 255, 0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, ship.radius + 6, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

function drawBullets() {
  ctx.save();
  bullets.forEach((bullet) => {
    ctx.fillStyle = bullet.color || "#ffb856";
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawMeteors() {
  meteors.forEach((meteor) => {
    ctx.save();
    ctx.translate(meteor.x, meteor.y);
    ctx.rotate(meteor.angle);

    const gradient = ctx.createRadialGradient(0, 0, meteor.radius * 0.2, 0, 0, meteor.radius);
    gradient.addColorStop(0, "#6a6f7f");
    gradient.addColorStop(1, "#2c2f3d");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, meteor.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-meteor.radius * 0.4, -meteor.radius * 0.1);
    ctx.lineTo(meteor.radius * 0.2, meteor.radius * 0.3);
    ctx.stroke();

    ctx.restore();

    const healthRatio = meteor.hp / meteor.maxHp;
    if (healthRatio < 1) {
      ctx.save();
      ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
      ctx.fillRect(meteor.x - meteor.radius, meteor.y - meteor.radius - 8, meteor.radius * 2, 4);
      ctx.fillStyle = "#59e1ff";
      ctx.fillRect(
        meteor.x - meteor.radius,
        meteor.y - meteor.radius - 8,
        meteor.radius * 2 * healthRatio,
        4
      );
      ctx.restore();
    }
  });
}

function drawParticles() {
  particles.forEach((particle) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, particle.life / 0.9);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

function createStars(count) {
  return Array.from({ length: count }, () => ({
    x: Math.random() * GAME_WIDTH,
    y: Math.random() * GAME_HEIGHT,
    size: Math.random() * 1.8 + 0.4,
    speed: Math.random() * 30 + 10,
    alpha: Math.random() * 0.6 + 0.3,
  }));
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;

  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);

  const scaleX = canvas.width / GAME_WIDTH;
  const scaleY = canvas.height / GAME_HEIGHT;
  ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
}

function screenToWorld(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const x = ((clientX - rect.left) / rect.width) * GAME_WIDTH;
  const y = ((clientY - rect.top) / rect.height) * GAME_HEIGHT;
  return { x, y };
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function formatDuration(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  return `${hours}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function randRange(min, max) {
  return Math.random() * (max - min) + min;
}
