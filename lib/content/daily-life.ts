import {
  build,
  cards,
  listen,
  match,
  quiz,
  speak,
  type Phrase,
} from "./course-types";
import { topicModule } from "./topic-module";

const shower: Phrase = [
  "我去沖涼。",
  "Ngóh heui chūng lèuhng.",
  "I’m going to take a shower.",
];
const bathroom: Phrase = [
  "唔該，廁所喺邊度？",
  "M̀h gōi, chi só hái bīn douh?",
  "Excuse me, where is the toilet?",
];
const laundry: Phrase = [
  "我洗咗衫喇。",
  "Ngóh sái jó sāam la.",
  "I’ve washed the clothes.",
];
const redBowl: Phrase = [
  "唔該，畀我個紅色碗。",
  "M̀h gōi, béi ngóh go hùhng sīk wún.",
  "Please give me the red bowl.",
];

export const dailyLife = topicModule(
  "daily-life",
  5,
  "Daily life and housework",
  "日常生活同家務",
  "🏠",
  "Practise everyday routines, household tasks, kitchen items and colours.",
  `
起身 | héi sān | get up
瞓覺 | fan gaau | sleep
刷牙 | chaat ngàh | brush your teeth
洗面 | sái mihn | wash your face
沖涼 | chūng lèuhng | take a shower
去廁所 | heui chi só | go to the toilet
小便 | síu bihn | pee / urinate
大便 | daaih bihn | poop / have a bowel movement
洗衫 | sái sāam | wash clothes
晾衫 | lohng sāam | hang clothes to dry
摺衫 | jip sāam | fold clothes
洗碗 | sái wún | wash dishes
掃地 | sou deih | sweep the floor
拖地 | tō deih | mop the floor
抹枱 | maat tói | wipe the table
倒垃圾 | dóu lāap saap | take out the rubbish
煮飯 | jyú faahn | cook a meal
洗衣機 | sái yī gēi | washing machine
掃把 | sou bá | broom
拖把 | tō bá | mop
毛巾 | mòuh gān | towel
雪櫃 | syut gwaih | refrigerator
碗 | wún | bowl
碟 | dihp | plate
杯 | būi | cup
筷子 | faai jí | chopsticks
匙羹 | chìh gāng | spoon
紙巾 | jí gān | tissue
廁紙 | chi jí | toilet paper
洗潔精 | sái git jīng | dishwashing liquid
叉 | chā | fork
刀 | dōu | knife
鑊 | wohk | wok
白飯 | baahk faahn | plain rice
炒飯 | cháau faahn | fried rice
蒸魚 | jīng yú | steamed fish
湯 | tōng | soup
紅色 | hùhng sīk | red
藍色 | làahm sīk | blue
黃色 | wòhng sīk | yellow
綠色 | luhk sīk | green
白色 | baahk sīk | white
黑色 | hāk sīk | black
粉紅色 | fán hùhng sīk | pink
紫色 | jí sīk | purple
橙色 | cháang sīk | orange (colour)
灰色 | fūi sīk | grey
啡色 | fē sīk | brown
深色 | sām sīk | dark colour
淺色 | chín sīk | light colour
`,
  [
    {
      key: "routines",
      title: "Daily routines",
      chinese: "日常作息",
      description:
        "Talk about getting up, showering, sleeping and using the toilet.",
      points: [
        "去廁所 is the everyday way to say you need the toilet. 小便 means to pee and 大便 means to poop.",
      ],
      terms: ["起身", "瞓覺", "刷牙", "洗面", "沖涼", "去廁所", "小便", "大便"],
      examples: [
        shower,
        bathroom,
        ["我去瞓覺。", "Ngóh heui fan gaau.", "I’m going to sleep."],
      ],
      activities: [
        ["cards", cards()],
        [
          "match",
          match([
            ["起身", "get up"],
            ["瞓覺", "sleep"],
            ["沖涼", "take a shower"],
            ["去廁所", "go to the toilet"],
          ]),
        ],
        [
          "listen",
          listen(shower, [
            "I’m going to sleep.",
            "I’m going to wash the dishes.",
          ]),
        ],
        ["speak", speak(bathroom)],
      ],
    },
    {
      key: "chores",
      title: "Household tasks",
      chinese: "做家務",
      description: "Say what needs washing, cleaning or putting away.",
      points: [
        "Say 洗衫 for washing clothes and 洗碗 for washing dishes. Use 咗 after the verb to show the task is done.",
      ],
      terms: [
        "洗衫",
        "晾衫",
        "摺衫",
        "洗碗",
        "掃地",
        "拖地",
        "抹枱",
        "倒垃圾",
        "煮飯",
      ],
      examples: [
        laundry,
        [
          "我去倒垃圾。",
          "Ngóh heui dóu lāap saap.",
          "I’m going to take out the rubbish.",
        ],
      ],
      activities: [
        ["cards", cards()],
        [
          "match",
          match([
            ["洗衫", "wash clothes"],
            ["洗碗", "wash dishes"],
            ["掃地", "sweep the floor"],
            ["拖地", "mop the floor"],
          ]),
        ],
        ["build", build(laundry, ["我", "洗咗", "衫", "喇", "。"])],
        [
          "chores",
          quiz(
            "Which phrase means hang clothes to dry?",
            ["洗衫", "晾衫", "摺衫"],
            "晾衫",
            "晾衫 · lohng sāam",
          ),
        ],
      ],
    },
    {
      key: "kitchen",
      title: "Household items and dishes",
      chinese: "家居用品同餸菜",
      description: "Identify household items, tableware and everyday dishes.",
      points: [
        "碗 is a bowl and 碟 is a plate. 白飯 is plain rice and 炒飯 is fried rice.",
      ],
      terms: [
        "洗衣機",
        "掃把",
        "拖把",
        "毛巾",
        "雪櫃",
        "碗",
        "碟",
        "杯",
        "筷子",
        "匙羹",
        "紙巾",
        "廁紙",
        "洗潔精",
        "叉",
        "刀",
        "鑊",
        "白飯",
        "炒飯",
        "蒸魚",
        "湯",
      ],
      examples: [
        ["一碗湯", "Yāt wún tōng", "A bowl of soup"],
        ["一碟炒飯", "Yāt dihp cháau faahn", "A plate of fried rice"],
        ["一隻匙羹", "Yāt jek chìh gāng", "One spoon"],
        [
          "唔該，畀我一張紙巾。",
          "M̀h gōi, béi ngóh yāt jēung jí gān.",
          "Please give me a tissue.",
        ],
      ],
      activities: [
        ["cards", cards()],
        [
          "match",
          match([
            ["掃把", "broom"],
            ["毛巾", "towel"],
            ["碗", "bowl"],
            ["筷子", "chopsticks"],
          ]),
        ],
        [
          "listen",
          listen(["蒸魚", "jīng yú", "steamed fish"], ["fried rice", "soup"]),
        ],
        [
          "match-supplies",
          match([
            ["匙羹", "spoon"],
            ["紙巾", "tissue"],
            ["廁紙", "toilet paper"],
            ["洗潔精", "dishwashing liquid"],
          ]),
        ],
      ],
    },
    {
      key: "colours",
      title: "Colours",
      chinese: "顏色",
      description: "Use colours to describe the item you need.",
      points: [
        "Say the colour before the item. 紅色碗 means a red bowl.",
        "Put 深 (sām) or 淺 (chín) before a colour to describe its shade, as in 深藍色 and 淺綠色.",
      ],
      terms: [
        "紅色",
        "藍色",
        "黃色",
        "綠色",
        "白色",
        "黑色",
        "粉紅色",
        "紫色",
        "橙色",
        "灰色",
        "啡色",
        "深色",
        "淺色",
        "碗",
        "碟",
      ],
      examples: [
        redBowl,
        ["白色碟", "Baahk sīk dihp", "White plate"],
        ["粉紅色毛巾", "fán hùhng sīk mòuh gān", "Pink towel"],
        ["深藍色", "sām làahm sīk", "Dark blue"],
        ["淺綠色", "chín luhk sīk", "Light green"],
      ],
      activities: [
        ["cards", cards()],
        [
          "match",
          match([
            ["紅色", "red"],
            ["藍色", "blue"],
            ["黃色", "yellow"],
            ["綠色", "green"],
          ]),
        ],
        [
          "build",
          build(redBowl, ["唔該", "，", "畀我", "個", "紅色", "碗", "。"]),
        ],
        ["speak", speak(redBowl)],
        [
          "shade",
          listen(
            ["深藍色", "sām làahm sīk", "Dark blue"],
            ["Light blue", "Pink"],
          ),
        ],
        [
          "pink",
          quiz(
            "Which colour is pink?",
            ["粉紅色", "紫色", "橙色"],
            "粉紅色",
            "粉紅色 · fán hùhng sīk · pink",
          ),
        ],
      ],
    },
  ],
  2,
);
