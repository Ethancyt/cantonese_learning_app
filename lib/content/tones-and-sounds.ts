import { cards, listen, quiz, speak, match, type Phrase } from "./course-types";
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
凍 | dung | cold
動 | duhng | move
蚊 | mān | Hong Kong dollar (after a number)
萬 | maahn | ten thousand
一 | yāt | one
日 | yaht | day
碗 | wún | bowl
換 | wuhn | change / swap
紙 | jí | paper
字 | jih | written character
開 | hōi | open
海 | hói | sea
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
        "湯 (tōng) and 糖 (tòhng) differ in tone. Listen for the change in pitch.",
        "冬 (dūng, tone 1) is winter. 凍 (dung, tone 3) is cold. 動 (duhng, tone 6) means move.",
        "Say 蚊 (mān) after a number for prices, as in 十蚊 (ten Hong Kong dollars). 萬 (maahn) means ten thousand.",
        "一 (yāt) and 日 (yaht) end in the same short -t sound. Listen for high tone 1 versus low tone 6.",
      ],
      terms: ["糖", "湯", "冬", "凍", "動", "蚊", "萬", "一", "日"],
      examples: [
        sugar,
        soup,
        ["冬", "dūng", "Winter"],
        ["凍水", "dung séui", "Cold water"],
        ["動一動", "duhng yāt duhng", "Move a little"],
        ["十蚊", "sahp mān", "Ten Hong Kong dollars"],
        ["萬", "maahn", "Ten thousand"],
        ["一", "yāt", "One"],
        ["日", "yaht", "Day"],
      ],
      activities: [
        ["cards", cards()],
        ["cold-listen", contrast("凍", ["冬", "凍", "動"], "dung")],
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
    {
      key: "everyday-pairs",
      title: "Everyday words that sound alike",
      chinese: "常用相似讀音",
      description: "Hear small tone differences in words you can use at home.",
      points: [
        "碗 (wún) is a bowl and 換 (wuhn) means to change, as in 換衫.",
        "紙 (jí) is paper and 字 (jih) is a written character.",
        "開 (hōi) means open and 海 (hói) means sea.",
      ],
      terms: ["碗", "換", "紙", "字", "開", "海"],
      examples: [
        ["一隻碗", "yāt jek wún", "One bowl"],
        ["換衫", "wuhn sāam", "Change clothes"],
        ["紙巾", "jí gān", "Tissue"],
        ["寫字", "sé jih", "Write characters"],
        ["開門", "hōi mùhn", "Open the door"],
        ["海邊", "hói bīn", "Seaside"],
      ],
      activities: [
        ["cards", cards()],
        ["bowl", contrast("碗", ["換", "碗"], "wún")],
        ["paper", contrast("紙", ["紙", "字"], "jí")],
        ["open", contrast("開", ["開", "海"], "hōi")],
        [
          "clothes",
          listen(
            ["換衫", "wuhn sāam", "Change clothes"],
            ["Wash clothes", "Open the door"],
          ),
        ],
        ["say-open", speak(["開門", "hōi mùhn", "Open the door"])],
      ],
    },
  ],
  2,
);
