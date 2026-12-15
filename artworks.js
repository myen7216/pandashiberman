// Creation dates and camera timestamps are separate. Unrecorded dates stay null.
const works = [
  {
    "id": 5983,
    "width": 1500, "height": 1500,
    "title": "A Small Flame",
    "created": null,
    "photographed": "26 February 2026",
    "materials": "Paint on canvas",
    "description": "A single candle stands on orange cloth between an onion and a loaf of bread. The folds pull toward the green candlestick, the only upright shape against the bright yellow ground."
  },
  {
    "id": 5982,
    "width": 1500, "height": 1500,
    "title": "Night Watch",
    "created": null,
    "photographed": "26 February 2026",
    "materials": "Paint",
    "description": "A candle casts a blue light over bread, an onion and the ripples of cloth beneath them. The small white flame is the brightest point in a scene built almost entirely from shades of blue."
  },
  {
    "id": 5971,
    "width": 1196, "height": 1500,
    "title": "Citrus Sky",
    "created": null,
    "photographed": "22 April 2024",
    "materials": "Paint",
    "description": "A bright slice of orange floats in a swirl of deep blue. Smaller circles and trails of gold dots follow the curves around it."
  },
  {
    "id": 5972,
    "width": 1500, "height": 1500,
    "title": "Rolling Hills",
    "created": "7 June 2024",
    "photographed": "18 June 2024",
    "materials": "Paint",
    "description": "A narrow stream threads through folds of olive grass. Above the hills, a flock of birds crosses a break in the grey clouds."
  },
  {
    "id": 5963,
    "width": 1500, "height": 1185,
    "title": "Red Current",
    "created": null,
    "photographed": "15 March 2023",
    "materials": "Paint on canvas",
    "description": "Thick red strokes loop across a blue field. Fine straight lines divide the surface into sections, but the loops keep crossing their boundaries."
  },
  {
    "id": 5970,
    "width": 1176, "height": 1500,
    "title": "Electric Blue",
    "created": "March 2024",
    "photographed": "30 March 2024",
    "materials": "Paint on canvas",
    "description": "Lightning forks down through a blue storm cloud and briefly lights the horizon. A scattering of small blue flowers follows the slope in the foreground."
  },
  {
    "id": 5985,
    "width": 1500, "height": 1107,
    "title": "Pink Signal",
    "created": null,
    "photographed": "6 April 2026",
    "materials": "Paint",
    "description": "A rounded pink form rises in front of a tangle of orange and blue ribbons. Thin pale marks curl across its surface, repeating the larger curves behind it."
  },
  {
    "id": 5959,
    "width": 1500, "height": 1125,
    "title": "Last Apple",
    "created": null,
    "photographed": "2 April 2022",
    "materials": "Colour on paper",
    "description": "A red apple rests on a dark strip of shadow. Green and yellow strokes wrap around the fruit, with a soft wash of orange behind it."
  },
  {
    "id": 5965,
    "width": 1200, "height": 1500,
    "title": "The Long Way",
    "created": "August 2023",
    "photographed": "2 August 2023",
    "materials": "Paint on canvas",
    "description": "A pink road rises between two banks of trees. Tiny birds cross an expanse of broken cloud above the bend."
  },
  {
    "id": 5991,
    "width": 1200, "height": 1500,
    "title": "After Dark",
    "created": null,
    "photographed": "20 October 2023",
    "materials": "Paint on canvas",
    "description": "Moonlight picks out a waterfall in a violet forest. A small orange face glows among the rocks on the right."
  },
  {
    "id": 5974,
    "width": 1500, "height": 1263,
    "title": "Good Fortune",
    "created": null,
    "photographed": "13 November 2024",
    "materials": "Colour on paper",
    "description": "Four orange segments sit in a loose row. Drops of turquoise, coral and ochre scatter across the open paper around them."
  },
  {
    "id": 5988,
    "width": 1412, "height": 1500,
    "title": "Kaleidoscope",
    "created": null,
    "photographed": "30 January 2025",
    "materials": "Colour on paper",
    "description": "Concentric rings, dotted lines and small bursts of colour radiate from a dense centre. Several of the dots trail away like strings of beads."
  },
  {
    "id": 5968,
    "width": 1128, "height": 1500,
    "title": "Stone Arch",
    "created": null,
    "photographed": "22 December 2023",
    "materials": "Paint",
    "description": "A tall arch stands above a pile of rounded stones. Through its opening, a strip of sky connects the rocks below to the clouds overhead."
  },
  {
    "id": 5984,
    "width": 1099, "height": 1500,
    "title": "Green Current",
    "created": null,
    "photographed": "17 March 2026",
    "materials": "Paint",
    "description": "Long blue and red contours wind through a textured green field. Smaller shapes crowd together along the edges of the curves."
  },
  {
    "id": 5981,
    "width": 1500, "height": 1125,
    "title": "Over the Valley",
    "created": null,
    "photographed": "14 December 2025",
    "materials": "Paint on canvas",
    "description": "A tree leans over the edge of a green valley. In the distance, a small patch of red breaks through layers of dark blue cloud."
  },
  {
    "id": 5986,
    "width": 1500, "height": 1500,
    "title": "Squidapus",
    "created": "2025",
    "photographed": "17 January 2025",
    "materials": "Print on paper",
    "description": "A purple creature with a curled arm and round eyes stretches across the page. Blocks of orange, yellow and blue overlap along its edges. The title is handwritten beneath the print."
  },
  {
    "id": 5966,
    "width": 1500, "height": 1125,
    "title": "Open Water",
    "created": null,
    "photographed": "23 October 2023",
    "materials": "Paint on canvas",
    "description": "A level horizon divides dark water from a bank of grey clouds. The photograph shows the painting on its easel, with brushes and a lamp beside it."
  },
  {
    "id": 5964,
    "width": 1125, "height": 1500,
    "title": "Chalk Garden",
    "created": null,
    "photographed": "16 June 2023",
    "materials": "Chalk on a chalkboard",
    "description": "A butterfly hovers above a cluster of flowers. Fine white lines trace clouds across the green of the board."
  },
  {
    "id": 5979,
    "width": 1125, "height": 1500,
    "title": "A World in Glass",
    "created": null,
    "photographed": "23 September 2025",
    "materials": "Paint on a circular surface",
    "description": "A path crosses green fields beneath a wide sky. The horizon bends near the rim of the round surface, enclosing the landscape in a circle."
  },
  {
    "id": 5967,
    "width": 1500, "height": 1125,
    "title": "Forest Study",
    "created": null,
    "photographed": "4 November 2023",
    "materials": "Paint on paper",
    "description": "Pale green washes build into a stand of evergreens. The open set of colours above the page echoes the shifting greens in the trees."
  },
  {
    "id": 5995,
    "width": 1500, "height": 1125,
    "title": "Pink Signal II",
    "created": null,
    "photographed": "17 March 2026",
    "materials": "Paint",
    "description": "A pale pink column fills the foreground. Behind it, red arches and blue bands cross a dark field, with fine lines curling in the gaps."
  },
  {
    "id": 5989,
    "width": 1125, "height": 1500,
    "title": "Wire Study I",
    "created": null,
    "photographed": "17 September 2025",
    "materials": "Wire",
    "description": "A dark cylindrical form balances between two lighter wire structures. The open sides let the outlines of all three shapes show through one another."
  },
  {
    "id": 5975,
    "width": 1500, "height": 1249,
    "title": "Good Fortune II",
    "created": null,
    "photographed": "13 November 2024",
    "materials": "Colour on paper",
    "description": "Four apple slices cast soft shadows on a speckled ground. Fine red edges trace the shapes of the pale yellow fruit."
  },
  {
    "id": 5990,
    "width": 1125, "height": 1500,
    "title": "Wire Study II",
    "created": null,
    "photographed": "17 September 2025",
    "materials": "Wire",
    "description": "From this angle the open base appears almost square. Above it, the darker middle section tilts away from the fine wire rim at the top."
  },
  {
    "id": 5976,
    "width": 1125, "height": 1500,
    "title": "Sketchbook in Colour",
    "created": null,
    "photographed": "16 January 2025",
    "materials": "Colour on paper",
    "description": "Two drinks share a sketchbook page with fruit, arrows and small handwritten marks. Repeated outlines in contrasting colours make the edges vibrate."
  },
  {
    "id": 1115,
    "width": 1500, "height": 1124,
    "title": "Sepia Study",
    "created": null,
    "photographed": "12 November 2025",
    "materials": "Line drawing on paper",
    "description": "Everyday objects appear in a series of small diagrams on a brown ground. Fine marks and long guide lines connect a lamp, a grater and other objects."
  },
  {
    "id": 5962,
    "width": 843, "height": 1500,
    "title": "Two Figures",
    "created": null,
    "photographed": "12 March 2023",
    "materials": "Paint and drawn outlines",
    "description": "Two dark-haired figures face a patch of blue sky. The lower half remains in outline, showing how the scene takes shape."
  },
  {
    "id": 5977,
    "width": 1500, "height": 1500,
    "title": "The Long Way II",
    "created": null,
    "photographed": "31 January 2025",
    "materials": "Paint on canvas",
    "description": "A second view of the road study shows the full sweep of the sky. The pale road narrows to a point between pink and green slopes."
  },
  {
    "id": 5980,
    "width": 1500, "height": 1125,
    "title": "Monochrome Study",
    "created": null,
    "photographed": "24 November 2025",
    "materials": "Print on paper",
    "description": "A dark rectangle sits inside a wide paper margin. Dense grain on the left gives way to lighter outlines and overlapping shapes on the right."
  },
  {
    "id": 5994,
    "width": 1125, "height": 1500,
    "title": "In Progress",
    "created": null,
    "photographed": "15 March 2026",
    "materials": "Paint on folded panels",
    "description": "The side panels fold out from a red and blue centre. A crescent moon appears on the left, while loose curling lines map out the middle panel."
  },
  {
    "id": 5960,
    "width": 1500, "height": 1130,
    "title": "On the Calendar",
    "created": null,
    "photographed": "18 May 2022",
    "materials": "Colour on a calendar page",
    "description": "A curled green shape and a small red sphere interrupt the printed calendar grid. A fine winding line connects the drawing to the marks around it."
  },
  {
    "id": 5987,
    "width": 1500, "height": 1077,
    "title": "Duet",
    "created": null,
    "photographed": "26 January 2025",
    "materials": "Colour on paper",
    "description": "One musician stands at a keyboard while another jumps with a guitar. Their bright outlines stand out against a soft purple sky and green hills."
  },
  {
    "id": 5969,
    "width": 245, "height": 1500,
    "title": "Along the Edge",
    "created": null,
    "photographed": "15 March 2024",
    "materials": "Paint",
    "description": "A narrow vertical strip frames a steep green slope against a clouded sky. The trees follow the edge of the cliff almost to the top."
  },
  {
    "id": 5993,
    "width": 1125, "height": 1500,
    "title": "Sketchbook Study",
    "created": null,
    "photographed": "18 November 2024",
    "materials": "Line drawing on paper",
    "description": "A small folded shape fills the corner of a sketchbook page. Short strokes shade the edges and pick out repeating faces on the surface."
  },
  {
    "id": "FullSizeRender",
    "width": 1500, "height": 1125,
    "title": "Comic Strip",
    "created": null,
    "photographed": "21 December 2022",
    "materials": "Line and colour on paper",
    "description": "A sequence of hand-drawn panels follows a blue-haired character through a room and out into a landscape. A bright yellow burst interrupts the first row."
  },
  {
    "id": 5978,
    "width": 693, "height": 1500,
    "title": "At the Easel",
    "created": null,
    "photographed": "7 June 2025",
    "materials": "Paint on canvas",
    "description": "This studio view shows a green valley on the easel. A line of distant trees separates the rolling hills from a sky full of pale clouds."
  },
  {
    "id": 5992,
    "width": 1200, "height": 1500,
    "title": "Studio Table",
    "created": null,
    "photographed": "2 October 2022",
    "materials": "Paint on paper",
    "description": "Brushes, paint and a sheet of mixing paper surround a small night scene. White birds pass over a patch of light reflected on the water."
  }
]

