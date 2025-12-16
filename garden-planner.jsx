import React, { useState, useMemo } from 'react';

// Zone 5b Fort Collins growing data
// Last frost: ~May 15, First frost: ~October 1 (roughly 140-day season)
const CROPS = {
  // Cool season crops - can handle frost
  spinach: {
    name: 'Spinach',
    category: 'greens',
    emoji: '🥬',
    color: '#2d5a27',
    perSquare: 9,
    daysToHarvest: 45,
    type: 'cool',
    plantOutdoors: { start: '04-01', end: '05-15' },
    harvestWindow: 21, // days you can harvest before it bolts/finishes
    fallPlanting: { start: '08-01', end: '08-31' },
    notes: 'Bolts in heat. Great for spring & fall.',
  },
  lettuce: {
    name: 'Lettuce',
    category: 'greens',
    emoji: '🥗',
    color: '#7cb342',
    perSquare: 4,
    daysToHarvest: 50,
    type: 'cool',
    plantOutdoors: { start: '04-01', end: '05-15' },
    harvestWindow: 30,
    fallPlanting: { start: '08-01', end: '08-31' },
    notes: 'Cut-and-come-again varieties extend harvest.',
  },
  kale: {
    name: 'Kale',
    category: 'brassicas',
    emoji: '🥬',
    color: '#1b5e20',
    perSquare: 1,
    daysToHarvest: 60,
    type: 'cool',
    plantOutdoors: { start: '04-15', end: '06-01' },
    harvestWindow: 90,
    fallPlanting: { start: '07-15', end: '08-15' },
    notes: 'Sweetens after frost. Harvest leaves continuously.',
  },
  chard: {
    name: 'Chard',
    category: 'greens',
    emoji: '🌿',
    color: '#e65100',
    perSquare: 4,
    daysToHarvest: 55,
    type: 'cool',
    plantOutdoors: { start: '04-15', end: '06-01' },
    harvestWindow: 120,
    notes: 'Heat tolerant. Cut-and-come-again all season.',
  },
  radish: {
    name: 'Radish',
    category: 'roots',
    emoji: '🔴',
    color: '#c62828',
    perSquare: 16,
    daysToHarvest: 28,
    type: 'cool',
    plantOutdoors: { start: '04-01', end: '05-15' },
    harvestWindow: 14,
    fallPlanting: { start: '08-15', end: '09-15' },
    notes: 'Fast! Great for succession planting.',
  },
  carrot: {
    name: 'Carrot',
    category: 'roots',
    emoji: '🥕',
    color: '#ff8f00',
    perSquare: 16,
    daysToHarvest: 70,
    type: 'cool',
    plantOutdoors: { start: '04-15', end: '06-15' },
    harvestWindow: 30,
    notes: 'Thin carefully. Can leave in ground into fall.',
  },
  beet: {
    name: 'Beet',
    category: 'roots',
    emoji: '🟣',
    color: '#880e4f',
    perSquare: 9,
    daysToHarvest: 55,
    type: 'cool',
    plantOutdoors: { start: '04-15', end: '06-15' },
    harvestWindow: 21,
    fallPlanting: { start: '07-15', end: '08-15' },
    notes: 'Greens are edible too!',
  },
  pea: {
    name: 'Pea',
    category: 'legumes',
    emoji: '🫛',
    color: '#558b2f',
    perSquare: 8,
    daysToHarvest: 60,
    type: 'cool',
    plantOutdoors: { start: '03-15', end: '04-30' },
    harvestWindow: 21,
    fallPlanting: { start: '08-01', end: '08-15' },
    notes: 'Plant early! Needs trellis support.',
  },
  
  // Warm season crops - plant after last frost
  tomato: {
    name: 'Tomato',
    category: 'nightshades',
    emoji: '🍅',
    color: '#d32f2f',
    perSquare: 1,
    daysToHarvest: 75,
    type: 'warm',
    transplantDate: { start: '05-15', end: '06-01' },
    harvestWindow: 60,
    notes: 'Indeterminate for continuous harvest. Needs support.',
  },
  pepper: {
    name: 'Pepper',
    category: 'nightshades',
    emoji: '🫑',
    color: '#388e3c',
    perSquare: 1,
    daysToHarvest: 70,
    type: 'warm',
    transplantDate: { start: '05-20', end: '06-10' },
    harvestWindow: 60,
    notes: 'Wait for warm soil. Pick continuously.',
  },
  cucumber: {
    name: 'Cucumber',
    category: 'squash',
    emoji: '🥒',
    color: '#689f38',
    perSquare: 2,
    daysToHarvest: 58,
    type: 'warm',
    transplantDate: { start: '05-20', end: '06-15' },
    harvestWindow: 45,
    notes: 'Vining types need trellis. Pick often!',
  },
  zucchini: {
    name: 'Zucchini',
    category: 'squash',
    emoji: '🥒',
    color: '#33691e',
    perSquare: 1,
    daysToHarvest: 50,
    type: 'warm',
    transplantDate: { start: '05-20', end: '06-15' },
    harvestWindow: 60,
    notes: 'Bush type. One plant is plenty!',
  },
  bean: {
    name: 'Bush Bean',
    category: 'legumes',
    emoji: '🫘',
    color: '#795548',
    perSquare: 9,
    daysToHarvest: 55,
    type: 'warm',
    plantOutdoors: { start: '05-15', end: '07-01' },
    harvestWindow: 21,
    notes: 'Direct sow after frost. Great succession crop.',
  },
  basil: {
    name: 'Basil',
    category: 'herbs',
    emoji: '🌿',
    color: '#4caf50',
    perSquare: 4,
    daysToHarvest: 30,
    type: 'warm',
    transplantDate: { start: '05-20', end: '06-15' },
    harvestWindow: 90,
    notes: 'Pinch flowers for continuous leaves.',
  },
  
  // Other herbs
  parsley: {
    name: 'Parsley',
    category: 'herbs',
    emoji: '🌿',
    color: '#66bb6a',
    perSquare: 4,
    daysToHarvest: 75,
    type: 'cool',
    plantOutdoors: { start: '04-15', end: '06-01' },
    harvestWindow: 150,
    notes: 'Biennial. Harvest outer leaves.',
  },
  cilantro: {
    name: 'Cilantro',
    category: 'herbs',
    emoji: '🌿',
    color: '#81c784',
    perSquare: 4,
    daysToHarvest: 45,
    type: 'cool',
    plantOutdoors: { start: '04-01', end: '05-01' },
    harvestWindow: 14,
    fallPlanting: { start: '08-15', end: '09-01' },
    notes: 'Bolts fast in heat. Succession plant.',
  },
  
  greenOnion: {
    name: 'Green Onion',
    category: 'alliums',
    emoji: '🧅',
    color: '#8bc34a',
    perSquare: 16,
    daysToHarvest: 60,
    type: 'cool',
    plantOutdoors: { start: '04-01', end: '05-15' },
    harvestWindow: 60,
    fallPlanting: { start: '08-01', end: '09-01' },
    notes: 'Harvest when pencil-thick. Regrows if you leave roots.',
  },
  chives: {
    name: 'Chives',
    category: 'alliums',
    emoji: '🌱',
    color: '#7cb342',
    perSquare: 4,
    daysToHarvest: 75,
    type: 'cool',
    plantOutdoors: { start: '04-01', end: '06-01' },
    harvestWindow: 150,
    notes: 'Perennial! Cut-and-come-again. Edible flowers.',
  },
  leek: {
    name: 'Leek',
    category: 'alliums',
    emoji: '🥬',
    color: '#aed581',
    perSquare: 9,
    daysToHarvest: 110,
    type: 'cool',
    plantOutdoors: { start: '04-15', end: '05-15' },
    harvestWindow: 60,
    notes: 'Start indoors in January. Hill soil for white stems.',
  },
  garlic: {
    name: 'Garlic',
    category: 'alliums',
    emoji: '🧄',
    color: '#f5f5dc',
    perSquare: 9,
    daysToHarvest: 240,
    type: 'cool',
    plantOutdoors: { start: '10-01', end: '10-31' },
    harvestWindow: 21,
    notes: 'Plant in fall, harvest next July. Hardneck for cold climates.',
  },
  shallot: {
    name: 'Shallot',
    category: 'alliums',
    emoji: '🧅',
    color: '#d4a574',
    perSquare: 9,
    daysToHarvest: 90,
    type: 'cool',
    plantOutdoors: { start: '04-01', end: '05-01' },
    harvestWindow: 30,
    notes: 'Milder than onion. Multiplies from single bulb.',
  },
  
  // Brassicas
  broccoli: {
    name: 'Broccoli',
    category: 'brassicas',
    emoji: '🥦',
    color: '#2e7d32',
    perSquare: 1,
    daysToHarvest: 70,
    type: 'cool',
    transplantDate: { start: '04-15', end: '05-15' },
    harvestWindow: 21,
    fallPlanting: { start: '07-01', end: '07-31' },
    notes: 'Harvest main head, then side shoots continue.',
  },
  cabbage: {
    name: 'Cabbage',
    category: 'brassicas',
    emoji: '🥬',
    color: '#66bb6a',
    perSquare: 1,
    daysToHarvest: 80,
    type: 'cool',
    transplantDate: { start: '04-15', end: '05-15' },
    harvestWindow: 21,
    fallPlanting: { start: '07-01', end: '07-31' },
    notes: 'Stores well. Red varieties add color.',
  },
  brusselsSprouts: {
    name: 'Brussels Sprouts',
    category: 'brassicas',
    emoji: '🥬',
    color: '#558b2f',
    perSquare: 1,
    daysToHarvest: 100,
    type: 'cool',
    transplantDate: { start: '05-01', end: '06-01' },
    harvestWindow: 45,
    notes: 'Sweeter after frost. Harvest bottom to top.',
  },
  cauliflower: {
    name: 'Cauliflower',
    category: 'brassicas',
    emoji: '🥬',
    color: '#f5f5f5',
    perSquare: 1,
    daysToHarvest: 75,
    type: 'cool',
    transplantDate: { start: '04-15', end: '05-15' },
    harvestWindow: 14,
    fallPlanting: { start: '07-01', end: '07-15' },
    notes: 'Trickier than broccoli. Blanch curds from sun.',
  },
  kohlrabi: {
    name: 'Kohlrabi',
    category: 'brassicas',
    emoji: '🥬',
    color: '#9ccc65',
    perSquare: 4,
    daysToHarvest: 55,
    type: 'cool',
    plantOutdoors: { start: '04-01', end: '05-15' },
    harvestWindow: 21,
    fallPlanting: { start: '07-15', end: '08-15' },
    notes: 'Fast! Harvest at tennis-ball size. Mild, sweet.',
  },
  
  // More legumes
  poleBean: {
    name: 'Pole Bean',
    category: 'legumes',
    emoji: '🫛',
    color: '#6d4c41',
    perSquare: 8,
    daysToHarvest: 65,
    type: 'warm',
    plantOutdoors: { start: '05-15', end: '06-15' },
    harvestWindow: 60,
    notes: 'Needs 6-8ft trellis. Higher yield than bush.',
  },
  snowPea: {
    name: 'Snow Pea',
    category: 'legumes',
    emoji: '🫛',
    color: '#81c784',
    perSquare: 8,
    daysToHarvest: 60,
    type: 'cool',
    plantOutdoors: { start: '03-15', end: '04-30' },
    harvestWindow: 21,
    fallPlanting: { start: '08-01', end: '08-15' },
    notes: 'Eat pods flat. Needs short trellis.',
  },
  snapPea: {
    name: 'Snap Pea',
    category: 'legumes',
    emoji: '🫛',
    color: '#4caf50',
    perSquare: 8,
    daysToHarvest: 65,
    type: 'cool',
    plantOutdoors: { start: '03-15', end: '04-30' },
    harvestWindow: 21,
    fallPlanting: { start: '08-01', end: '08-15' },
    notes: 'Eat whole pod when plump. Kid favorite!',
  },
  
  // Squash
  summerSquash: {
    name: 'Summer Squash',
    category: 'squash',
    emoji: '🎃',
    color: '#fdd835',
    perSquare: 1,
    daysToHarvest: 55,
    type: 'warm',
    transplantDate: { start: '05-20', end: '06-15' },
    harvestWindow: 60,
    notes: 'Yellow or pattypan. Pick small for best flavor.',
  },
  winterSquash: {
    name: 'Winter Squash',
    category: 'squash',
    emoji: '🎃',
    color: '#e65100',
    perSquare: 1,
    daysToHarvest: 95,
    type: 'warm',
    transplantDate: { start: '05-20', end: '06-01' },
    harvestWindow: 30,
    notes: 'Sprawls! Trellis small varieties. Cures for storage.',
  },
  
  // Nightshades
  eggplant: {
    name: 'Eggplant',
    category: 'nightshades',
    emoji: '🍆',
    color: '#4a148c',
    perSquare: 1,
    daysToHarvest: 75,
    type: 'warm',
    transplantDate: { start: '05-25', end: '06-10' },
    harvestWindow: 60,
    notes: 'Needs heat. Pick when glossy, not dull.',
  },
  tomatillo: {
    name: 'Tomatillo',
    category: 'nightshades',
    emoji: '🟢',
    color: '#7cb342',
    perSquare: 1,
    daysToHarvest: 70,
    type: 'warm',
    transplantDate: { start: '05-20', end: '06-10' },
    harvestWindow: 45,
    notes: 'Need 2+ plants to pollinate. Salsa verde!',
  },
  
  // More roots
  turnip: {
    name: 'Turnip',
    category: 'roots',
    emoji: '🥔',
    color: '#e1bee7',
    perSquare: 9,
    daysToHarvest: 50,
    type: 'cool',
    plantOutdoors: { start: '04-01', end: '05-15' },
    harvestWindow: 21,
    fallPlanting: { start: '08-01', end: '09-01' },
    notes: 'Greens edible too! Harvest at golf-ball size.',
  },
  parsnip: {
    name: 'Parsnip',
    category: 'roots',
    emoji: '🥕',
    color: '#fff9c4',
    perSquare: 9,
    daysToHarvest: 110,
    type: 'cool',
    plantOutdoors: { start: '04-01', end: '05-15' },
    harvestWindow: 60,
    notes: 'Slow to germinate. Sweetens after hard frost.',
  },
  
  // More greens
  arugula: {
    name: 'Arugula',
    category: 'greens',
    emoji: '🥬',
    color: '#8bc34a',
    perSquare: 4,
    daysToHarvest: 40,
    type: 'cool',
    plantOutdoors: { start: '04-01', end: '05-01' },
    harvestWindow: 21,
    fallPlanting: { start: '08-15', end: '09-15' },
    notes: 'Spicy! Bolts fast in heat. Great spring/fall.',
  },
  mustardGreens: {
    name: 'Mustard Greens',
    category: 'greens',
    emoji: '🥬',
    color: '#cddc39',
    perSquare: 4,
    daysToHarvest: 45,
    type: 'cool',
    plantOutdoors: { start: '04-01', end: '05-15' },
    harvestWindow: 30,
    fallPlanting: { start: '08-01', end: '09-01' },
    notes: 'Adds spicy kick. More heat tolerant than arugula.',
  },
  bokChoy: {
    name: 'Bok Choy',
    category: 'greens',
    emoji: '🥬',
    color: '#c5e1a5',
    perSquare: 4,
    daysToHarvest: 45,
    type: 'cool',
    plantOutdoors: { start: '04-01', end: '05-01' },
    harvestWindow: 14,
    fallPlanting: { start: '08-01', end: '09-01' },
    notes: 'Baby bok choy faster. Bolts in heat.',
  },
  tatsoi: {
    name: 'Tatsoi',
    category: 'greens',
    emoji: '🥬',
    color: '#388e3c',
    perSquare: 9,
    daysToHarvest: 45,
    type: 'cool',
    plantOutdoors: { start: '04-01', end: '05-15' },
    harvestWindow: 30,
    fallPlanting: { start: '08-01', end: '09-15' },
    notes: 'Rosette shape. More cold hardy than bok choy.',
  },
  
  // More herbs
  dill: {
    name: 'Dill',
    category: 'herbs',
    emoji: '🌿',
    color: '#aed581',
    perSquare: 4,
    daysToHarvest: 45,
    type: 'cool',
    plantOutdoors: { start: '04-15', end: '06-01' },
    harvestWindow: 60,
    fallPlanting: { start: '08-01', end: '08-31' },
    notes: 'Self-seeds! Great with cucumbers. Attracts beneficials.',
  },
  oregano: {
    name: 'Oregano',
    category: 'herbs',
    emoji: '🌿',
    color: '#689f38',
    perSquare: 1,
    daysToHarvest: 45,
    type: 'warm',
    transplantDate: { start: '05-15', end: '06-15' },
    harvestWindow: 150,
    notes: 'Perennial! Spreads slowly. Dry for storage.',
  },
  thyme: {
    name: 'Thyme',
    category: 'herbs',
    emoji: '🌿',
    color: '#9e9d24',
    perSquare: 4,
    daysToHarvest: 70,
    type: 'warm',
    transplantDate: { start: '05-15', end: '06-15' },
    harvestWindow: 150,
    notes: 'Perennial! Drought tolerant. Many varieties.',
  },
  sage: {
    name: 'Sage',
    category: 'herbs',
    emoji: '🌿',
    color: '#78909c',
    perSquare: 1,
    daysToHarvest: 75,
    type: 'warm',
    transplantDate: { start: '05-15', end: '06-15' },
    harvestWindow: 150,
    notes: 'Perennial! Beautiful flowers. Classic poultry herb.',
  },
  rosemary: {
    name: 'Rosemary',
    category: 'herbs',
    emoji: '🌿',
    color: '#5d8a66',
    perSquare: 1,
    daysToHarvest: 90,
    type: 'warm',
    transplantDate: { start: '05-20', end: '06-15' },
    harvestWindow: 150,
    notes: 'Tender perennial—overwinter indoors in 5b.',
  },
  mint: {
    name: 'Mint',
    category: 'herbs',
    emoji: '🌿',
    color: '#00c853',
    perSquare: 4,
    daysToHarvest: 60,
    type: 'cool',
    plantOutdoors: { start: '04-15', end: '06-15' },
    harvestWindow: 150,
    notes: '⚠️ CONTAINER ONLY! Spreads aggressively.',
  },
  
  // Flowers
  sunflower: {
    name: 'Sunflower',
    category: 'flowers',
    emoji: '🌻',
    color: '#ffc107',
    perSquare: 1,
    daysToHarvest: 80,
    type: 'warm',
    plantOutdoors: { start: '05-15', end: '06-15' },
    harvestWindow: 30,
    notes: 'Pollinator magnet. Edible seeds. Succession plant.',
  },
  zinnia: {
    name: 'Zinnia',
    category: 'flowers',
    emoji: '🌸',
    color: '#ec407a',
    perSquare: 4,
    daysToHarvest: 60,
    type: 'warm',
    plantOutdoors: { start: '05-15', end: '06-30' },
    harvestWindow: 90,
    notes: 'Cut flowers! More you cut, more they bloom.',
  },
  borage: {
    name: 'Borage',
    category: 'flowers',
    emoji: '💙',
    color: '#42a5f5',
    perSquare: 1,
    daysToHarvest: 55,
    type: 'cool',
    plantOutdoors: { start: '04-15', end: '06-01' },
    harvestWindow: 90,
    notes: 'Edible blue flowers! Self-seeds. Bees love it.',
  },
  marigold: {
    name: 'Marigold',
    category: 'flowers',
    emoji: '🌼',
    color: '#ffa000',
    perSquare: 4,
    daysToHarvest: 50,
    type: 'warm',
    transplantDate: { start: '05-15', end: '06-15' },
    harvestWindow: 120,
    notes: 'Pest deterrent. Deadhead for blooms.',
  },
  nasturtium: {
    name: 'Nasturtium',
    category: 'flowers',
    emoji: '🌺',
    color: '#ff5722',
    perSquare: 4,
    daysToHarvest: 55,
    type: 'warm',
    plantOutdoors: { start: '05-15', end: '06-15' },
    harvestWindow: 90,
    notes: 'Edible flowers. Trap crop for aphids.',
  },
};

