window.TrailExpansionData ||= {}; window.TrailExpansionData.sc={
  "title": "The Hush of Heatherloch",
  "country": "Scotland",
  "subtitle": "A moonlit Highland trail",
  "emoji": "🪻",
  "storage": "sc",
  "palette": "#b4a0db",
  "intro": "A postcard from the Highland trail has washed ashore. Follow the old stone waymarks above Heatherloch to find who left it.",
  "scenes": [
    {
      "name": "Heather Brae",
      "caption": "The loch lies still below the heather. Follow the worn path between two cairns.",
      "alt": "Purple heather beside a footpath overlooking a misty Scottish loch, with cairns on the right.",
      "art": "assets/trail-exp-sc-0.webp",
      "onward": "Follow the cairns to the old crossing",
      "onwardXY": [
        66,
        45
      ],
      "finds": [
        {
          "id": "bell-heather",
          "name": "Bell heather",
          "type": "Plant",
          "xy": [
            32,
            68
          ],
          "detail": "Look for the little bell-shaped flowers hanging together near the ground.",
          "hint": "Look low in the purple patch on the left."
        },
        {
          "id": "red-deer",
          "name": "Red deer",
          "type": "Wildlife",
          "xy": [
            88,
            39
          ],
          "detail": "A deer stands on the slope, ears turned to the still loch.",
          "hint": "Look high on the far right slope."
        }
      ],
      "clue": {
        "label": "Read the brae waymark",
        "xy": [
          75,
          72
        ],
        "text": "The heather mark comes before the cairn."
      }
    },
    {
      "name": "Stonewake Crossing",
      "caption": "The broken bridge ends in quiet water. There is another waymark among the mossy stones.",
      "alt": "An old low stone bridge beside a Scottish loch with mist over the water.",
      "art": "assets/trail-exp-sc-1.webp",
      "returnXY": [
        91,
        87
      ],
      "finds": [
        {
          "id": "coot",
          "name": "Eurasian coot",
          "type": "Wildlife",
          "xy": [
            35,
            51
          ],
          "detail": "A white bill and forehead shield stand out against its dark head.",
          "hint": "Look on the water left of the broken crossing."
        }
      ],
      "clue": {
        "label": "Read the crossing waymark",
        "xy": [
          80,
          58
        ],
        "text": "The wave sits immediately after the cairn."
      },
      "hideXY": [
        61,
        91
      ],
      "extension": {
        "label": "Follow the shore path beyond the arch",
        "xy": [
          56,
          35
        ]
      }
    },
    {
      "name": "The Moonbow Lochan",
      "caption": "Beyond the ruined arch, a little lochan lies beneath the Highland peaks. A waterfall tumbles into the dark water and the moon waits behind drifting mist.",
      "alt": "Secluded moonlit Scottish mountain lochan with waterfall, Scots pines, purple heather and a delicate moonbow.",
      "art": "assets/trail-exp-sc-2.svg",
      "returnXY": [
        31,
        92
      ],
      "backTo": 1,
      "side": true,
      "finds": [
        {
          "id": "red-squirrel",
          "name": "Eurasian red squirrel",
          "type": "Wildlife",
          "xy": [
            80,
            31
          ],
          "detail": "The red squirrel is a native woodland animal. Its russet coat, bushy tail and seasonal ear tufts help identify it. It feeds on seeds and nuts, including Scots pine seeds.",
          "hint": "Look quietly at the branches of a nearby Scots pine."
        }
      ],
      "magic": {
        "id": "moonbow",
        "label": "Watch a moonbow rise in the mist",
        "replay": "Watch the moonbow again",
        "text": "Mist drifts across the waterfall. The pale arc strengthens as moonlight passes through the droplets, a gentle moonbow above the lochan. A small stone nook glints nearby.",
        "xy": [
          43,
          32
        ],
        "water": [
          40,
          40,
          16,
          28
        ],
        "hideXY": [
          76,
          83
        ],
        "name": "Moonbow Lochan Hide",
        "keepsake": "Heather charm keepsake"
      }
    }
  ],
  "required": [
    "bell-heather",
    "coot"
  ],
  "words": [
    "Wave",
    "Cairn",
    "Heather"
  ],
  "answer": [
    "Heather",
    "Cairn",
    "Wave"
  ],
  "lockPrompt": "Set the three waymarks from left to right.",
  "hint": "Keep the cairn and wave next to each other. What must go before them?",
  "cacheName": "The Stonewake Tin",
  "reward": "Heatherloch Postcard",
  "moment": {
    "enhanced": true,
    "label": "Raise your lantern over the loch",
    "replay": "Raise your lantern again",
    "text": "Gold reaches into the mist. As it parts, you see a line of flat stones running from the bank into the ruined arch.",
    "kind": "mist",
    "walk": "Take the stepping stones beneath the arch",
    "walkXY": [
      64,
      56
    ],
    "arrived": "Beneath the ancient arch, water whispers around the stepping stones. The sheltered right-hand stonework has a dry recess; beyond, the shore path leads further into the glen.",
    "inspect": "Search the dry recess in the arch",
    "inspectXY": [
      78,
      25
    ],
    "revisit": "Revisit the Lantern Arch Hide",
    "hide": "The Lantern Arch Hide",
    "object": "A hidden tin in the old arch",
    "discovery": "Behind a palm-sized flat stone is a tin with a tiny lantern drawn inside the lid. The paper log is still dry.",
    "logged": "Optional hide logged: The Lantern Arch Hide.",
    "waypoint": "Under the Stonewake Arch",
    "back": "Return to the loch bank",
    "arrivedArt": "assets/trail-exp-sc-arch.svg",
    "arrivedAlt": "From underneath the ruined stone arch, stepping stones lead along the moonlit loch into sheltered woodland.",
    "arrivedInspectXY": [
      82,
      33
    ],
    "arrivedReturnXY": [
      32,
      92
    ],
    "arrivedPathXY": [
      53,
      58
    ],
    "arrivedTinXY": [
      89,
      25.7,
      5
    ]
  }
};
