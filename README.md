# Machine Gun & Giant Zombies — Minecraft Bedrock Add-on

A Minecraft Bedrock Edition add-on that turns combat into a firefight: an automatic machine gun item that fires 10 shots per second with unlimited ammo, no reloading, an on-screen firing indicator and tracer particles, combined with three giant mutant zombie variants that smash through walls to chase and attack nearby players. The machine gun automatically targets hostile-style mobs within 24 blocks in your aim cone, while the giant zombies spawn naturally at night in the Overworld and relentlessly break into your base — bedrock, obsidian and barrier blocks stay safe.

## Install

1. Export or download the pack as a `.mcaddon` file.
2. Open the `.mcaddon` file on your device (mobile, Windows, or wherever file import is supported). Minecraft Bedrock Edition will import it automatically.
3. Create or edit a world and enable the "Machine Gun & Giant Zombies" behavior pack in the Behavior Packs section.
4. No experimental toggles are required.

## Use

**Machine gun**

1. Give yourself the gun with `/give @s machg:machine_gun`.
2. Hold the use button (right click on desktop, long press on touch) while the gun is in your hand.
3. The gun fires automatically at 10 shots per second at the best target within 24 blocks inside roughly a 60-degree aim cone — mobs in your family "mob" are targeted, players and giant zombies are excluded.
4. No ammo, no reloading — it never runs out. The action bar shows " firing..." while hitting a target and " searching..." while none is in the cone. Tracer particles and firing sounds play on hits.

**Giant mutant zombies**

1. They spawn naturally on the surface in Overworld biomes at low light levels (brightness 7 or lower). Smaller ones are common, larger ones are rarer.
2. You can also summon them manually:
   - `/summon machg:giant_zombie_small`
   - `/summon machg:giant_zombie_medium`
   - `/summon machg:giant_zombie_large`
3. Each variant hunts the nearest player and, every 2 seconds, destroys the blocks directly in its path toward that player (including a block at head height), so it can break into bases. Bedrock, obsidian, barrier, air, water and lava are never destroyed.
4. Variants:

| Variant | Identifier | Health | Attack damage | Scale |
|---|---|---|---|---|
| Small | `machg:giant_zombie_small` | 60 | 6 | 2x |
| Medium | `machg:giant_zombie_medium` | 120 | 10 | 3x |
| Large | `machg:giant_zombie_large` | 240 | 16 | 4x |

The bigger and healthier the giant, the slower it moves but the harder it hits, with high knockback resistance so it keeps marching forward.

---

More Minecraft Bedrock add-on projects by EnderDevelopment: https://github.com/EnderDevelopment

Project page: https://dash.enderdevelopment.com/community/bff25c16-9d90-457a-9996-8a112d61d575?utm_source=github&utm_medium=readme&utm_campaign=auto_publish&utm_content=bff25c16-9d90-457a-9996-8a112d61d575