const CATEGORIES = {
  all: { name: 'All', emoji: '🌱' },
  greens: { name: 'Greens', emoji: '🥬' },
  roots: { name: 'Roots', emoji: '🥕' },
  brassicas: { name: 'Brassicas', emoji: '🥦' },
  nightshades: { name: 'Nightshades', emoji: '🍅' },
  squash: { name: 'Squash', emoji: '🥒' },
  legumes: { name: 'Legumes', emoji: '🫛' },
  alliums: { name: 'Alliums', emoji: '🧅' },
  herbs: { name: 'Herbs', emoji: '🌿' },
  flowers: { name: 'Flowers', emoji: '🌸' },
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CURRENT_YEAR = 2025;

function parseDate(dateStr) {
  const [month, day] = dateStr.split('-').map(Number);
  return new Date(CURRENT_YEAR, month - 1, day);
}

function getDayOfYear(date) {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date - start;
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

function getMonthPosition(monthIndex) {
  return (monthIndex / 12) * 100;
}

function GardenPlanner() {
  const [beds, setBeds] = useState([
    { id: 1, name: 'Bed 1', width: 8, height: 2, squares: {} },
    { id: 2, name: 'Bed 2', width: 8, height: 2, squares: {} },
  ]);
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [selectedBed, setSelectedBed] = useState(null);
  const [showCropPicker, setShowCropPicker] = useState(false);
  const [activeTab, setActiveTab] = useState('garden');
  const [timelineMonth, setTimelineMonth] = useState(new Date().getMonth());

  const addBed = () => {
    const newId = Math.max(...beds.map(b => b.id), 0) + 1;
    setBeds([...beds, { 
      id: newId, 
      name: `Bed ${newId}`, 
      width: 4, 
      height: 4, 
      squares: {} 
    }]);
  };

  const removeBed = (bedId) => {
    if (beds.length > 1) {
      setBeds(beds.filter(b => b.id !== bedId));
    }
  };

  const updateBedSize = (bedId, dimension, value) => {
    const numValue = Math.max(1, Math.min(12, parseInt(value) || 1));
    setBeds(beds.map(bed => 
      bed.id === bedId ? { ...bed, [dimension]: numValue } : bed
    ));
  };

  const updateBedName = (bedId, name) => {
    setBeds(beds.map(bed => 
      bed.id === bedId ? { ...bed, name } : bed
    ));
  };

  const handleSquareClick = (bedId, x, y) => {
    setSelectedBed(bedId);
    setSelectedSquare({ x, y });
    setShowCropPicker(true);
  };

  const assignCrop = (cropKey) => {
    if (selectedBed === null || !selectedSquare) return;
    
    setBeds(beds.map(bed => {
      if (bed.id !== selectedBed) return bed;
      const key = `${selectedSquare.x}-${selectedSquare.y}`;
      const newSquares = { ...bed.squares };
      if (cropKey) {
        newSquares[key] = { crop: cropKey, plantingType: 'spring' };
      } else {
        delete newSquares[key];
      }
      return { ...bed, squares: newSquares };
    }));
    
    setShowCropPicker(false);
    setSelectedSquare(null);
    setSelectedBed(null);
  };

  const togglePlantingType = (bedId, squareKey) => {
    setBeds(beds.map(bed => {
      if (bed.id !== bedId) return bed;
      const square = bed.squares[squareKey];
      if (!square) return bed;
      const crop = CROPS[square.crop];
      if (!crop.fallPlanting) return bed;
      
      return {
        ...bed,
        squares: {
          ...bed.squares,
          [squareKey]: {
            ...square,
            plantingType: square.plantingType === 'spring' ? 'fall' : 'spring'
          }
        }
      };
    }));
  };

  const allPlantings = useMemo(() => {
    const plantings = [];
    beds.forEach(bed => {
      Object.entries(bed.squares).forEach(([key, data]) => {
        const crop = CROPS[data.crop];
        if (!crop) return;
        
        let plantStart, plantEnd, harvestStart, harvestEnd;
        
        if (data.plantingType === 'fall' && crop.fallPlanting) {
          plantStart = parseDate(crop.fallPlanting.start);
          plantEnd = parseDate(crop.fallPlanting.end);
        } else if (crop.transplantDate) {
          plantStart = parseDate(crop.transplantDate.start);
          plantEnd = parseDate(crop.transplantDate.end);
        } else if (crop.plantOutdoors) {
          plantStart = parseDate(crop.plantOutdoors.start);
          plantEnd = parseDate(crop.plantOutdoors.end);
        }
        
        if (plantStart) {
          harvestStart = new Date(plantStart);
          harvestStart.setDate(harvestStart.getDate() + crop.daysToHarvest);
          harvestEnd = new Date(harvestStart);
          harvestEnd.setDate(harvestEnd.getDate() + (crop.harvestWindow || 14));
        }
        
        plantings.push({
          bed: bed.name,
          square: key,
          crop: data.crop,
          cropData: crop,
          plantingType: data.plantingType,
          plantStart,
          plantEnd,
          harvestStart,
          harvestEnd,
        });
      });
    });
    return plantings.sort((a, b) => (a.plantStart || new Date()) - (b.plantStart || new Date()));
  }, [beds]);

  const frostDates = {
    lastSpring: new Date(CURRENT_YEAR, 4, 15), // May 15
    firstFall: new Date(CURRENT_YEAR, 9, 1),   // Oct 1
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.titleArea}>
            <h1 style={styles.title}>Square Foot Garden Planner</h1>
            <span style={styles.zone}>Zone 5b · Fort Collins, CO</span>
          </div>
          <div style={styles.frostInfo}>
            <span style={styles.frostDate}>
              <span style={styles.frostLabel}>Last Frost</span>
              <span style={styles.frostValue}>May 15</span>
            </span>
            <span style={styles.frostDivider}>|</span>
            <span style={styles.frostDate}>
              <span style={styles.frostLabel}>First Frost</span>
              <span style={styles.frostValue}>Oct 1</span>
            </span>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <nav style={styles.tabs}>
        <button 
          style={{...styles.tab, ...(activeTab === 'garden' ? styles.tabActive : {})}}
          onClick={() => setActiveTab('garden')}
        >
          Garden Beds
        </button>
        <button 
          style={{...styles.tab, ...(activeTab === 'timeline' ? styles.tabActive : {})}}
          onClick={() => setActiveTab('timeline')}
        >
          Timeline
        </button>
        <button 
          style={{...styles.tab, ...(activeTab === 'crops' ? styles.tabActive : {})}}
          onClick={() => setActiveTab('crops')}
        >
          Crop Guide
        </button>
      </nav>

      {/* Main Content */}
      <main style={styles.main}>
        {activeTab === 'garden' && (
          <div style={styles.gardenTab}>
            {beds.map(bed => (
              <BedEditor
                key={bed.id}
                bed={bed}
                onSquareClick={handleSquareClick}
                onRemove={() => removeBed(bed.id)}
                onUpdateSize={updateBedSize}
                onUpdateName={updateBedName}
                onTogglePlanting={togglePlantingType}
                canRemove={beds.length > 1}
              />
            ))}
            <button style={styles.addBedBtn} onClick={addBed}>
              + Add Another Bed
            </button>
          </div>
        )}

        {activeTab === 'timeline' && (
          <TimelineView 
            plantings={allPlantings} 
            frostDates={frostDates}
            currentMonth={timelineMonth}
            onMonthChange={setTimelineMonth}
          />
        )}

        {activeTab === 'crops' && (
          <CropGuide />
        )}
      </main>

      {/* Crop Picker Modal */}
      {showCropPicker && (
        <CropPicker 
          onSelect={assignCrop}
          onClose={() => {
            setShowCropPicker(false);
            setSelectedSquare(null);
            setSelectedBed(null);
          }}
          currentCrop={selectedBed && selectedSquare ? 
            beds.find(b => b.id === selectedBed)?.squares[`${selectedSquare.x}-${selectedSquare.y}`]?.crop : 
            null
          }
        />
      )}
    </div>
  );
}

function BedEditor({ bed, onSquareClick, onRemove, onUpdateSize, onUpdateName, onTogglePlanting, canRemove }) {
  const totalSquares = bed.width * bed.height;
  const usedSquares = Object.keys(bed.squares).length;
  
  return (
    <div style={styles.bedCard}>
      <div style={styles.bedHeader}>
        <input
          type="text"
          value={bed.name}
          onChange={(e) => onUpdateName(bed.id, e.target.value)}
          style={styles.bedNameInput}
        />
        <div style={styles.bedControls}>
          <div style={styles.sizeControl}>
            <label style={styles.sizeLabel}>W:</label>
            <input
              type="number"
              min="1"
              max="12"
              value={bed.width}
              onChange={(e) => onUpdateSize(bed.id, 'width', e.target.value)}
              style={styles.sizeInput}
            />
            <span style={styles.sizeUnit}>ft</span>
          </div>
          <span style={styles.sizeDivider}>×</span>
          <div style={styles.sizeControl}>
            <label style={styles.sizeLabel}>H:</label>
            <input
              type="number"
              min="1"
              max="12"
              value={bed.height}
              onChange={(e) => onUpdateSize(bed.id, 'height', e.target.value)}
              style={styles.sizeInput}
            />
            <span style={styles.sizeUnit}>ft</span>
          </div>
          {canRemove && (
            <button style={styles.removeBtn} onClick={onRemove}>×</button>
          )}
        </div>
      </div>
      
      <div style={styles.bedStats}>
        <span>{totalSquares} sq ft total</span>
        <span>·</span>
        <span>{usedSquares} planted</span>
        <span>·</span>
        <span>{totalSquares - usedSquares} available</span>
      </div>
      
      <div 
        style={{
          ...styles.bedGrid,
          gridTemplateColumns: `repeat(${bed.width}, 1fr)`,
          aspectRatio: `${bed.width} / ${bed.height}`,
        }}
      >
        {Array.from({ length: bed.height }).map((_, y) =>
          Array.from({ length: bed.width }).map((_, x) => {
            const key = `${x}-${y}`;
            const squareData = bed.squares[key];
            const crop = squareData ? CROPS[squareData.crop] : null;
            
            return (
              <div
                key={key}
                style={{
                  ...styles.square,
                  backgroundColor: crop ? `${crop.color}20` : '#fafafa',
                  borderColor: crop ? crop.color : '#ddd',
                }}
                onClick={() => onSquareClick(bed.id, x, y)}
              >
                {crop && (
                  <div style={styles.squareContent}>
                    <span style={styles.squareEmoji}>{crop.emoji}</span>
                    <span style={styles.squareName}>{crop.name}</span>
                    {crop.fallPlanting && (
                      <button
                        style={{
                          ...styles.seasonToggle,
                          backgroundColor: squareData.plantingType === 'fall' ? '#ff9800' : '#4caf50',
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onTogglePlanting(bed.id, key);
                        }}
                      >
                        {squareData.plantingType === 'fall' ? 'Fall' : 'Spring'}
                      </button>
                    )}
                  </div>
                )}
                {!crop && (
                  <span style={styles.emptySquare}>+</span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function CropPicker({ onSelect, onClose, currentCrop }) {
  const [seasonFilter, setSeasonFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const filteredCrops = Object.entries(CROPS).filter(([key, crop]) => {
    // Filter by season type
    if (seasonFilter !== 'all' && crop.type !== seasonFilter) return false;
    // Filter by category
    if (categoryFilter !== 'all' && crop.category !== categoryFilter) return false;
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return crop.name.toLowerCase().includes(query) || 
             crop.notes.toLowerCase().includes(query);
    }
    return true;
  });

  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>
        <div style={styles.modalHeader}>
          <h2 style={styles.modalTitle}>Select a Crop</h2>
          <button style={styles.modalClose} onClick={onClose}>×</button>
        </div>
        
        <div style={styles.searchBar}>
          <input
            type="text"
            placeholder="Search crops..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.searchInput}
            autoFocus
          />
          {searchQuery && (
            <button 
              style={styles.searchClear}
              onClick={() => setSearchQuery('')}
            >
              ×
            </button>
          )}
        </div>
        
        <div style={styles.filterBar}>
          {['all', 'cool', 'warm'].map(f => (
            <button
              key={f}
              style={{
                ...styles.filterBtn,
                ...(seasonFilter === f ? styles.filterBtnActive : {}),
              }}
              onClick={() => setSeasonFilter(f)}
            >
              {f === 'all' ? 'All Seasons' : f === 'cool' ? '❄️ Cool' : '☀️ Warm'}
            </button>
          ))}
        </div>
        
        <div style={styles.categoryBar}>
          {Object.entries(CATEGORIES).map(([key, cat]) => (
            <button
              key={key}
              style={{
                ...styles.categoryBtn,
                ...(categoryFilter === key ? styles.categoryBtnActive : {}),
              }}
              onClick={() => setCategoryFilter(key)}
            >
              <span style={styles.categoryEmoji}>{cat.emoji}</span>
              <span style={styles.categoryName}>{cat.name}</span>
            </button>
          ))}
        </div>
        
        <div style={styles.cropGrid}>
          {currentCrop && (
            <button
              style={{...styles.cropOption, ...styles.clearOption}}
              onClick={() => onSelect(null)}
            >
              <span style={styles.cropEmoji}>🚫</span>
              <span style={styles.cropName}>Clear Square</span>
            </button>
          )}
          {filteredCrops.map(([key, crop]) => (
            <button
              key={key}
              style={{
                ...styles.cropOption,
                borderColor: crop.color,
                backgroundColor: currentCrop === key ? `${crop.color}30` : 'white',
              }}
              onClick={() => onSelect(key)}
            >
              <span style={styles.cropEmoji}>{crop.emoji}</span>
              <span style={styles.cropName}>{crop.name}</span>
              <span style={styles.cropMeta}>{crop.perSquare}/sq · {crop.daysToHarvest}d</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function TimelineView({ plantings, frostDates, currentMonth, onMonthChange }) {
  const today = new Date();
  const todayPosition = (getDayOfYear(today) / 365) * 100;
  
  return (
    <div style={styles.timelineContainer}>
      <div style={styles.timelineHeader}>
        <h2 style={styles.timelineTitle}>Growing Season Timeline</h2>
        <p style={styles.timelineSubtitle}>
          {plantings.length} crops planned · ~140 day growing season
        </p>
      </div>
      
      {/* Month labels */}
      <div style={styles.monthBar}>
        {MONTHS.map((month, i) => (
          <div key={month} style={styles.monthLabel}>
            {month}
          </div>
        ))}
      </div>
      
      {/* Timeline chart */}
      <div style={styles.timelineChart}>
        {/* Frost overlay */}
        <div 
          style={{
            ...styles.frostOverlay,
            left: 0,
            width: `${(getDayOfYear(frostDates.lastSpring) / 365) * 100}%`,
          }}
        />
        <div 
          style={{
            ...styles.frostOverlay,
            left: `${(getDayOfYear(frostDates.firstFall) / 365) * 100}%`,
            width: `${100 - (getDayOfYear(frostDates.firstFall) / 365) * 100}%`,
          }}
        />
        
        {/* Today marker */}
        <div 
          style={{
            ...styles.todayLine,
            left: `${todayPosition}%`,
          }}
        >
          <span style={styles.todayLabel}>Today</span>
        </div>
        
        {/* Crop rows */}
        {plantings.length === 0 ? (
          <div style={styles.emptyTimeline}>
            <p>No crops planted yet!</p>
            <p style={styles.emptyTimelineHint}>Add crops to your beds to see the timeline.</p>
          </div>
        ) : (
          plantings.map((planting, i) => (
            <TimelineRow key={`${planting.bed}-${planting.square}-${i}`} planting={planting} />
          ))
        )}
      </div>
      
      <div style={styles.timelineLegend}>
        <div style={styles.legendItem}>
          <div style={{...styles.legendSwatch, backgroundColor: 'rgba(100, 181, 246, 0.3)'}} />
          <span>Frost risk period</span>
        </div>
        <div style={styles.legendItem}>
          <div style={{...styles.legendSwatch, backgroundColor: '#81c784'}} />
          <span>Planting window</span>
        </div>
        <div style={styles.legendItem}>
          <div style={{...styles.legendSwatch, backgroundColor: '#ffb74d'}} />
          <span>Growing</span>
        </div>
        <div style={styles.legendItem}>
          <div style={{...styles.legendSwatch, backgroundColor: '#e57373'}} />
          <span>Harvest window</span>
        </div>
      </div>
    </div>
  );
}

function TimelineRow({ planting }) {
  const { cropData, plantStart, plantEnd, harvestStart, harvestEnd, bed, square, plantingType } = planting;
  
  if (!plantStart) return null;
  
  const plantStartPos = (getDayOfYear(plantStart) / 365) * 100;
  const plantEndPos = (getDayOfYear(plantEnd) / 365) * 100;
  const harvestStartPos = (getDayOfYear(harvestStart) / 365) * 100;
  const harvestEndPos = Math.min((getDayOfYear(harvestEnd) / 365) * 100, 100);
  
  return (
    <div style={styles.timelineRow}>
      <div style={styles.timelineLabel}>
        <span style={styles.timelineCropEmoji}>{cropData.emoji}</span>
        <span style={styles.timelineCropName}>{cropData.name}</span>
        <span style={styles.timelineBedLabel}>{bed}</span>
        {plantingType === 'fall' && <span style={styles.fallBadge}>Fall</span>}
      </div>
      <div style={styles.timelineTrack}>
        {/* Planting window */}
        <div 
          style={{
            ...styles.timelineBar,
            ...styles.plantingBar,
            left: `${plantStartPos}%`,
            width: `${plantEndPos - plantStartPos}%`,
          }}
        />
        {/* Growing period */}
        <div 
          style={{
            ...styles.timelineBar,
            ...styles.growingBar,
            left: `${plantEndPos}%`,
            width: `${harvestStartPos - plantEndPos}%`,
          }}
        />
        {/* Harvest window */}
        <div 
          style={{
            ...styles.timelineBar,
            ...styles.harvestBar,
            left: `${harvestStartPos}%`,
            width: `${harvestEndPos - harvestStartPos}%`,
          }}
        />
      </div>
    </div>
  );
}

function CropGuide() {
  const coolCrops = Object.entries(CROPS).filter(([_, c]) => c.type === 'cool');
  const warmCrops = Object.entries(CROPS).filter(([_, c]) => c.type === 'warm');
  
  return (
    <div style={styles.guideContainer}>
      <div style={styles.guideSection}>
        <h2 style={styles.guideSectionTitle}>
          <span style={styles.guideIcon}>❄️</span>
          Cool Season Crops
        </h2>
        <p style={styles.guideSectionDesc}>
          Plant these in early spring (April) or late summer for fall harvest. 
          They can handle light frost.
        </p>
        <div style={styles.guideGrid}>
          {coolCrops.map(([key, crop]) => (
            <CropCard key={key} crop={crop} />
          ))}
        </div>
      </div>
      
      <div style={styles.guideSection}>
        <h2 style={styles.guideSectionTitle}>
          <span style={styles.guideIcon}>☀️</span>
          Warm Season Crops
        </h2>
        <p style={styles.guideSectionDesc}>
          Wait until after last frost (May 15) to plant these. 
          They need warm soil and air temperatures.
        </p>
        <div style={styles.guideGrid}>
          {warmCrops.map(([key, crop]) => (
            <CropCard key={key} crop={crop} />
          ))}
        </div>
      </div>
    </div>
  );
}

function CropCard({ crop }) {
  const plantingInfo = crop.transplantDate || crop.plantOutdoors;
  
  return (
    <div style={{...styles.cropCard, borderLeftColor: crop.color}}>
      <div style={styles.cropCardHeader}>
        <span style={styles.cropCardEmoji}>{crop.emoji}</span>
        <div>
          <h3 style={styles.cropCardName}>{crop.name}</h3>
          <span style={styles.cropCardDensity}>{crop.perSquare} per square foot</span>
        </div>
      </div>
      <div style={styles.cropCardDetails}>
        <div style={styles.cropCardDetail}>
          <span style={styles.detailLabel}>Days to harvest</span>
          <span style={styles.detailValue}>{crop.daysToHarvest}</span>
        </div>
        <div style={styles.cropCardDetail}>
          <span style={styles.detailLabel}>Plant</span>
          <span style={styles.detailValue}>
            {plantingInfo ? `${formatDateRange(plantingInfo.start)} – ${formatDateRange(plantingInfo.end)}` : '—'}
          </span>
        </div>
        {crop.fallPlanting && (
          <div style={styles.cropCardDetail}>
            <span style={styles.detailLabel}>Fall planting</span>
            <span style={styles.detailValue}>
              {formatDateRange(crop.fallPlanting.start)} – {formatDateRange(crop.fallPlanting.end)}
            </span>
          </div>
        )}
      </div>
      <p style={styles.cropCardNotes}>{crop.notes}</p>
    </div>
  );
}

function formatDateRange(dateStr) {
  const [month, day] = dateStr.split('-').map(Number);
  return `${MONTHS[month - 1]} ${day}`;
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f8f6f3',
    fontFamily: "'Source Sans 3', 'Segoe UI', sans-serif",
  },
  header: {
    background: 'linear-gradient(135deg, #2e5a1c 0%, #4a7c32 100%)',
    padding: '24px 32px',
    color: 'white',
  },
  headerContent: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '16px',
  },
  titleArea: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  title: {
    margin: 0,
    fontSize: '28px',
    fontWeight: 700,
    letterSpacing: '-0.5px',
  },
  zone: {
    fontSize: '14px',
    opacity: 0.85,
    fontWeight: 500,
  },
  frostInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    backgroundColor: 'rgba(255,255,255,0.15)',
    padding: '12px 20px',
    borderRadius: '8px',
  },
  frostDate: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  frostLabel: {
    fontSize: '11px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    opacity: 0.8,
  },
  frostValue: {
    fontSize: '16px',
    fontWeight: 600,
  },
  frostDivider: {
    opacity: 0.4,
  },
  tabs: {
    backgroundColor: 'white',
    borderBottom: '1px solid #e0e0e0',
    display: 'flex',
    padding: '0 32px',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  tab: {
    padding: '16px 24px',
    border: 'none',
    background: 'none',
    fontSize: '15px',
    fontWeight: 500,
    color: '#666',
    cursor: 'pointer',
    borderBottom: '3px solid transparent',
    transition: 'all 0.2s',
  },
  tabActive: {
    color: '#2e5a1c',
    borderBottomColor: '#2e5a1c',
  },
  main: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '24px 32px',
  },
  gardenTab: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  bedCard: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  bedHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
    flexWrap: 'wrap',
    gap: '12px',
  },
  bedNameInput: {
    fontSize: '20px',
    fontWeight: 600,
    border: 'none',
    borderBottom: '2px solid transparent',
    padding: '4px 0',
    background: 'transparent',
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  bedControls: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  sizeControl: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  sizeLabel: {
    fontSize: '13px',
    color: '#888',
  },
  sizeInput: {
    width: '48px',
    padding: '6px 8px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '14px',
    textAlign: 'center',
  },
  sizeUnit: {
    fontSize: '13px',
    color: '#888',
  },
  sizeDivider: {
    color: '#ccc',
    margin: '0 4px',
  },
  removeBtn: {
    width: '32px',
    height: '32px',
    border: 'none',
    background: '#fee',
    color: '#c00',
    borderRadius: '6px',
    fontSize: '20px',
    cursor: 'pointer',
    marginLeft: '8px',
  },
  bedStats: {
    display: 'flex',
    gap: '8px',
    fontSize: '13px',
    color: '#888',
    marginBottom: '16px',
  },
  bedGrid: {
    display: 'grid',
    gap: '4px',
    maxWidth: '100%',
  },
  square: {
    aspectRatio: '1',
    border: '2px solid #ddd',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'all 0.15s',
    minWidth: '60px',
    minHeight: '60px',
  },
  squareContent: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '2px',
    padding: '4px',
  },
  squareEmoji: {
    fontSize: '24px',
  },
  squareName: {
    fontSize: '10px',
    fontWeight: 500,
    textAlign: 'center',
    lineHeight: 1.2,
  },
  seasonToggle: {
    fontSize: '9px',
    padding: '2px 6px',
    border: 'none',
    borderRadius: '3px',
    color: 'white',
    cursor: 'pointer',
    marginTop: '2px',
  },
  emptySquare: {
    fontSize: '24px',
    color: '#ccc',
  },
  addBedBtn: {
    padding: '16px 24px',
    border: '2px dashed #ccc',
    borderRadius: '12px',
    background: 'transparent',
    color: '#666',
    fontSize: '15px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  
  // Modal styles
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: '16px',
    maxWidth: '600px',
    width: '100%',
    maxHeight: '80vh',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px 24px',
    borderBottom: '1px solid #eee',
  },
  modalTitle: {
    margin: 0,
    fontSize: '20px',
    fontWeight: 600,
  },
  modalClose: {
    width: '36px',
    height: '36px',
    border: 'none',
    background: '#f5f5f5',
    borderRadius: '50%',
    fontSize: '24px',
    cursor: 'pointer',
    color: '#666',
  },
  searchBar: {
    position: 'relative',
    padding: '16px 24px',
  },
  searchInput: {
    width: '100%',
    padding: '12px 40px 12px 16px',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    fontSize: '15px',
    outline: 'none',
    transition: 'border-color 0.2s',
    boxSizing: 'border-box',
  },
  searchClear: {
    position: 'absolute',
    right: '32px',
    top: '50%',
    transform: 'translateY(-50%)',
    width: '24px',
    height: '24px',
    border: 'none',
    background: '#e0e0e0',
    borderRadius: '50%',
    fontSize: '16px',
    cursor: 'pointer',
    color: '#666',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: '-8px',
  },
  filterBar: {
    display: 'flex',
    gap: '8px',
    padding: '16px 24px',
    borderBottom: '1px solid #eee',
  },
  filterBtn: {
    padding: '8px 16px',
    border: '1px solid #ddd',
    borderRadius: '20px',
    background: 'white',
    fontSize: '13px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  filterBtnActive: {
    backgroundColor: '#2e5a1c',
    color: 'white',
    borderColor: '#2e5a1c',
  },
  categoryBar: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
    padding: '12px 24px',
    borderBottom: '1px solid #eee',
    backgroundColor: '#fafafa',
  },
  categoryBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '6px 12px',
    border: '1px solid #e0e0e0',
    borderRadius: '16px',
    background: 'white',
    fontSize: '12px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  categoryBtnActive: {
    backgroundColor: '#4a7c32',
    color: 'white',
    borderColor: '#4a7c32',
  },
  categoryEmoji: {
    fontSize: '14px',
  },
  categoryName: {
    fontWeight: 500,
  },
  cropGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
    gap: '12px',
    padding: '24px',
    overflowY: 'auto',
  },
  cropOption: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '6px',
    padding: '16px 12px',
    border: '2px solid #ddd',
    borderRadius: '12px',
    background: 'white',
    cursor: 'pointer',
    transition: 'all 0.15s',
  },
  clearOption: {
    borderStyle: 'dashed',
    borderColor: '#ccc',
  },
  cropEmoji: {
    fontSize: '32px',
  },
  cropName: {
    fontSize: '14px',
    fontWeight: 500,
  },
  cropMeta: {
    fontSize: '11px',
    color: '#888',
  },
  
  // Timeline styles
  timelineContainer: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  timelineHeader: {
    marginBottom: '24px',
  },
  timelineTitle: {
    margin: '0 0 4px 0',
    fontSize: '20px',
    fontWeight: 600,
  },
  timelineSubtitle: {
    margin: 0,
    fontSize: '14px',
    color: '#888',
  },
  monthBar: {
    display: 'grid',
    gridTemplateColumns: 'repeat(12, 1fr)',
    marginBottom: '8px',
    marginLeft: '200px',
  },
  monthLabel: {
    fontSize: '12px',
    fontWeight: 500,
    color: '#666',
    textAlign: 'center',
  },
  timelineChart: {
    position: 'relative',
    minHeight: '200px',
  },
  frostOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(100, 181, 246, 0.15)',
    pointerEvents: 'none',
  },
  todayLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: '2px',
    backgroundColor: '#f44336',
    zIndex: 10,
  },
  todayLabel: {
    position: 'absolute',
    top: '-20px',
    left: '50%',
    transform: 'translateX(-50%)',
    fontSize: '11px',
    fontWeight: 600,
    color: '#f44336',
    whiteSpace: 'nowrap',
  },
  emptyTimeline: {
    textAlign: 'center',
    padding: '60px 20px',
    color: '#888',
  },
  emptyTimelineHint: {
    fontSize: '14px',
    marginTop: '8px',
  },
  timelineRow: {
    display: 'flex',
    alignItems: 'center',
    height: '40px',
    borderBottom: '1px solid #f0f0f0',
  },
  timelineLabel: {
    width: '200px',
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    paddingRight: '12px',
  },
  timelineCropEmoji: {
    fontSize: '18px',
  },
  timelineCropName: {
    fontSize: '13px',
    fontWeight: 500,
  },
  timelineBedLabel: {
    fontSize: '11px',
    color: '#888',
    marginLeft: 'auto',
  },
  fallBadge: {
    fontSize: '9px',
    padding: '2px 6px',
    backgroundColor: '#ff9800',
    color: 'white',
    borderRadius: '3px',
    marginLeft: '4px',
  },
  timelineTrack: {
    flex: 1,
    height: '100%',
    position: 'relative',
    backgroundColor: '#fafafa',
  },
  timelineBar: {
    position: 'absolute',
    top: '8px',
    height: '24px',
    borderRadius: '4px',
  },
  plantingBar: {
    backgroundColor: '#81c784',
  },
  growingBar: {
    backgroundColor: '#ffb74d',
  },
  harvestBar: {
    backgroundColor: '#e57373',
  },
  timelineLegend: {
    display: 'flex',
    gap: '24px',
    marginTop: '24px',
    paddingTop: '16px',
    borderTop: '1px solid #eee',
    flexWrap: 'wrap',
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '13px',
    color: '#666',
  },
  legendSwatch: {
    width: '16px',
    height: '16px',
    borderRadius: '4px',
  },
  
  // Guide styles
  guideContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '32px',
  },
  guideSection: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  guideSectionTitle: {
    margin: '0 0 8px 0',
    fontSize: '20px',
    fontWeight: 600,
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  guideIcon: {
    fontSize: '24px',
  },
  guideSectionDesc: {
    margin: '0 0 20px 0',
    fontSize: '14px',
    color: '#666',
  },
  guideGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '16px',
  },
  cropCard: {
    padding: '16px',
    backgroundColor: '#fafafa',
    borderRadius: '8px',
    borderLeft: '4px solid',
  },
  cropCardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '12px',
  },
  cropCardEmoji: {
    fontSize: '32px',
  },
  cropCardName: {
    margin: 0,
    fontSize: '16px',
    fontWeight: 600,
  },
  cropCardDensity: {
    fontSize: '12px',
    color: '#888',
  },
  cropCardDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    marginBottom: '12px',
  },
  cropCardDetail: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '13px',
  },
  detailLabel: {
    color: '#888',
  },
  detailValue: {
    fontWeight: 500,
  },
  cropCardNotes: {
    margin: 0,
    fontSize: '12px',
    color: '#666',
    fontStyle: 'italic',
    lineHeight: 1.4,
  },
};

export default GardenPlanner;
