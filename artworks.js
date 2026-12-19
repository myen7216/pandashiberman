// Creation dates and camera timestamps are separate. Unrecorded dates stay null.
// The first artwork below is also the blurred background for All Works.
const works = [
  {
    "id": 6587, "framed": true,
    "width": 1204, "height": 1500,
    "title": "Play",
    "created": "December 2026",
    "photographed": "11 December 2026",
    "materials": "Acrylic on canvas",
    "description": "I almost left this painting as just the background because I really liked how the colours blended, and the brush strokes flowed. Ultimately I decided to add the spirals and the brush strokes on top because I was feeling playful."
  },
  {
    "id": 5983,
    "width": 1500, "height": 1500,
    "title": "Still Life Study 1.1",
    "created": "February 2026",
    "photographed": "26 February 2026",
    "materials": "Acrylic on canvas",
    "description": "A single candle stands on orange cloth between an onion and a loaf of bread. The folds pull toward the green candlestick, the only upright shape against the bright yellow ground."
  },
  {
    "id": 5982,
    "width": 1500, "height": 1500,
    "title": "Still Life Study 1.2",
    "created": "February 2026",
    "photographed": "26 February 2026",
    "materials": "Acrylic on canvas",
    "description": "A candle casts a blue light over bread, an onion and the ripples of cloth beneath them. The small white flame is the brightest point in a scene built almost entirely from shades of blue."
  },
  {
    "id": 5971,
    "width": 1196, "height": 1500,
    "title": "My Oranges Went Bad On The Blue China Plate",
    "created": "April 2024",
    "photographed": "22 April 2024",
    "materials": "Mixed media on canvas",
    "description": "The oranges gave me visions."
  },
  {
    "id": 5972,
    "width": 1500, "height": 1500,
    "title": "A Long Way Home",
    "created": "June 2024",
    "photographed": "20 June 2024",
    "materials": "Acrylic on canvas",
    "description": "Have you ever gotten off the bus in front of your house, but then you had to go pee? On the walk to your house, you felt like the stretch of road just kept getting longer and longer, and you had to keep holding your pee in. Yeah, I wonder how this guy feels when he goes home."
  },
  {
    "id": 5963,
    "width": 1500, "height": 1185,
    "title": "Red Sea",
    "created": "March 2023",
    "photographed": "15 March 2023",
    "materials": "Acrylic on canvas",
    "description": "During the time of creating this painting, I was really interested in this one painter who goes by V? and her work that she would put on the internet. I really wanted to imitate and recreate something that reminded me of her work."
  },
  {
    "id": 5970,
    "width": 1176, "height": 1500,
    "title": "Don't Swim Here!",
    "created": "March 2024",
    "photographed": "30 March 2024",
    "materials": "Acrylic on canvas",
    "description": "Made this for my mom."
  },
  {
    "id": 5985,
    "width": 1500, "height": 1107,
    "title": "Aseizure",
    "created": "April 2026",
    "photographed": "6 April 2026",
    "materials": "Acrylic on canvas",
    "description": "I originally created an abstract 3D sculpture that looked somewhat like this painting. I then took a photo of my sculpture and used it as a reference to create this abstract painting."
  },
  {
    "id": 5995,
    "width": 1500, "height": 1125,
    "title": "Aseizure Diorama",
    "created": "March 2026",
    "photographed": "17 March 2026",
    "materials": "Acrylic on cardboard and construction paper (3D)",
    "description": "Diorama I used as reference for my painting 'Aseizure'."
  },
  {
    "id": 5959,
    "width": 1500, "height": 1125,
    "title": "Apple Study",
    "created": "April 2022",
    "photographed": "2 April 2022",
    "materials": "Acrylic on paper",
    "description": "Acrylic study I did on an apple in high school."
  },
  {
    "id": 5965,
    "width": 1200, "height": 1500,
    "title": "Crisis",
    "created": "June 2023",
    "photographed": "2 August 2023",
    "materials": "Acrylic on canvas",
    "description": "This painting was created to pair with my essay I wrote in high school about climate change. In the painting, I wanted to display a contrast between an industrial, polluted world and nature and greenery. "
  },
  {
    "id": 5991,
    "width": 1200, "height": 1500,
    "title": "Spooky Seezon",
    "created": "October 2023",
    "photographed": "20 October 2023",
    "materials": "Acrylic on canvas",
    "description": "Something to get into the Halloween spirit."},
  {
    "id": 5975,
    "width": 1500, "height": 1263,
    "title": "Apples...",
    "created": "November 2024",
    "photographed": "13 November 2024",
    "materials": "Acrylic on unstretched canvas",
    "description": "These paintings were created using popsicle sticks and eyedroppers for the splatter effect. The tediousness of painting on unprimed canvas reminded me of how hardworking certain people in my life are such as my mother, which is why I wanted to depict cut and peeled fruit in my paintings, as a reminder of the things that she does for me."
  },
  {
    "id": 5974,
    "width": 1500, "height": 1249,
    "title": "...and Oranges",
    "created": "November 2024",
    "photographed": "13 November 2024",
    "materials": "Acrylic on unstretched canvas",
    "description": "These paintings were created using popsicle sticks and eyedroppers for the splatter effect. The tediousness of painting on unprimed canvas reminded me of how hardworking certain people in my life are such as my mother, which is why I wanted to depict cut and peeled fruit in my paintings, as a reminder of the things that she does for me."
  },
  {
    "id": 5988,
    "width": 1412, "height": 1500,
    "title": "Kaleidoscope",
    "created": "January 2025",
    "photographed": "30 January 2025",
    "materials": "Pencil crayon on paper",
    "description": "Doodle I made in my sketchbook. Hope you like it!"
  },
  {
    "id": 5968, "version": 2,
    "width": 821, "height": 1081,
    "title": "Distancing Away",
    "created": "December 2023",
    "photographed": "22 December 2023",
    "materials": "Acrylic on hardboard",
    "description": "This painting took me a really long time to finish. I started it at the beginning of the year, and it took me a whole year to get it to its current final result. This was a period of time when I really liked painting clouds, so I spent a long time on the background. I wanted to create something that contrasted with the organic shapes of the clouds, so I thought of creating something structural and man-made, hence the arch."
  },
  {
    "id": 5984,
    "width": 1099, "height": 1500,
    "title": "Bacteria Culture",
    "created": "October 2025",
    "photographed": "17 March 2026",
    "materials": "Acrylic and clay on canvas",
    "description": "I wanted to make something bright, colourful and playful in shape.. I experimented with putting air dry clay on canvas to create a 3-D aspect to my painting."
  },
  {
    "id": 5981,
    "width": 1500, "height": 1125,
    "title": "Fly",
    "created": "November 2025",
    "photographed": "14 December 2025",
    "materials": "Acrylic on canvas",
    "description": "I bet you wish you were that bird."
  },
  {
    "id": 5986,
    "width": 1500, "height": 1500,
    "title": "Squidapus",
    "created": "January 2025",
    "photographed": "17 January 2025",
    "materials": "Reduction print on paper",
    "description": "Shout out to Ayanle (billy t rebel) for designing Squidapus."
  },
  {
    "id": 5964,
    "width": 1125, "height": 1500,
    "title": "Wallflower",
    "created": "March 2023 - June 2023",
    "photographed": "16 June 2023",
    "materials": "Chalk on chalkboard",
    "description": "This is what I do instead of paying attention to grade 10 history. This drawing will never be complete because it no longer exists."
  },
  {
    "id": 5966,
    "width": 1500, "height": 1125,
    "title": "Water and Clouds",
    "created": "WIP",
    "photographed": "23 October 2023",
    "materials": "Acrylic on canvas",
    "description": "WIP"
  },
  {
    "id": 5979,
    "width": 1125, "height": 1500,
    "title": "The World is My Buffet",
    "created": "September 2025",
    "photographed": "23 September 2025",
    "materials": "Acrylic on a paper plate",
    "description": "Just something I wanted to do for fun. Also, I love Adela."
  },
  {
    "id": 5967,
    "width": 1500, "height": 1125,
    "title": "Creeping in Behind You",
    "created": "November 2023",
    "photographed": "4 November 2023",
    "materials": "Watercolour on paper",
    "description": "I love scenery with lots of green and trees, and I wanted to experiment with creating a fog effect in watercolour."
  },
  {
    "id": 5989,
    "width": 1125, "height": 1500,
    "title": "Tipping Cake",
    "created": "September 2025",
    "photographed": "17 September 2025",
    "materials": "Bamboo sticks and hot glue",
    "description": "It was my first time using these materials as a medium for art. I wanted to create an illusion of stiff items bending and breaking, and creating an illusion of instability."
  },
  {
    "id": 5976,
    "width": 1125, "height": 1500,
    "title": "My Favourite Sketchbook Page",
    "created": "January 2025",
    "photographed": "16 January 2025",
    "materials": "Pencil crayon and marker on paper",
    "description": "I love my sketchbook!"
  },
  {
    "id": 1115,
    "width": 1500, "height": 1124,
    "title": "Inventions",
    "created": "November 2025",
    "photographed": "12 November 2025",
    "materials": "India ink on paper",
    "description": "An inventor procrastinates mock up illustrations for his boss. He completes them five minutes before he has to leave for the train. There's no time to wrap his paper up to protect it. He takes it out in the rain and the ink splatters everywhere from the wind. His paper gets soaked and this is all he has to show to his boss."
  },
  {
    "id": 5962,
    "width": 843, "height": 1500,
    "title": "Mountain Friends",
    "created": "March 2023",
    "photographed": "12 March 2023",
    "materials": "Acrylic on drywall",
    "description": "This painting no longer exists because the basement was renovated."
  },
  {
    "id": 5980, "version": 2,
    "width": 1500, "height": 1125,
    "title": "City in The Sky",
    "created": "November 2025",
    "photographed": "24 November 2025",
    "materials": "Charcoal, graphite, printing ink, and india ink on paper",
    "description": "My boyfriend likes this one."
  },
  {
    "id": 5994,
    "width": 1125, "height": 1500,
    "title": "In Progress for Aseizure Diorama",
    "created": "WIP",
    "photographed": "15 March 2026",
    "materials": "Paint on cardboard",
    "description": "This is a glimpse into my process."
  },
  {
    "id": 5960,
    "width": 1500, "height": 1130,
    "title": "On the Wall",
    "created": "May 2022",
    "photographed": "18 May 2022",
    "materials": "Marker on particle board",
    "description": "Coloured on the inner layers of the wall during construction. I'm never gonna see her again."
  },
  {
    "id": 5987,
    "width": 1500, "height": 1077,
    "title": "For Jaime",
    "created": "July 2024",
    "photographed": "26 January 2025",
    "materials": "Mixed media on canvas",
    "description": "I'm in a band with Jaime and I love her."
  },
  {
    "id": 5969,
    "width": 245, "height": 1500,
    "title": "Edge of the Cliff",
    "created": "March 2024",
    "photographed": "15 March 2024",
    "materials": "Acrylic on paper",
    "description": "Commisioned to fit a window at Tangerine Bank office building in Toronto, hence the orange tree."
  },
  {
    "id": 5993,
    "width": 1125, "height": 1500,
    "title": "My Pencil Case",
    "created": "October 2024",
    "photographed": "18 November 2024",
    "materials": "Graphite on paper",
    "description": "Sketchbook doodle."
  },
  {
    "id": "FullSizeRender", "version": 2,
    "width": 1172, "height": 1501,
    "title": "Tubby's Adventures",
    "created": "December 2022",
    "photographed": "21 December 2022",
    "materials": "Ink on paper",
    "description": "I wonder where he will go."
  },
  {
    "id": 5978, "framed": true,
    "width": 828, "height": 1099,
    "title": "Purple Haze",
    "created": "June 2025",
    "photographed": "7 June 2025",
    "materials": "Acrylic on canvas",
    "description": "Progress on one of my landscapes that I created for a friend."
  }
]

