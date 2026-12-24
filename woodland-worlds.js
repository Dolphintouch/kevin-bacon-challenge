/* Ground and object coordinates match the individual hand-painted scenes (1672×941).
 * All progress is local and independent of the original Lanternwood trail. */
window.WoodlandUniqueWorlds={
 hazel:{
  worldArt:"wander-hazel-world.webp",roomArt:"wander-hazel-room.webp",
  home:{seatPose:[330,615,300],standingSize:270},
  map:{title:"Hazel’s Canopy Walk",spawn:[640,835],spriteSize:116,
   floor:[[260,710],[310,650],[415,620],[570,610],[625,585],[700,570],[790,565],[860,543],[900,511],[980,485],[1070,461],[1170,440],[1240,413],[1265,390],[1258,362],[1340,354],[1435,356],[1498,353],[1545,324],[1582,297],[1573,273],[1552,247],[1580,239],[1613,267],[1635,298],[1615,322],[1570,347],[1510,384],[1440,401],[1365,405],[1305,460],[1230,505],[1150,532],[1080,560],[1048,587],[1165,611],[1280,648],[1375,709],[1385,758],[1320,802],[1195,844],[1030,879],[850,892],[635,888],[440,869],[340,827],[278,781]],
   landmarks:[{x:460,y:635,name:"Hazel’s treehouse"},{x:640,y:830,name:"Acorn Deck"},{x:1110,y:491,name:"Fern-Crown Bridge"},{x:1490,y:372,name:"High Branch Landing"}],
   finds:[
    {id:"hazel-acorn",x:330,y:688,artX:330,artY:635,baked:true,name:"Acorn Bowl",detail:"A little bowl tucked against the tree holds precious acorns, each a whole oak in miniature. Remember this corner of Hazel’s home.",crop:[246,540,187,175],hit:[245,550,410,704]},
    {id:"hazel-bridge",x:1110,y:491,artX:1110,artY:472,baked:true,name:"Fern-Crown Bridge Memory",detail:"From the bridge you can look into a whole world of leaves. A gleam of moonlight dancing along the wood is a tiny treasure in itself.",crop:[1000,403,220,155],hit:[1025,408,1180,520]},
    {id:"hazel-birds",x:1490,y:372,artX:1490,artY:341,baked:true,name:"High Branch Memory",detail:"A little bird might find a safe perch here. Notice how the high branches open to the sky.",crop:[1400,240,230,153],hit:[1450,286,1540,400]}
   ],
   cache:{id:"cache",x:1408,y:370,artX:1410,artY:330,name:"Canopy Keepsake Cache",detail:"In this sheltered tree platform, a tiny chest holds its own logbook. Add your signature to Hazel’s little adventure.",hit:[1360,295,1455,398]},
   bench:{id:"bench",x:755,y:610,artX:750,artY:507,name:"The quiet canopy seat",detail:"Sit above the forest floor, with leaves and branches all around. There is nowhere else you need to be.",crop:[625,425,260,200],hit:[640,445,830,630]},
   stampName:"the Canopy Wanderer stamp",mapNote:"Explore the broad Acorn Deck, then follow the wooden bridge to the High Branch Landing. Gold lights mark fresh local memories, the cache, Hazel’s home and the high path."
  },
  door:{id:"home-door",x:460,y:635,artX:460,artY:605,hit:[365,340,560,655]},
  sideDoor:{id:"side-door",x:1592,y:286,artX:1592,artY:268,hit:[1550,218,1655,350]},
  room:{spawn:[1420,642],floor:[[55,695],[475,695],[475,600],[520,555],[715,555],[750,575],[845,570],[865,550],[1215,565],[1270,575],[1330,550],[1535,565],[1575,615],[1635,630],[1635,905],[55,905]],
   exit:{id:"home-exit",x:1417,y:585,artX:1417,artY:535,name:"The treehouse door",hit:[1280,130,1545,620]},
   seat:{id:"home-seat",x:465,y:722,artX:366,artY:542,name:"The nut-and-berry table",hit:[25,390,485,728]},
   gift:{id:"home-gift",x:962,y:600,artX:967,artY:377,artH:65,name:"Hazel’s brass acorn",hit:[835,270,1100,625]}
  }
 },
 clover:{
  worldArt:"wander-clover-world.webp",roomArt:"wander-clover-room.webp",
  home:{seatPose:[360,624,300],standingSize:270},
  map:{title:"Clover’s Cypress Riverwalk",spawn:[835,815],spriteSize:115,
   floor:[[425,920],[980,920],[1120,845],[1250,775],[1370,693],[1470,608],[1550,550],[1580,518],[1535,490],[1455,484],[1380,455],[1290,465],[1160,470],[1070,445],[1000,470],[880,495],[760,522],[695,551],[717,620],[724,710],[680,720],[425,720],[386,690],[260,682],[110,680],[155,735],[275,782],[345,850]],
   roads:[{points:[[550,710],[550,672],[525,626],[475,578],[421,535],[380,490]],r:36},{points:[[380,490],[367,450],[379,408],[425,373],[470,348]],r:23},{points:[[470,348],[528,326],[595,317],[660,320],[723,327],[783,340],[842,355]],r:14},{points:[[842,355],[897,373],[959,396],[1000,418],[1052,440],[1090,465]],r:22}],
   landmarks:[{x:1387,y:478,name:"Clover’s riverside cabin"},{x:665,y:327,name:"Cypress Boardwalk"},{x:870,y:650,name:"Riverbank Clearing"}],
   finds:[
    {id:"clover-planter",x:228,y:692,artX:228,artY:655,baked:true,name:"Riverside Planter Memory",detail:"The little planted barrel welcomes you to Clover’s riverbank. Someone has cared for this quiet corner.",crop:[120,525,260,180],hit:[130,542,340,705]},
    {id:"clover-bench",x:785,y:535,artX:775,artY:510,baked:true,name:"Cypress Shade Memory",detail:"A small patch of green between the old cypresses is a lovely spot to notice the river’s reflections.",crop:[730,423,170,135],hit:[744,455,846,560]},
    {id:"clover-boardwalk",x:660,y:320,artX:660,artY:311,baked:true,name:"Water Reflection Memory",detail:"Looking over the winding boardwalk, you see the sky caught in water. Keep this glimpse of the river.",crop:[535,204,250,165],hit:[605,263,716,360]}
   ],
   cache:{id:"cache",x:1509,y:490,artX:1510,artY:453,name:"Cypress River Cache",detail:"This small, carved riverbank chest has its own logbook. Add a little signature to Clover’s walk.",hit:[1460,400,1562,508]},
   bench:{id:"bench",x:703,y:565,artX:640,artY:492,name:"The riverside bench",detail:"There is a quiet bench looking towards the water and the cypresses. Watch the reflections ripple.",crop:[525,422,220,151],hit:[550,447,727,567]},
   stampName:"the Cypress Wanderer stamp",mapNote:"Follow the riverbank clearing or the winding Cypress Boardwalk all the way around. The cabin is on the right, and a small side path waits at the far left."
  },
  door:{id:"home-door",x:1387,y:460,artX:1385,artY:443,hit:[1317,275,1445,488]},
  sideDoor:{id:"side-door",x:367,y:450,artX:367,artY:435,hit:[319,395,410,485]},
  room:{spawn:[1450,688],floor:[[24,640],[135,635],[285,676],[445,676],[455,555],[760,555],[1025,540],[1055,565],[1325,585],[1395,603],[1545,610],[1615,651],[1640,915],[28,915]],
   exit:{id:"home-exit",x:1490,y:635,artX:1490,artY:590,name:"The blue river cabin door",hit:[1400,110,1595,650]},
   seat:{id:"home-seat",x:370,y:695,artX:365,artY:538,name:"The bay-window table",hit:[70,395,444,715]},
   gift:{id:"home-gift",x:1195,y:585,artX:1195,artY:379,artH:62,name:"Clover’s river stone pendant",hit:[1055,305,1355,607]}
  }
 },
 bramble:{
  worldArt:"wander-bramble-world.webp",roomArt:"wander-bramble-room.webp",
  home:{seatPose:[540,640,290],standingSize:260},
  map:{title:"Bramble’s Starlight Terrace",spawn:[835,865],spriteSize:116,
   floor:[[620,925],[615,866],[604,817],[570,780],[540,762],[500,744],[465,722],[415,713],[360,688],[270,680],[245,653],[130,637],[120,615],[139,580],[181,544],[224,507],[233,484],[212,451],[174,422],[140,394],[137,375],[151,354],[189,339],[219,329],[273,321],[345,318],[375,325],[371,338],[308,347],[255,357],[206,374],[200,395],[239,425],[289,457],[331,487],[355,510],[358,544],[346,573],[335,593],[365,610],[421,616],[455,609],[530,591],[650,580],[775,571],[920,574],[1030,585],[1040,606],[1101,623],[1165,645],[1260,652],[1428,657],[1510,680],[1505,706],[1450,741],[1377,771],[1300,788],[1210,781],[1130,785],[1073,810],[1045,860],[1040,918]],
   landmarks:[{x:1320,y:670,name:"Bramble’s starwatch roost"},{x:845,y:650,name:"Celestial Terrace"},{x:292,y:340,name:"Clifftop Path"}],
   finds:[
    {id:"bramble-cairn",x:275,y:630,artX:198,artY:600,baked:true,name:"Clifftop Cairn Memory",detail:"The stones seem to have been patiently balanced by an earlier traveller. In this imagined world, the cairn is a little reminder of journeys.",crop:[98,478,232,205],hit:[135,502,282,664]},
    {id:"bramble-opal",x:465,y:711,artX:439,artY:770,baked:true,name:"Moonstone Memory",detail:"A gleam along the edge of the terrace looks like a tiny piece of the moon. Take a memory, and leave the world just as you found it.",crop:[353,683,190,151],hit:[376,695,510,814]},
    {id:"bramble-feather",x:1190,y:759,artX:1207,artY:827,baked:true,name:"Celestial Feather Memory",detail:"The night breeze has brought a little feather to this beautiful place. Imagine all the skies it might have crossed.",crop:[1123,753,185,151],hit:[1142,769,1280,867]}
   ],
   cache:{id:"cache",x:1470,y:690,artX:1514,artY:617,name:"Starlight Keepsake Cache",detail:"A small chest rests beside the observatory terrace. Add your name to Bramble’s logbook among the stars.",hit:[1450,568,1588,711]},
   bench:{id:"bench",x:845,y:668,artX:845,artY:643,name:"The quiet starwatching place",detail:"The stars shine above the mountain ridge. Rest a little on this circular terrace and look up.",crop:[700,500,290,245],hit:[765,587,920,709]},
   stampName:"the Starlight Wanderer stamp",mapNote:"Explore the circular stone terrace and follow the winding clifftop paving on the left. Keep to the painted stone paths: the home is on the right and Moonlit Lookout is up the winding trail."
  },
  door:{id:"home-door",x:1317,y:674,artX:1319,artY:542,hit:[1230,420,1409,660]},
  sideDoor:{id:"side-door",x:292,y:337,artX:326,artY:314,hit:[249,285,377,363]},
  room:{spawn:[1432,650],floor:[[30,655],[175,625],[200,778],[690,778],[745,680],[665,630],[665,575],[740,555],[864,555],[965,545],[1024,585],[1250,585],[1325,580],[1525,600],[1545,640],[1645,645],[1645,920],[30,920]],
   exit:{id:"home-exit",x:1432,y:630,artX:1435,artY:577,name:"The roost’s curved door",hit:[1340,246,1525,660]},
   seat:{id:"home-seat",x:576,y:795,artX:576,artY:613,name:"The observatory's little table",hit:[280,495,670,810]},
   gift:{id:"home-gift",x:1140,y:626,artX:1141,artY:474,artH:60,name:"Bramble’s moon compass",hit:[1036,430,1237,650]}
  }
 }
};
