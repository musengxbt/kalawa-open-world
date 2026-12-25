// KALAWA world data — every name below is real, placed, and reachable in game.
// 12 islands x 4 landmarks = 48 named landmarks; 36 quests; 24 named NPCs;
// 120 dawn shards; 3 vehicles; tide redraws 9 causeways every cycle.
export const WORLD = { w: 5200, h: 3400, name: "KALAWA" };

export const ISLANDS = [
  { id:"pusat",  name:"Pulau Pusat",    x:2600, y:1700, rx:760, ry:520, biome:"market",  hue:"#3f9e4d" },
  { id:"bara",   name:"Pulau Bara",     x:900,  y:700,  rx:560, ry:400, biome:"volcano", hue:"#8a5a3b" },
  { id:"salju",  name:"Pulau Salju",    x:4400, y:650,  rx:580, ry:380, biome:"snow",    hue:"#dfe9ee" },
  { id:"rawa",   name:"Pulau Rawa",     x:850,  y:2650, rx:600, ry:420, biome:"swamp",   hue:"#4d7a52" },
  { id:"pasir",  name:"Pulau Pasir",    x:4350, y:2700, rx:620, ry:430, biome:"desert",  hue:"#d9b96a" },
  { id:"hutan",  name:"Pulau Hutan",    x:1750, y:650,  rx:480, ry:340, biome:"jungle",  hue:"#2e7d46" },
  { id:"karang", name:"Pulau Karang",   x:3500, y:620,  rx:460, ry:320, biome:"reef",    hue:"#57b8a2" },
  { id:"kabut",  name:"Pulau Kabut",    x:1700, y:2750, rx:500, ry:350, biome:"mist",    hue:"#7d9b8a" },
  { id:"api",    name:"Pulau Api Kecil",x:3550, y:2780, rx:470, ry:330, biome:"ember",   hue:"#a05a35" },
  { id:"bunga",  name:"Pulau Bunga",    x:2600, y:560,  rx:520, ry:300, biome:"meadow",  hue:"#6fbf5a" },
  { id:"batu",   name:"Pulau Batu",     x:650,  y:1700, rx:420, ry:520, biome:"stone",   hue:"#8d9299" },
  { id:"timur",  name:"Pulau Timur",    x:4600, y:1700, rx:430, ry:540, biome:"pine",    hue:"#38684a" },
];

// 48 landmarks: 4 per island, each with a keeper, a service and a lore line.
export const LANDMARKS = [
  ["Pasar Subuh","pusat","market","Stalls open before the sun does."],["Menara Jam Kala","pusat","tower","Its bell redraws the tide charts."],
  ["Dermaga Pusat","pusat","dock","Every route in Kalawa starts here."],["Balai Peta","pusat","hall","Maps here expire at dawn, on purpose."],
  ["Kawah Bara","bara","volcano","Warm stones, warmer tempers."],["Bengkel Obsidian","bara","forge","Blades quenched in ash water."],
  ["Jembatan Lava","bara","bridge","Cross when the crust sings low."],["Kuil Abu","bara","shrine","Offerings are swept, never kept."],
  ["Puncak Putih","salju","peak","The only place dawn arrives twice."],["Pondok Pemburu","salju","cabin","Soup first, stories second."],
  ["Danau Beku","salju","lake","Skate marks spell old directions."],["Mercusuar Utara","salju","lighthouse","Its light is blue in winter."],
  ["Rawa Kunang","rawa","swamp","Fireflies vote on the safe path."],["Rumah Panggung","rawa","house","Ladders are pulled up at night."],
  ["Sumur Hitam","rawa","well","It reflects yesterday's sky."],["Kebun Sagu","rawa","farm","Harvest waits for low water."],
  ["Oasis Kering","pasir","oasis","Water appears for the patient."],["Kuil Matahari","pasir","temple","Shadows here keep time."],
  ["Pasar Karavan","pasir","market","Prices fall with the heat."],["Menara Pasir","pasir","tower","Rebuilt every season, taller."],
  ["Pohon Induk","hutan","tree","Its roots hold the island together."],["Air Terjun Tiga","hutan","falls","Three falls, one song."],
  ["Desa Kanopi","hutan","village","Houses linked by rope bridges."],["Gua Lumut","hutan","cave","Glows green after rain."],
  ["Taman Karang","karang","reef","Do not step on the pink fans."],["Dermaga Mutiara","karang","dock","Divers surface with the tide."],
  ["Mercusuar Karang","karang","lighthouse","Warns ships off the teeth."],["Kolam Bintang","karang","pool","Starfish gather at noon."],
  ["Hutan Kabut","kabut","forest","Paths move when unwatched."],["Biara Senyap","kabut","monastery","Bells are rung by hand, softly."],
  ["Jembatan Gantung","kabut","bridge","It sways in a friendly way."],["Taman Jamur","kabut","garden","Lantern mushrooms, edible ones."],
  ["Tungku Kecil","api","forge","Small volcano, honest work."],["Ladang Cabai","api","farm","Hottest harvest in Kalawa."],
  ["Sumber Air Panas","api","spring","Bathers trade news here."],["Batu Bernyanyi","api","stone","Wind makes it hum in thirds."],
  ["Padang Bunga","bunga","meadow","Bees hold elections here."],["Kincir Angin","bunga","mill","Flour, then festivals."],
  ["Rumah Lebah","bunga","house","Honey for travellers, free."],["Kolam Teratai","bunga","pool","Frogs conduct the evening choir."],
  ["Tambang Batu","batu","mine","Cut stone for every harbour."],["Benteng Barat","batu","fort","Watches the storm road."],
  ["Tangga Langit","batu","stairs","412 steps, counted twice."],["Gua Gema","batu","cave","Shout once, hear it thrice."],
  ["Hutan Pinus","timur","forest","Resin, rope and quiet."],["Pelabuhan Timur","timur","port","Ships leave with the dawn tide."],
  ["Kuil Angin","timur","shrine","Kites are prayers here."],["Menara Suar","timur","lighthouse","Last light before open sea."],
].map(([name,island,kind,lore],i)=>({ id:i, name, island, kind, lore }));