// Keep each collection in the curated artwork order above.
export const collections = [
  {
    slug:'all-works', name:'All Works', paint:'#fffdf6',
    description:'Panda’s paintings, prints and drawings share this space with sketchbook pages and works in progress. Follow a colour or a familiar shape from one piece to the next.'
  },
  {
    slug:'inking', name:'Inking', paint:'#085bc2', ids:[1115,5986,5976,5980,5960,5993,'FullSizeRender'],
    description:'Inking uses a pen or brush to define shapes with ink. A single line can trace an edge. A cluster of short strokes can turn that edge into a shadow.'
  },
  {
    slug:'still-life', name:'Still Life', paint:'#ec820b', ids:[5983,5982,5959,5974,5975,5979],
    description:'Still life is the art of arranging and depicting everyday objects. A candle, an onion and a loaf of bread become a study of how light falls across a table.'
  },
  {
    slug:'landscape', name:'Landscape', paint:'#079f46', ids:[5972,5970,5965,5991,5968,5981,5966,5964,5967,5977,5969],
    description:'A landscape shows a place through the artist’s eyes. A winding path can lead you into the distance, while a change in colour can tell you the time of day.'
  },
  {
    slug:'abstract', name:'Abstract', paint:'#8749ba', ids:[5971,5963,5985,5988,5984,5995],
    description:'Abstract art uses colour, line and shape to suggest a feeling or a sense of movement. Try following one colour as it disappears and returns across the picture.'
  },
  {
    slug:'wip', name:'Work in Progress', paint:'#ef4983', ids:[5989,5990,5962,5994,5987,5978,5992],
    description:'A work in progress offers a glimpse of a piece as it takes shape. Here you can see the first layers of paint, the colours mixed at the table and the canvas still on the easel.'
  }
]
for(const category of collections){
  category.works = category.ids ? works.filter(({id}) => category.ids.includes(id)) : works
}
