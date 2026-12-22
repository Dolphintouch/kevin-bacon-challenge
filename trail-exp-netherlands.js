window.TrailExpansionData ||= {}; window.TrailExpansionData.nl={
  "title": "Where the Tide Leaves Silver",
  "country": "Netherlands",
  "subtitle": "Dune paths and a rising tide",
  "emoji": "🐚",
  "storage": "nl",
  "palette": "#75a9a8",
  "intro": "Follow a sandy path through the Dutch dunes to a dry lookout over the tidal flats. Read two tidekeepers’ marks, log the two required finds, and sign the cache before you turn for home.",
  "scenes": [
    {
      "name": "Marram Pass",
      "caption": "Wind combs the seaward slope. A crooked piece of driftwood beside the path bears an old tidekeeper’s mark.",
      "alt": "A sandy path through windswept dune grass toward tidal flats at dusk.",
      "art": "assets/trail-exp-nl-0.webp",
      "onward": "Crest the dune to the tide lookout",
      "onwardXY": [
        82,
        62
      ],
      "finds": [
        {
          "id": "marram",
          "name": "Marram grass",
          "type": "Plant",
          "xy": [
            48,
            43
          ],
          "detail": "The stiff blades catch blowing sand, helping the dune build around them. Stay on the path and let the tuft do its work.",
          "hint": "Look at the tuft leaning over the sand on the seaward side."
        },
        {
          "id": "bindweed",
          "name": "Sea bindweed",
          "type": "Plant",
          "xy": [
            23,
            75
          ],
          "detail": "The pink-and-white trumpets of sea bindweed grow on creeping stems that trail over the sand.",
          "hint": "Look low on the sandy edge for a pink trumpet."
        }
      ],
      "clue": {
        "label": "Read the driftwood waymark",
        "xy": [
          24,
          20
        ],
        "text": "The marram tuft comes before the shell."
      }
    },
    {
      "name": "The Silver Tide Lookout",
      "caption": "From the dry bank, watch narrow threads of water trace the exposed flats. An orange-billed bird works the muddy edge below.",
      "alt": "A dune-bank lookout above silver Dutch tidal channels with a black-and-white shorebird at the water’s edge.",
      "art": "assets/trail-exp-nl-1.webp",
      "returnXY": [
        41,
        63
      ],
      "finds": [
        {
          "id": "oystercatcher",
          "name": "Eurasian oystercatcher",
          "type": "Wildlife",
          "xy": [
            75,
            39
          ],
          "detail": "The long orange-red bill probes the shore for worms and shellfish. Watch where the wet sand gives way to shallow water.",
          "hint": "Look for black-and-white plumage and a long orange bill by the nearest runnel."
        },
        {
          "id": "cockle",
          "name": "Common cockle shell",
          "type": "Shell",
          "xy": [
            23,
            77
          ],
          "detail": "A fan of raised ribs runs from the hinge to the shell's rounded edge. The empty shell is a clue to what's beneath the flats.",
          "hint": "Look for a ridged shell lying on the dry bank."
        }
      ],
      "clue": {
        "label": "Read the old tide marker",
        "xy": [
          91,
          45
        ],
        "text": "The shell sits immediately before the wave."
      },
      "hideXY": [
        74,
        91
      ],
      "extension": {
        "label": "Follow the moonlit path into the hidden water garden",
        "xy": [
          57,
          29
        ]
      }
    },
    {
      "name": "Silverwater Garden",
      "caption": "Past the sandbar, a sheltered Dutch water garden opens under the moon. Reeds, flowers and old windmills are mirrored in the quiet channels.",
      "alt": "Enchanting moonlit Dutch water garden, reeds, flowers, windmill and stepping path beside reflected moonlight.",
      "art": "assets/trail-exp-nl-2.svg",
      "returnXY": [
        47,
        92
      ],
      "backTo": 1,
      "side": true,
      "finds": [
        {
          "id": "kingfisher",
          "name": "Common kingfisher",
          "type": "Wildlife",
          "xy": [
            22,
            59
          ],
          "detail": "A blue-green back and orange breast make this small waterside bird unmistakable. It watches for small fish from a low perch before diving.",
          "hint": "Look on the left near a low branch over the water."
        }
      ],
      "magic": {
        "id": "silverwater",
        "label": "Watch the silver moon-path unfold",
        "replay": "Watch the moon-path again",
        "text": "A breeze crosses the reeds. The reflected moon breaks into hundreds of glimmering ripples, and a quiet little driftwood hide catches the light.",
        "xy": [
          64,
          29
        ],
        "water": [
          34,
          57,
          16,
          30
        ],
        "hideXY": [
          87,
          72
        ],
        "name": "Silverwater Garden Hide",
        "keepsake": "Blue sea-glass keepsake"
      }
    }
  ],
  "required": [
    "marram",
    "oystercatcher"
  ],
  "words": [
    "Wave",
    "Marram",
    "Shell"
  ],
  "answer": [
    "Marram",
    "Shell",
    "Wave"
  ],
  "lockPrompt": "Set the three marks from left to right as the tidekeepers recorded them.",
  "hint": "Start with the driftwood waymark, then keep the shell and wave together.",
  "cacheName": "The Silver Tide Cache",
  "reward": "Silver Tide Postcard",
  "moment": {
    "enhanced": true,
    "label": "Watch the tide draw back",
    "replay": "Watch the tide draw back again",
    "text": "Water slides out of the runnel, leaving a glistening sandbar and a trail of oystercatcher prints. You can cross whenever you’re ready.",
    "kind": "tide",
    "walk": "Follow the oystercatcher footprints across the sandbar",
    "walkXY": [
      48,
      35
    ],
    "arrived": "At the far end of the sandbar, the footprints pass a piece of driftwood with a dry hollow underneath.",
    "inspect": "Search the sandbar driftwood",
    "inspectXY": [
      90,
      64
    ],
    "revisit": "Revisit the Oystercatcher Hide",
    "hide": "The Oystercatcher Hide",
    "object": "A little tin above the tide line",
    "discovery": "Wedged in dry driftwood, a weathered tin holds a paper strip stamped with three toes. Leave the bird’s trail undisturbed and log the little hide.",
    "logged": "Optional hide logged: The Oystercatcher Hide.",
    "waypoint": "The Oystercatcher Sandbar",
    "back": "Return to the Silver Tide Lookout"
  }
};
