import { cards, quiz, speak, match, type Phrase } from "./course-types";
import { topicModule } from "./topic-module";

const contrast = (text: string, answer: string[], yale: string) => ({
  type: "listen_choose" as const,
  instruction: "Listen and pick the character",
  prompt: text,
  options: answer,
  answer: text,
  explanation: `${text} · ${yale}`,
});

const tones: Phrase[] = [
  ["詩", "sī", "Poem"],
  ["史", "sí", "History"],
  ["試", "si", "Try / test"],
  ["時", "sìh", "Time"],
  ["市", "síh", "Market / city"],
  ["事", "sih", "Matter / affair"],
];
const sugar: Phrase = ["糖", "tòhng", "Sugar"];
const soup: Phrase = ["湯", "tōng", "Soup"];

export const tonesAndSounds = topicModule(
  "tones-and-sounds",
  3,
  "Tones and similar sounds",
  "聲調同相似讀音",
  "👂",
  "Hear the six Cantonese tones and tell similar words apart.",
  `
詩 | sī | poem
史 | sí | history
試 | si | try / test
時 | sìh | time
市 | síh | market / city
事 | sih | matter / affair
糖 | tòhng | sugar
湯 | tōng | soup
冬 | dūng | winter
蚊 | mān | mosquito
萬 | maahn | ten thousand
一 | yāt | one
日 | yaht | day
`,
  [
    {
      key: "six-tones",
      title: "The six tones",
      chinese: "六個聲調",
      description: "Follow the pitch while the sound stays the same.",
      points: [
        "1 詩 (sī) high level · 2 史 (sí) rising · 3 試 (si) mid level.",
        "4 時 (sìh) low falling · 5 市 (síh) low rising · 6 事 (sih) low level.",
        "In Yale, an accent can mark pitch shape. The extra h in sìh, síh and sih marks the low register.",
      ],
      terms: tones.map(([text]) => text),
      examples: tones,
      activities: [
        ["cards", cards()],
        [
          "tone-shapes",
          match([
            ["詩", "1 · high level"],
            ["試", "3 · mid level"],
            ["時", "4 · low falling"],
            ["事", "6 · low level"],
          ]),
        ],
        ["listen-high", contrast("詩", ["詩", "史", "試"], "sī")],
        ["listen-low", contrast("市", ["時", "市", "事"], "síh")],
      ],
    },
    {
      key: "similar-sounds",
      title: "Listen for the difference",
      chinese: "聽清分別",
      description: "Compare tone, initial sound and vowel in similar words.",
      points: [
        "湯 (tōng) and 糖 (tòhng) differ in tone. 冬 (dūng) has a different initial and vowel.",
        "蚊 (mān) and 萬 (maahn) differ in vowel length and tone. In prices, 蚊 (mān) also means dollars.",
        "一 (yāt) and 日 (yaht) end in the same short -t sound. Listen for high tone 1 versus low tone 6.",
      ],
      terms: ["糖", "湯", "冬", "蚊", "萬", "一", "日"],
      examples: [
        sugar,
        soup,
        ["冬", "dūng", "Winter"],
        ["蚊", "mān", "Mosquito"],
        ["萬", "maahn", "Ten thousand"],
        ["一", "yāt", "One"],
        ["日", "yaht", "Day"],
      ],
      activities: [
        ["cards", cards()],
        ["sugar-listen", contrast("糖", ["糖", "湯", "冬"], "tòhng")],
        ["soup-listen", contrast("湯", ["湯", "冬", "糖"], "tōng")],
        ["ten-thousand-listen", contrast("萬", ["蚊", "萬"], "maahn")],
        ["day-listen", contrast("日", ["一", "日"], "yaht")],
        [
          "winter-meaning",
          quiz(
            "Which word means winter?",
            ["糖", "湯", "冬"],
            "冬",
            "冬 · dūng",
          ),
        ],
        ["say-soup", speak(soup)],
        ["say-sugar", speak(sugar)],
      ],
    },
  ],
);
