export const LANES = [-2.6, 0, 2.6];
export const TRACK_CHUNK_LENGTH = 36;
export const NUM_CHUNKS = 6;

export const JUMP_VELOCITY = 11.8;
export const GRAVITY = -38.0;
export const TRAIN_HEIGHT = 2.65;
export const TRAIN_LENGTH = 13.5;
export const LOW_BARRIER_HEIGHT = 0.95;

export const BODY_COLORS = [
  '#ffffff', '#38bdf8', '#34d399', '#facc15',
  '#a78bfa', '#fb7185', '#475569', '#fdba74'
];

export const EYE_COLORS = [
  '#ff4500', '#facc15', '#38bdf8',
  '#22c55e', '#ec4899', '#ef4444'
];

export const HEADGEAR_OPTIONS = [
  { id: 'antenna', label: '📡 Antenna' },
  { id: 'beanie', label: '🧶 Red Beanie' },
  { id: 'headphones', label: '🎧 DJ Phones' },
  { id: 'crown', label: '👑 Gold Crown' },
  { id: 'tophat', label: '🎩 Top Hat' },
  { id: 'horns', label: '😈 Devil Horns' },
  { id: 'visor', label: '🚀 Astro Visor' },
  { id: 'none', label: '✨ Clean' }
];

export const OUTFIT_OPTIONS = [
  { id: 'classic', label: '👕 Classic' },
  { id: 'hoodie', label: '🧥 Orange Hoodie' },
  { id: 'cape', label: '🦸 Hero Cape' },
  { id: 'suit', label: '🤵 Suit & Tie' },
  { id: 'armor', label: '🛡️ Cyber Armor' }
];

export const COSTUME_CATEGORIES = [
  'All', 'Spooky', 'Graveyard', 'Fun & Sports', 'Animals & City', 'Gaming & Music'
];

