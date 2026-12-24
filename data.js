export const SETS = [
  ['Morning Routine', '#ffb703'], ['Personal Hygiene', '#219ebc'],
  ['Getting Ready', '#ef476f'], ['Going to School', '#2a9d8f'], ['Mealtime', '#f77f00']
];

// Order matters: it must match the order you upload images to the MindAR compiler.
// Each object is "name:shape:colour". Shapes: ball, box, tube, ring, cone, duck
const A = (title, word, say, action, things) => ({
  title, word, say, action,
  things: things.split(',').map(t => { const [name, shape, color] = t.split(':'); return { name, shape, color }; })
});

export const ACTIVITIES = [
  A('Wake Up', 'wake', 'Good morning! I wake up and stretch.', 'stretch', 'sun:ball:#ffd23f,pillow:box:#ffffff,clock:ring:#ef476f'),
  A('Brush Teeth', 'brush', 'I brush my teeth.', 'brush', 'toothbrush:tube:#219ebc,toothpaste:box:#ef476f,cup:tube:#ffd23f'),
  A('Eat Breakfast', 'eat', 'I eat my breakfast.', 'eat', 'apple:ball:#e63946,bread:box:#d9a066,milk:tube:#ffffff'),
  A('Wash Hands', 'wash', 'I wash my hands with soap and water.', 'wash', 'soap:box:#ff99c8,water:ball:#48cae4,towel:box:#90dbf4'),
  A('Take a Bath', 'bath', 'I take a bath with bubbles.', 'bath', 'duck:duck:#ffd23f,tub:ring:#ffffff,soap:box:#ff99c8'),
  A('Comb Hair', 'comb', 'I comb my hair.', 'comb', 'comb:box:#7650c8,mirror:ring:#48cae4,hair clip:ball:#ef476f'),
  A('Choose Clothes', 'choose', 'I choose my clothes.', 'choose', 'shirt:box:#ef476f,hat:cone:#2a9d8f,socks:tube:#ffd23f'),
  A('Get Dressed', 'dress', 'I put on my shirt.', 'dress', 'shirt:box:#48cae4,button:ball:#ffd23f,hanger:ring:#8d6e63'),
  A('Wear Shoes', 'shoes', 'I put on my shoes.', 'shoes', 'left shoe:box:#e63946,right shoe:box:#e63946,lace:ring:#ffffff'),
  A('Pack Bag', 'pack', 'I put my books in my bag.', 'pack', 'bag:tube:#2a9d8f,book:box:#ef476f,pencil:cone:#ffd23f'),
  A('Leave Home', 'door', 'Goodbye! I walk to the door.', 'walk', 'door:box:#8d6e63,key:ring:#ffd23f,house:cone:#e63946'),
  A('Arrive at School', 'school', 'Hello! I am at school.', 'wave', 'school:box:#f4a261,flag:cone:#e63946,bell:ball:#ffd23f'),
  A('Prepare Food', 'cook', 'I make a sandwich.', 'cook', 'bread:box:#d9a066,cheese:cone:#ffd23f,tomato:ball:#e63946'),
  A('Eat Together', 'share', 'I enjoy a meal with my friend.', 'share', 'plate:ring:#ffffff,banana:tube:#ffd23f,juice:tube:#f77f00'),
  A('Clean Up', 'clean', 'I wash the dishes.', 'clean', 'plate:ring:#ffffff,sponge:box:#ffd23f,cup:tube:#48cae4')
];
