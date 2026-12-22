window.TrailExpansionData ||= {}; window.TrailExpansionData.de={
  "title": "The Mill at Hazelbrook",
  "country": "Germany",
  "subtitle": "A wooded river trail beneath copper beeches",
  "emoji": "🌿",
  "storage": "de",
  "palette": "#d4a074",
  "intro": "Take the river path beneath the beeches in this fictional German valley. Find a dipper by the water and wood sorrel on the bank, then follow the miller's marks to a hide near the old wheel.",
  "scenes": [
    {
      "name": "The Mossback Bridge",
      "caption": "The river bends beneath a low stone arch. Watch the stones in the shallows before crossing.",
      "alt": "A mossy stone bridge spans a wooded river under a blue evening sky.",
      "art": "assets/trail-exp-de-0.webp",
      "onward": "Cross the mossy bridge to the mill",
      "onwardXY": [
        34,
        62
      ],
      "finds": [
        {
          "id": "dipper",
          "name": "White-throated dipper",
          "type": "Wildlife",
          "xy": [
            75,
            61
          ],
          "detail": "A flash of white marks the bird's chest as it bobs on a river stone.",
          "hint": "Search the stones in the shallows, just off the bridge.",
          "source": "https://www.rspb.org.uk/birds-and-wildlife/dipper"
        },
        {
          "id": "fern",
          "name": "Fern frond",
          "type": "Plant",
          "xy": [
            22,
            73
          ],
          "detail": "The arching frond is made of rows of smaller leaflets.",
          "hint": "Check the green fronds at the near edge of the path."
        }
      ],
      "clue": {
        "label": "Read the miller's trail post",
        "xy": [
          48,
          38
        ],
        "text": "The Alder marks the start. The Bridge comes after it."
      }
    },
    {
      "name": "The Old Sluice Mill",
      "caption": "The path follows the millrace. Look close to the roots for small leaves, and trace the water to the wheel.",
      "alt": "A half-timbered mill and its old wooden wheel sit on the bank of a forest river.",
      "art": "assets/trail-exp-de-1.webp",
      "returnXY": [
        31,
        92
      ],
      "finds": [
        {
          "id": "sorrel",
          "name": "Wood sorrel",
          "type": "Plant",
          "xy": [
            18,
            61
          ],
          "detail": "Three heart-shaped leaflets open like tiny green fans beneath the roots.",
          "hint": "Look low beneath the riverside roots, where the path bends.",
          "source": "https://www.woodlandtrust.org.uk/trees-woods-and-wildlife/plants/wild-flowers/wood-sorrel"
        }
      ],
      "clue": {
        "label": "Read the sluice marker",
        "xy": [
          42,
          60
        ],
        "text": "The Bridge comes immediately before the Wheel. The Wheel ends the trail."
      },
      "hideXY": [
        64,
        79
      ],
      "onward": "Walk further along the woodland path",
      "onwardXY": [
        23,
        55
      ]
    },
    {
      "name": "Lanternwood Millstream",
      "caption": "Beyond the mill, a little lantern glows under the beech branches. Sit by the stream and listen to the water.",
      "alt": "Autumn beech woodland, mossy stone seat and glowing lantern beside a moonlit stream.",
      "art": "assets/trail-exp-de-2.svg",
      "returnXY": [
        44,
        88
      ],
      "backTo": 1,
      "side": true,
      "finds": [],
      "onward": "Follow the lantern-lit path beneath the beeches",
      "onwardXY": [
        51,
        52
      ]
    },
    {
      "name": "Moonfall Grotto",
      "caption": "Beyond the arching beeches, a waterfall pours into a secret pool. Moonlight spills through the canopy and turns the mist silver.",
      "alt": "Ancient mossy beech woodland with a luminous waterfall and shimmering moonlit pool.",
      "art": "assets/trail-exp-de-3.svg",
      "returnXY": [
        35,
        89
      ],
      "backTo": 2,
      "side": true,
      "finds": [
        {
          "id": "fire-salamander",
          "name": "Fire salamander",
          "type": "Wildlife",
          "xy": [
            86,
            80
          ],
          "detail": "Its black skin carries vivid yellow markings. Fire salamanders shelter in cool, damp woodland and emerge when conditions are moist. Watch quietly and leave it undisturbed.",
          "hint": "Look close to the damp, moss-covered stones."
        }
      ],
      "magic": {
        "id": "moonfall",
        "label": "Watch moonlight dance on the waterfall",
        "replay": "Watch the waterfall again",
        "text": "A ribbon of moonlight travels down the falls, and tiny lights drift in the mist. As your eyes adjust, a hidden nook comes into view.",
        "xy": [
          61,
          46
        ],
        "water": [
          61,
          51,
          20,
          37
        ],
        "hideXY": [
          34,
          60
        ],
        "name": "Moonfall Grotto Letterbox",
        "keepsake": "Amber beech-leaf keepsake"
      }
    }
  ],
  "required": [
    "dipper",
    "sorrel"
  ],
  "words": [
    "Bridge",
    "Wheel",
    "Alder"
  ],
  "answer": [
    "Alder",
    "Bridge",
    "Wheel"
  ],
  "lockPrompt": "Set the three brass stamps in order, from the start of the trail to the mill.",
  "hint": "Read the post at the bridge and the little marker by the millrace. The two required nature finds both go in your journal.",
  "cacheName": "The Millstone Hide",
  "reward": "Hazelbrook Mill Postcard",
  "moment": {
    "enhanced": true,
    "label": "Lift the sluice gate",
    "replay": "Lift the sluice gate again",
    "text": "The wooden wheel begins to turn. As the water settles into its new rhythm, lanternlight singles out a mark beneath the bridge.",
    "kind": "river",
    "inspect": "Read the lantern-reflection clue",
    "inspectXY": [
      56,
      65
    ],
    "hide": "The lantern’s reflection",
    "object": "A wheel stamped below the arch",
    "discovery": "A ribbon of lanternlight reaches the underside of the old stone bridge. There’s a little wheel cut into the stone. Its mark is last: Alder → Bridge → Wheel."
  }
};