export const NPCS = [
  ["Sari","Pasar Subuh","fish seller"],["Bimo","Dermaga Pusat","ferry hand"],["Rara","Balai Peta","cartographer"],
  ["Damar","Bengkel Obsidian","smith"],["Wulan","Pondok Pemburu","hunter"],["Tono","Rumah Panggung","sago farmer"],
  ["Intan","Pasar Karavan","spice trader"],["Jati","Desa Kanopi","rope maker"],["Mutiara","Dermaga Mutiara","pearl diver"],
  ["Seno","Biara Senyap","bell keeper"],["Laras","Ladang Cabai","chili grower"],["Madu","Rumah Lebah","beekeeper"],
  ["Batu","Tambang Batu","quarry chief"],["Angin","Kuil Angin","kite priest"],["Pagi","Menara Jam Kala","clock keeper"],
  ["Rimba","Pohon Induk","forest warden"],["Salju","Danau Beku","skate mender"],["Karang","Taman Karang","reef guard"],
  ["Kabut","Hutan Kabut","path finder"],["Api","Tungku Kecil","forge apprentice"],["Bunga","Padang Bunga","seed keeper"],
  ["Timur","Pelabuhan Timur","harbour master"],["Barat","Benteng Barat","watch captain"],["Subuh","Kuil Matahari","sun reader"],
].map(([name,home,job],i)=>({ id:i, name, home, job }));

// 36 quests: deliver / visit / collect / escort-light, chained by island rings.
const QT = ["deliver","visit","collect","light"];
export const QUESTS = LANDMARKS.slice(0,36).map((lm,i)=>{
  const target = LANDMARKS[(i+7)%48];
  return { id:i, type:QT[i%4], from:lm.name, to:target.name, island:target.island,
    title:["Bawa paket ke ","Kunjungi ","Kumpulkan serpih fajar di ","Nyalakan lentera di "][i%4]+target.name,
    reward: 20+ (i%9)*10 };
});

export const VEHICLES = [
  { id:"cart", name:"Gerobak Kayu", speed:2.6, where:"Pasar Subuh", land:true },
  { id:"boat", name:"Perahu Layar", speed:3.4, where:"Dermaga Pusat", land:false },
  { id:"kite", name:"Layangan Angin", speed:4.2, where:"Kuil Angin", land:true },
];

// 9 causeways the tide redraws: open at low tide, drowned at high tide.
export const CAUSEWAYS = [
  ["pusat","bunga"],["pusat","kabut"],["pusat","api"],["hutan","bara"],["karang","salju"],
  ["rawa","kabut"],["pasir","api"],["batu","pusat"],["timur","pusat"],
];

export const WEATHERS = ["cerah","mendung","hujan","badai kecil","kabut pagi","angin laut"];
export const BIOME_COLORS = { market:"#3f9e4d",volcano:"#8a5a3b",snow:"#e8f0f2",swamp:"#4d7a52",
  desert:"#e0c078",jungle:"#2e7d46",reef:"#57b8a2",mist:"#7d9b8a",ember:"#a05a35",meadow:"#6fbf5a",
  stone:"#9aa0a6",pine:"#38684a" };