export const COSTUMES = [
  { id: 'custom', name: 'Base / Custom', category: 'All', emoji: '🎨', body: '#ffffff', eye: '#ff4500', hat: 'antenna', outfit: 'classic' },
  { id: 'werewolf', name: 'Werewolf', category: 'Spooky', emoji: '🐺', body: '#64748b', eye: '#ef4444', hat: 'horns', outfit: 'hoodie' },
  { id: 'skeleton', name: 'Skeleton', category: 'Spooky', emoji: '💀', body: '#f8fafc', eye: '#111827', hat: 'none', outfit: 'suit' },
  { id: 'mersnoo', name: 'Mersnoo', category: 'Spooky', emoji: '🧜', body: '#67e8f9', eye: '#0284c7', hat: 'crown', outfit: 'cape' },
  { id: 'cat_queen', name: 'Cat Queen', category: 'Spooky', emoji: '🐈‍⬛', body: '#1e293b', eye: '#facc15', hat: 'crown', outfit: 'suit' },
  { id: 'snuthulu', name: 'Snuthulu', category: 'Spooky', emoji: '🐙', body: '#22c55e', eye: '#ef4444', hat: 'horns', outfit: 'cape' },
  { id: 'mothman', name: 'Mothman', category: 'Spooky', emoji: '🦋', body: '#334155', eye: '#ff4500', hat: 'antenna', outfit: 'cape' },
  { id: 'vampiress', name: 'Vampiress', category: 'Spooky', emoji: '🧛‍♀️', body: '#f1f5f9', eye: '#a855f7', hat: 'none', outfit: 'cape' },
  { id: 'sea_creature', name: 'Sea Creature', category: 'Spooky', emoji: '🐊', body: '#16a34a', eye: '#facc15', hat: 'antenna', outfit: 'armor' },
  { id: 'vampire', name: 'Vampire', category: 'Graveyard', emoji: '🧛', body: '#ffffff', eye: '#ef4444', hat: 'none', outfit: 'cape' },
  { id: 'pharaoh', name: 'Pharaoh Mummy', category: 'Graveyard', emoji: '🏺', body: '#eab308', eye: '#38bdf8', hat: 'crown', outfit: 'armor' },
  { id: 'shy_ghost', name: 'Shy Ghost', category: 'Graveyard', emoji: '👻', body: '#e0f2fe', eye: '#38bdf8', hat: 'antenna', outfit: 'cape' },
  { id: 'infected', name: 'The Infected', category: 'Graveyard', emoji: '🧟', body: '#2dd4bf', eye: '#ef4444', hat: 'antenna', outfit: 'hoodie' },
  { id: 'ogre', name: 'Ogre Maniac', category: 'Graveyard', emoji: '🧌', body: '#4d7c0f', eye: '#ef4444', hat: 'headphones', outfit: 'armor' },
  { id: 'eerie_goth', name: 'Eerie Goth', category: 'Graveyard', emoji: '🖤', body: '#cbd5e1', eye: '#ff4500', hat: 'none', outfit: 'suit' },
  { id: 'lantern', name: "Flamin' Lantern", category: 'Graveyard', emoji: '🎃', body: '#f97316', eye: '#facc15', hat: 'horns', outfit: 'cape' },
  { id: 'star_space', name: 'Star Space', category: 'Fun & Sports', emoji: '🌟', body: '#fbcfe8', eye: '#ec4899', hat: 'crown', outfit: 'cape' },
  { id: 'trickster', name: 'Trickster', category: 'Fun & Sports', emoji: '📦', body: '#d97706', eye: '#ff4500', hat: 'antenna', outfit: 'armor' },
  { id: 'soccer_ref', name: 'Soccer Ref', category: 'Fun & Sports', emoji: '🏁', body: '#fef08a', eye: '#f59e0b', hat: 'beanie', outfit: 'suit' },
  { id: 'soccer_player', name: 'Soccer Player', category: 'Fun & Sports', emoji: '⚽', body: '#ffffff', eye: '#facc15', hat: 'antenna', outfit: 'hoodie' },
  { id: 'taco_tuesday', name: 'Taco Tuesday', category: 'Fun & Sports', emoji: '🌮', body: '#ffffff', eye: '#ec4899', hat: 'crown', outfit: 'hoodie' },
  { id: 'yes_chef', name: 'Yes, Chef!', category: 'Fun & Sports', emoji: '👨‍🍳', body: '#f472b6', eye: '#111827', hat: 'tophat', outfit: 'suit' },
  { id: 'liberty', name: 'Statue of Liberty', category: 'Animals & City', emoji: '🗽', body: '#ffffff', eye: '#22c55e', hat: 'crown', outfit: 'cape' },
  { id: 'new_yorker', name: 'New Yorker', category: 'Animals & City', emoji: '🧢', body: '#78350f', eye: '#facc15', hat: 'beanie', outfit: 'hoodie' },
  { id: 'koala', name: 'Koala', category: 'Animals & City', emoji: '🐨', body: '#94a3b8', eye: '#ff4500', hat: 'antenna', outfit: 'hoodie' },
  { id: 'frog', name: 'Jack-o-Frog', category: 'Animals & City', emoji: '🐸', body: '#4ade80', eye: '#ff4500', hat: 'antenna', outfit: 'hoodie' },
  { id: 'doge', name: 'Doge', category: 'Animals & City', emoji: '🐕', body: '#fde047', eye: '#111827', hat: 'antenna', outfit: 'hoodie' },
  { id: 'owl', name: 'Owl', category: 'Animals & City', emoji: '🦉', body: '#92400e', eye: '#ff4500', hat: 'antenna', outfit: 'cape' },
  { id: 'narwhal', name: 'Narly Narwhal', category: 'Animals & City', emoji: '🦄', body: '#64748b', eye: '#ff4500', hat: 'crown', outfit: 'hoodie' },
  { id: 'purrrfect', name: 'Purrrfect Patch', category: 'Animals & City', emoji: '🐱', body: '#fb923c', eye: '#38bdf8', hat: 'antenna', outfit: 'hoodie' },
  { id: 'sad_sloth', name: 'Sad Sloth', category: 'Animals & City', emoji: '🦥', body: '#a8a29e', eye: '#ef4444', hat: 'antenna', outfit: 'hoodie' },
  { id: 'drop_trooper', name: 'Drop Trooper', category: 'Gaming & Music', emoji: '🪂', body: '#fdba74', eye: '#38bdf8', hat: 'visor', outfit: 'armor' },
  { id: 'glitch_streamer', name: 'Glitch Streamer', category: 'Gaming & Music', emoji: '🐰', body: '#fed7aa', eye: '#2dd4bf', hat: 'headphones', outfit: 'hoodie' },
  { id: 'virtual_explorer', name: 'Virtual Explorer', category: 'Gaming & Music', emoji: '🥽', body: '#ffffff', eye: '#38bdf8', hat: 'visor', outfit: 'hoodie' },
  { id: 'survivalist', name: 'Survivalist', category: 'Gaming & Music', emoji: '😷', body: '#cbd5e1', eye: '#38bdf8', hat: 'visor', outfit: 'armor' },
  { id: 'space_marine', name: 'Space Marine', category: 'Gaming & Music', emoji: '🤖', body: '#ff4500', eye: '#facc15', hat: 'visor', outfit: 'armor' },
  { id: 'vip_fan', name: 'VIP Fan', category: 'Gaming & Music', emoji: '🎤', body: '#d97706', eye: '#38bdf8', hat: 'beanie', outfit: 'hoodie' },
  { id: 'chill_vibez', name: 'Chill Vibez', category: 'Gaming & Music', emoji: '🔥', body: '#9a3412', eye: '#ff4500', hat: 'none', outfit: 'hoodie' },
  { id: 'vinyl_cassette', name: 'Vinyl Cassette', category: 'Gaming & Music', emoji: '📻', body: '#ffffff', eye: '#ff4500', hat: 'visor', outfit: 'suit' },
  { id: 'sound_check', name: 'Sound Check', category: 'Gaming & Music', emoji: '🎚️', body: '#fed7aa', eye: '#38bdf8', hat: 'headphones', outfit: 'suit' },
  { id: 'guitar_harmony', name: 'Guitar Harmony', category: 'Gaming & Music', emoji: '🎸', body: '#57534e', eye: '#facc15', hat: 'crown', outfit: 'hoodie' }
];
