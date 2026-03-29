/* ============================================
   Great Puzzles from the Past — Level Data
   10 European locations × 5 images each × 3 puzzles = massive replayability
   ============================================ */

const _U = (id) => `https://images.unsplash.com/photo-${id}?w=600&h=600&fit=crop&q=80`;

const LOCATIONS = [
    {
        id: 'paris', name: 'Paris', emoji: '🗼',
        description: 'The City of Light',
        images: [
            _U('1502602898657-3e91760cbb34'),
            _U('1499856871958-5b9627545d1a'),
            _U('1478391679764-b2d8b3cd1e94'),
            _U('1431274172761-fca41d930114'),
            _U('1522093007474-d86e9bf7ba6f')
        ],
        puzzles: [
            { type: 'rotation', label: 'Rotation', icon: '🔄', gridSize: 3, starTimes: [60, 120, 999] },
            { type: 'slider', label: 'Slider', icon: '🔲', gridSize: 3, starTimes: [90, 180, 999] },
            { type: 'jigsaw', label: 'Jigsaw', icon: '🧩', gridSize: 3, starTimes: [90, 180, 999] } ,
            { type: 'lens', label: 'Lens', icon: '🔍', gridSize: 3, starTimes: [90, 180, 999] }
        ]
    },
    {
        id: 'rome', name: 'Rome', emoji: '🏛️',
        description: 'The Eternal City',
        images: [
            _U('1552832230-c0197dd311b5'),
            _U('1525874684015-58379d421a52'),
            _U('1529260830199-42c24126f198'),
            _U('1515542622106-78bda8ba0e5b'),
            _U('1531572753322-ad063cecc140')
        ],
        puzzles: [
            { type: 'rotation', label: 'Rotation', icon: '🔄', gridSize: 3, starTimes: [60, 120, 999] },
            { type: 'slider', label: 'Slider', icon: '🔲', gridSize: 3, starTimes: [90, 180, 999] },
            { type: 'jigsaw', label: 'Jigsaw', icon: '🧩', gridSize: 3, starTimes: [90, 180, 999] } ,
            { type: 'lens', label: 'Lens', icon: '🔍', gridSize: 3, starTimes: [90, 180, 999] }
        ]
    },
    {
        id: 'barcelona', name: 'Barcelona', emoji: '🌇',
        description: 'The Heart of Catalonia',
        images: [
            _U('1583422409516-2895a77efded'),
            _U('1539037116277-4db20889f2d7'),
            _U('1523531294919-4bcd7c65e216'),
            _U('1562883676-8c7feb83f09b'),
            _U('1464790719320-516ecd75af6c')
        ],
        puzzles: [
            { type: 'rotation', label: 'Rotation', icon: '🔄', gridSize: 4, starTimes: [90, 180, 999] },
            { type: 'slider', label: 'Slider', icon: '🔲', gridSize: 3, starTimes: [90, 180, 999] },
            { type: 'jigsaw', label: 'Jigsaw', icon: '🧩', gridSize: 4, starTimes: [120, 240, 999] } ,
            { type: 'lens', label: 'Lens', icon: '🔍', gridSize: 4, starTimes: [120, 240, 999] }
        ]
    },
    {
        id: 'prague', name: 'Prague', emoji: '🏰',
        description: 'The City of a Hundred Spires',
        images: [
            _U('1541849546-216549ae216d'),
            _U('1519677100203-a0e668c92439'),
            _U('1592906209472-a36b1f3782ef'),
            _U('1562512116-a7f899e7f36e'),
            _U('1458150945489-3b6325e12d11')
        ],
        puzzles: [
            { type: 'rotation', label: 'Rotation', icon: '🔄', gridSize: 4, starTimes: [90, 180, 999] },
            { type: 'slider', label: 'Slider', icon: '🔲', gridSize: 4, starTimes: [120, 240, 999] },
            { type: 'jigsaw', label: 'Jigsaw', icon: '🧩', gridSize: 4, starTimes: [120, 240, 999] } ,
            { type: 'lens', label: 'Lens', icon: '🔍', gridSize: 4, starTimes: [120, 240, 999] }
        ]
    },
    {
        id: 'amsterdam', name: 'Amsterdam', emoji: '🌷',
        description: 'The Venice of the North',
        images: [
            _U('1534351590666-13e3e96b5017'),
            _U('1468436139062-f60a71c5c892'),
            _U('1583037189850-1921ae7c6c22'),
            _U('1512470876878-a48e4cf2241f'),
            _U('1576924542622-772281b13aa8')
        ],
        puzzles: [
            { type: 'rotation', label: 'Rotation', icon: '🔄', gridSize: 4, starTimes: [90, 180, 999] },
            { type: 'slider', label: 'Slider', icon: '🔲', gridSize: 4, starTimes: [120, 240, 999] },
            { type: 'jigsaw', label: 'Jigsaw', icon: '🧩', gridSize: 4, starTimes: [120, 240, 999] } ,
            { type: 'lens', label: 'Lens', icon: '🔍', gridSize: 4, starTimes: [120, 240, 999] }
        ]
    },
    {
        id: 'vienna', name: 'Vienna', emoji: '🎶',
        description: 'The City of Music',
        images: [
            _U('1516550893923-42d28e5677af'),
            _U('1609856878074-cf31e21ccb6b'),
            _U('1573599852326-2d4da0bbe613'),
            _U('1577001693445-a27c5be15e92'),
            _U('1609860282117-0de77e3a0837')
        ],
        puzzles: [
            { type: 'rotation', label: 'Rotation', icon: '🔄', gridSize: 4, starTimes: [90, 180, 999] },
            { type: 'slider', label: 'Slider', icon: '🔲', gridSize: 4, starTimes: [120, 240, 999] },
            { type: 'jigsaw', label: 'Jigsaw', icon: '🧩', gridSize: 4, starTimes: [120, 240, 999] } ,
            { type: 'lens', label: 'Lens', icon: '🔍', gridSize: 4, starTimes: [120, 240, 999] }
        ]
    },
    {
        id: 'santorini', name: 'Santorini', emoji: '🏖️',
        description: 'Jewel of the Aegean',
        images: [
            _U('1570077188670-e3a8d69ac5ff'),
            _U('1613395877344-13d4a8e0d49e'),
            _U('1533105079780-92b9be482077'),
            _U('1601581875309-fafbf2d3ed3a'),
            _U('1504512485720-7d83a16ee930')
        ],
        puzzles: [
            { type: 'rotation', label: 'Rotation', icon: '🔄', gridSize: 5, starTimes: [120, 240, 999] },
            { type: 'slider', label: 'Slider', icon: '🔲', gridSize: 4, starTimes: [120, 240, 999] },
            { type: 'jigsaw', label: 'Jigsaw', icon: '🧩', gridSize: 5, starTimes: [150, 300, 999] } ,
            { type: 'lens', label: 'Lens', icon: '🔍', gridSize: 5, starTimes: [150, 300, 999] }
        ]
    },
    {
        id: 'london', name: 'London', emoji: '🎡',
        description: 'The Heart of Britain',
        images: [
            _U('1513635269975-59663e0ac1ad'),
            _U('1486299267070-83823f5448dd'),
            _U('1520986606214-8b456906c813'),
            _U('1505761671935-60b3a7427bad'),
            _U('1448906654166-444d494666b3')
        ],
        puzzles: [
            { type: 'rotation', label: 'Rotation', icon: '🔄', gridSize: 5, starTimes: [120, 240, 999] },
            { type: 'slider', label: 'Slider', icon: '🔲', gridSize: 4, starTimes: [120, 240, 999] },
            { type: 'jigsaw', label: 'Jigsaw', icon: '🧩', gridSize: 5, starTimes: [150, 300, 999] } ,
            { type: 'lens', label: 'Lens', icon: '🔍', gridSize: 5, starTimes: [150, 300, 999] }
        ]
    },
    {
        id: 'athens', name: 'Athens', emoji: '🏛️',
        description: 'The Cradle of Civilization',
        images: [
            _U('1555993539-1732b0258235'),
            _U('1603565816030-6b389eeb23cb'),
            _U('1608346128025-1896b97a6fa7'),
            _U('1563282234-f98d89e82f35'),
            _U('1600785990-de3b8e943d91')
        ],
        puzzles: [
            { type: 'rotation', label: 'Rotation', icon: '🔄', gridSize: 5, starTimes: [120, 240, 999] },
            { type: 'slider', label: 'Slider', icon: '🔲', gridSize: 5, starTimes: [180, 360, 999] },
            { type: 'jigsaw', label: 'Jigsaw', icon: '🧩', gridSize: 5, starTimes: [150, 300, 999] } ,
            { type: 'lens', label: 'Lens', icon: '🔍', gridSize: 5, starTimes: [150, 300, 999] }
        ]
    },
    {
        id: 'aurora', name: 'Northern Lights', emoji: '🌌',
        description: 'Nature\'s Light Show',
        images: [
            _U('1531366936337-7c912a4589a7'),
            _U('1483347756197-71ef80e95f73'),
            _U('1579033461380-adb47c3eb938'),
            _U('1494529540113-6000cd5ff156'),
            _U('1507400492013-162706c8c05e')
        ],
        puzzles: [
            { type: 'rotation', label: 'Rotation', icon: '🔄', gridSize: 5, starTimes: [120, 240, 999] },
            { type: 'slider', label: 'Slider', icon: '🔲', gridSize: 5, starTimes: [180, 360, 999] },
            { type: 'jigsaw', label: 'Jigsaw', icon: '🧩', gridSize: 5, starTimes: [180, 360, 999] } ,
            { type: 'lens', label: 'Lens', icon: '🔍', gridSize: 5, starTimes: [180, 360, 999] }
        ]
    }
];

const PUZZLE_DESCRIPTIONS = {
    rotation: 'Tap tiles to rotate them into place',
    slider: 'Slide tiles to complete the picture',
    jigsaw: 'Drag pieces onto the board',
    lens: 'Peek through the lens, swap tiles'
};
