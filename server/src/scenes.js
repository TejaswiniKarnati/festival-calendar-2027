import { MONTHS } from '../../shared/options.js';

// The settings are a fixed list. People using the site cannot type their own instructions to the AI.
const SETTINGS = [
  'a sunny village terrace at Sankranti, bright paper kites in a blue sky, white rice-flour muggu patterns on the ground, sugarcane and pots of pongal',
  'a wide field of yellow mustard flowers at Vasant Panchami, soft spring light, marigold garlands, small birds',
  'a cheerful courtyard at Holi, clouds of pink, yellow, blue and green colour powder in the air, brass plates of colours',
  'a doorway at Ugadi, garlands of green mango leaves and marigolds, neem flowers, a bowl of Ugadi pachadi, fresh morning light',
  'a calm lake under a full moon at Buddha Purnima, pink lotus flowers and softly glowing paper lanterns',
  'a green lane in the first monsoon rain, colourful umbrellas, paper boats in puddles, wet leaves, a faint rainbow',
  'a festive street at Rath Yatra, tall wooden chariots with red and yellow cloth canopies in the background, flags and flower petals',
  'a school ground on Independence Day morning, saffron, white and green kites, balloons and ribbons, clear sky',
  'a home decorated for Ganesh Chaturthi, a flower canopy, red hibiscus, banana leaves and plates of modak sweets',
  'a house front at Diwali night, rows of glowing clay diyas, a flower rangoli, string lights and gentle sparklers in the distance',
  'a riverbank at Kartika Purnima, hundreds of small leaf-boat lamps floating on dark water under a full moon',
  'a snowy evening at Christmas, a decorated tree, paper star lanterns, warm window lights and falling snow',
];

export const promptFor = (month) => `Redraw this photo as a richly coloured, hand-painted storybook illustration for the ${MONTHS[month - 1].name} page of a family wall calendar.

Setting: ${SETTINGS[month - 1]}.

Keep the same people, and the same number of people. Keep each person recognisable: face shape, hairstyle, skin tone, glasses, age and expression. Keep their poses and the clothes they are wearing. If there are no people, keep the main subject of the photo.
This is a wholesome family picture. It must look clearly like an illustration, not a photograph.
Fill the whole frame, with everyone's head fully visible. Do not add any other people in the foreground, and do not add text, letters, numbers, logos or watermarks.`;