// Each collection's ids set its gallery order. The first ID also sets its blurred intro background.
export const collections = [
  {
    slug:'all-works', name:'All Works', paint:'#fffdf6',
    description:'Panda’s paintings, prints and drawings share this space with sketchbook pages and works in progress. Follow a colour or a familiar shape from one piece to the next.'
  },
  {
    slug:'inking', name:'Inking', paint:'#085bc2', ids:[5986,1115,5980,'FullSizeRender'],
    description:'Inking uses a pen or brush to define shapes with ink. A single line can trace an edge. A cluster of short strokes can turn that edge into a shadow.'
  },
  {
    slug:'still-life', name:'Still Life', paint:'#ec820b', ids:[5983,5982,5959,5975,5974],
    description:'Still life is the art of arranging and depicting everyday objects. A candle, an onion and a loaf of bread become a study of how light falls across a table.'
  },
  {
    slug:'landscape', name:'Landscape', paint:'#079f46', ids:[5972,5970,5965,5991,5968,5981,5979,5967,5987,5969],
    description:'A landscape shows a place through the artist’s eyes. A winding path can lead you into the distance, while a change in colour can tell you the time of day.'
  },
  {
    slug:'abstract', name:'Abstract', paint:'#8749ba', ids:[5971,5963,5985,5995,5988,5984,6587,5989],
    description:'Abstract art uses colour, line and shape to suggest a feeling or a sense of movement. Try following one colour as it disappears and returns across the picture.'
  },
  {
    slug:'wip', name:'Work in Progress', paint:'#ef4983', ids:[5964,5966,5976,5962,5994,5960,5993,5978],
    description:'A work in progress offers a glimpse of a piece as it takes shape. Here you can see the first layers of paint, the colours mixed at the table and the canvas still on the easel.'
  }
]
const worksById = new Map(works.map(work => [work.id, work]))
for(const category of collections){
  category.works = category.ids ? category.ids.map(id => worksById.get(id)) : works
}
