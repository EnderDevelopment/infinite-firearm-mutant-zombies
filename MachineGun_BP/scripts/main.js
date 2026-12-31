import { world, system, EntityDamageCause, EntityQueryOptions } from "@minecraft/server";

const GUN_ID = "machg:machine_gun";
const SHOT_INTERVAL_TICKS = 2; // 10 shots per second (20 ticks / 2)
const RANGE = 24;
const DAMAGE = 3;

// Giant zombies that break through walls
const BREAKER_IDS = [
  "machg:giant_zombie_small",
  "machg:giant_zombie_medium",
  "machg:giant_zombie_large"
];
const BREAK_DELAY_TICKS = 40; // break one block every 2 seconds per zombie

// Machine gun state: per-player firing timer
const holdingPlayers = new Map(); // playerId -> true while holding use

function hasGun(player) {
  try {
    const eq = player.getComponent("minecraft:equippable");
    if (!eq) return false;
    const item = eq.getEquipment("Mainhand");
    return item && item.typeId === GUN_ID;
  } catch {
    return false;
  }
}

function onUseStart(event) {
  const p = event.source;
  if (p && p.typeId === "minecraft:player") {
    holdingPlayers.set(p.id, true);
  }
}

function onUseStop(event) {
  const p = event.source;
  if (p && p.typeId === "minecraft:player") {
    holdingPlayers.delete(p.id);
  }
}

world.beforeEvents.itemUse.subscribe((ev) => {
  if (ev.itemStack && ev.itemStack.typeId === GUN_ID) onUseStart(ev);
});

// Track when the player stops holding use
world.afterEvents.playerButtonInput?.subscribe?.(() => {});

// Fallback: stop firing when player stops holding item via itemStopUse event
try {
  world.beforeEvents.itemStopUse?.subscribe?.((ev) => {
    if (ev.itemStack && ev.itemStack.typeId === GUN_ID) onUseStop(ev);
  });
} catch {}

// Auto-targeting machine gun loop, 10 shots/sec, no reload, firing indicator
system.runInterval(() => {
  for (const player of world.getAllPlayers()) {
    if (!holdingPlayers.has(player.id)) continue;
    if (!hasGun(player)) { holdingPlayers.delete(player.id); continue; }

    const eye = player.getHeadLocation();
    const dir = player.getViewDirection();
    const options = {
      location: eye,
      maxDistance: RANGE,
      families: ["mob"],
      excludeFamilies: ["player"],
      excludeTypes: BREAKER_IDS
    };
    let best = null;
    let bestScore = -Infinity;
    for (const e of player.dimension.getEntities(options)) {
      const toE = {
        x: e.location.x - eye.x,
        y: e.location.y - eye.y,
        z: e.location.z - eye.z
      };
      const dist = Math.hypot(toE.x, toE.y, toE.z);
      const dot = (toE.x * dir.x + toE.y * dir.y + toE.z * dir.z) / dist;
      if (dot < 0.5) continue; // within ~60 degrees of aim
      const score = dot * 2 - dist / RANGE;
      if (score > bestScore) { bestScore = score; best = e; }
    }

    if (best) {
      try {
        best.applyDamage(DAMAGE, { cause: EntityDamageCause.entityAttack, damagingEntity: player });
        // Tracer particle along the path
        for (let t = 1; t <= 8; t++) {
          const f = t / 8;
          player.dimension.spawnParticle(
            "minecraft:critical_hit_emitter",
            { x: eye.x + (best.location.x - eye.x) * f, y: eye.y + (best.location.y - eye.y) * f, z: eye.z + (best.location.z - eye.z) * f }
          );
        }
        player.playSound("fire.ignite", { volume: 0.4, pitch: 2 });
        player.onScreenDisplay.setActionBar(" firing...");
      } catch {}
    } else {
      player.onScreenDisplay.setActionBar(" searching...");
    }
  }
}, SHOT_INTERVAL_TICKS);

// Giant zombies break through walls toward nearby players
system.runInterval(() => {
  for (const dimension of world.getDimensions()) {
    let zombies;
    try {
      zombies = dimension.getEntities({ families: ["zombie"], type: undefined });
    } catch { continue; }
    for (const z of zombies) {
      if (!BREAKER_IDS.includes(z.typeId)) continue;

      // Find nearest player
      let nearest = null;
      let nearestDist = Infinity;
      try {
        const players = dimension.getPlayers({ location: z.location, maxDistance: 24 });
        for (const p of players) {
          const d = Math.hypot(p.location.x - z.location.x, p.location.z - z.location.z);
          if (d < nearestDist) { nearestDist = d; nearest = p; }
        }
      } catch { continue; }
      if (!nearest) continue;

      // Step a block toward the player
      const dx = nearest.location.x - z.location.x;
      const dz = nearest.location.z - z.location.z;
      const len = Math.hypot(dx, dz) || 1;
      const stepX = Math.round(dx / len);
      const stepZ = Math.round(dz / len);

      const blockAhead = z.dimension.getBlock({
        x: Math.floor(z.location.x) + stepX,
        y: Math.floor(z.location.y),
        z: Math.floor(z.location.z) + stepZ
      });
      if (blockAhead && isBreakable(blockAhead.typeId)) {
        z.dimension.runCommand(`setblock ${Math.floor(blockAhead.location.x)} ${Math.floor(blockAhead.location.y)} ${Math.floor(blockAhead.location.z)} air destroy`);
      }
      // Also clear block above the head (giants are tall)
      const blockHead = z.dimension.getBlock({
        x: Math.floor(z.location.x) + stepX,
        y: Math.floor(z.location.y) + 2,
        z: Math.floor(z.location.z) + stepZ
      });
      if (blockHead && isBreakable(blockHead.typeId)) {
        z.dimension.runCommand(`setblock ${Math.floor(blockHead.location.x)} ${Math.floor(blockHead.location.y)} ${Math.floor(blockHead.location.z)} air destroy`);
      }
    }
  }
}, BREAK_DELAY_TICKS);

function isBreakable(typeId) {
  if (typeId === "minecraft:air" || typeId === "minecraft:water" || typeId === "minecraft:lava") return false;
  // Do not break bedrock or obsidian
  if (typeId === "minecraft:bedrock" || typeId === "minecraft:obsidian" || typeId === "minecraft:barrier") return false;
  return true;
}

world.sendMessage("Machine Gun & Giant Zombies add-on loaded.");
