import {
  build,
  cards,
  gap,
  listen,
  match,
  quiz,
  speak,
  type Phrase,
} from "./course-types";
import { topicModule } from "./topic-module";

const howMuch: Phrase = [
  "呢個幾多錢呀？",
  "Nī go géi dō chín a?",
  "How much is this?",
];
const thisOne: Phrase = [
  "唔該，畀我呢個。",
  "M̀h gōi, béi ngóh nī go.",
  "Please give me this one.",
];
const halfCatty: Phrase = [
  "半斤菜心，唔該。",
  "Bun gān choi sām, m̀h gōi.",
  "Half a catty of choy sum, please.",
];
const less: Phrase = [
  "可唔可以少啲呀？",
  "Hó m̀h hó yíh síu dī a?",
  "Could I have a bit less?",
];

export const wetMarket = topicModule(
  "wet-market",
  4,
  "At the wet market",
  "去街市買餸",
  "🥬",
  "Name common foods, ask the price and buy the amount you need.",
  `
街市 | gāai síh | wet market
菜心 | choi sām | choy sum
白菜 | baahk choi | bok choy
番茄 | fāan ké | tomato
薯仔 | syùh jái | potato
紅蘿蔔 | hùhng lòh baahk | carrot
薑 | gēung | ginger
蒜頭 | syun tàuh | garlic
蘋果 | pìhng gwó | apple
香蕉 | hēung jīu | banana
魚 | yú | fish
蝦 | hā | shrimp
雞肉 | gāi yuhk | chicken meat
豬肉 | jyū yuhk | pork
牛肉 | ngàuh yuhk | beef
雞蛋 | gāi daahn | egg
生菜 | sāang choi | lettuce
椰菜 | yèh choi | cabbage
西蘭花 | sāi làahn fā | broccoli
青瓜 | chēng gwā | cucumber
洋蔥 | yèuhng chūng | onion
蔥 | chūng | spring onion
粟米 | sūk máih | corn
豆角 | dauh gok | yardlong beans
豆腐 | dauh fuh | tofu
排骨 | pàaih gwāt | spare ribs
魚蛋 | yùh dáan | fish ball
橙 | cháang | orange (fruit)
斤 | gān | catty
磅 | bohng | pound
半斤 | bun gān | half a catty
一磅 | yāt bohng | one pound
一份 | yāt fahn | one portion
多啲 | dō dī | a bit more
少啲 | síu dī | a bit less
一個 | yāt go | one item
一袋 | yāt doih | one bag
一扎 | yāt jaat | one bunch
蚊 | mān | Hong Kong dollar (after a number)
幾多錢 | géi dō chín | how much money
呢個 | nī go | this one
嗰個 | gó go | that one
唔該 | m̀h gōi | please / excuse me
新鮮 | sān sīn | fresh
平啲 | pìhng dī | cheaper
貴 | gwai | expensive
夠 | gau | enough
`,
  [
    {
      key: "foods",
      title: "Food at the stalls",
      chinese: "街市食材",
      description: "Recognise produce, meat, fish and eggs.",
      points: [
        "Ask for the food by name. 菜心 is choy sum and 白菜 is bok choy.",
      ],
      terms: [
        "街市",
        "菜心",
        "白菜",
        "番茄",
        "薯仔",
        "紅蘿蔔",
        "薑",
        "蒜頭",
        "蘋果",
        "香蕉",
        "魚",
        "蝦",
        "雞肉",
        "豬肉",
        "牛肉",
        "雞蛋",
        "生菜",
        "椰菜",
        "西蘭花",
        "青瓜",
        "洋蔥",
        "蔥",
        "粟米",
        "豆角",
        "豆腐",
        "排骨",
        "魚蛋",
        "橙",
      ],
      examples: [
        [
          "我想買雞蛋。",
          "Ngóh séung máaih gāi daahn.",
          "I’d like to buy eggs.",
        ],
      ],
      activities: [
        ["cards", cards()],
        [
          "match",
          match([
            ["番茄", "tomato"],
            ["薯仔", "potato"],
            ["雞蛋", "egg"],
            ["魚", "fish"],
          ]),
        ],
        [
          "meat",
          quiz(
            "Which word means pork?",
            ["雞肉", "豬肉", "牛肉"],
            "豬肉",
            "豬肉 · jyū yuhk",
          ),
        ],
        ["listen", listen(["薑", "gēung", "ginger"], ["garlic", "carrot"])],
        [
          "match-produce",
          match([
            ["生菜", "lettuce"],
            ["西蘭花", "broccoli"],
            ["青瓜", "cucumber"],
            ["洋蔥", "onion"],
          ]),
        ],
      ],
    },
    {
      key: "quantity",
      title: "Weights and portions",
      chinese: "重量同份量",
      description: "Say one pound, half a catty or one portion.",
      points: [
        "斤 (gān) and 磅 (bohng) are different units. Ask which one the seller is using.",
        "半斤 is half a catty. 一磅 is one pound. 一份 is one portion.",
        "Say 多啲 for a bit more or 少啲 for a bit less.",
      ],
      terms: [
        "斤",
        "磅",
        "半斤",
        "一磅",
        "一份",
        "多啲",
        "少啲",
        "一個",
        "一袋",
        "一扎",
      ],
      examples: [
        halfCatty,
        [
          "一扎蔥，唔該。",
          "Yāt jaat chūng, m̀h gōi.",
          "One bunch of spring onions, please.",
        ],
        ["一袋橙", "Yāt doih cháang", "A bag of oranges"],
        less,
        ["畀多啲，唔該。", "Béi dō dī, m̀h gōi.", "A bit more, please."],
      ],
      activities: [
        ["cards", cards()],
        [
          "match",
          match([
            ["半斤", "half a catty"],
            ["一磅", "one pound"],
            ["一份", "one portion"],
          ]),
        ],
        ["build", build(halfCatty, ["半斤", "菜心", "，", "唔該", "。"])],
        [
          "less",
          quiz(
            "Ask for a bit less.",
            ["多啲", "少啲", "一份"],
            "少啲",
            "少啲 · síu dī",
          ),
        ],
      ],
    },
    {
      key: "shopping",
      title: "Ask and buy",
      chinese: "問價同買嘢",
      description: "Ask the price, then point to the item you want.",
      points: [
        "Use 幾多錢 to ask the price. While pointing, say 唔該，畀我呢個 to ask for this one.",
      ],
      terms: [
        "蚊",
        "幾多錢",
        "呢個",
        "嗰個",
        "唔該",
        "新鮮",
        "平啲",
        "貴",
        "夠",
      ],
      examples: [
        howMuch,
        thisOne,
        ["十蚊", "sahp mān", "Ten Hong Kong dollars"],
        [
          "可唔可以平啲呀？",
          "Hó m̀h hó yíh pìhng dī a?",
          "Could it be a bit cheaper?",
        ],
      ],
      dialogue: [
        ["Customer", howMuch],
        ["Seller", ["十蚊。", "Sahp mān.", "Ten dollars."]],
        ["Customer", thisOne],
      ],
      activities: [
        ["cards", cards()],
        [
          "price",
          gap(
            "呢個幾多＿＿呀？",
            "錢",
            ["錢", "份", "斤"],
            "幾多錢 · géi dō chín",
          ),
        ],
        [
          "listen",
          listen(howMuch, ["How many portions?", "Could I have a bit less?"]),
        ],
        ["say", speak(thisOne)],
        [
          "listen-dollars",
          listen(
            ["十蚊", "sahp mān", "Ten Hong Kong dollars"],
            ["Twenty Hong Kong dollars", "Two Hong Kong dollars"],
          ),
        ],
      ],
    },
  ],
  2,
);
