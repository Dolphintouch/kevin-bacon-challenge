/* Four optional, character-exclusive painted scenes. Geometry uses the 1672×941 artwork. */
window.WoodlandAbilities={
 pam:{
  title:"The Glimmerroot Hollow",action:"Pam · explore the roots",art:"ability-pam.webp",
  intro:"Pam slips through a little gap beneath the old gum tree. The roots open into a magical quiet hollow.",
  detail:"A handmade brass gum-leaf locket rests in a warm little root alcove. Pam knows how to find quiet places beneath the old trees. Remember the locket and the glowing forest, leaving it undisturbed.",
  entry:{id:"ability-entry",name:"A gap beneath the old roots",x:245,y:713,artX:221,artY:680,hitRadius:44},
  map:{spawn:[835,881],exit:{id:"ability-exit",x:835,y:881,name:"Back through the roots"},
   find:{id:"ability-find",x:1135,y:545,artX:1144,artY:353,name:"Gum-leaf Locket Memory",hit:[1038,289,1243,415]},
   floor:[[640,921],[985,921],[950,853],[1000,784],[1140,756],[1370,726],[1460,672],[1570,632],[1594,584],[1490,545],[1380,530],[1150,510],[930,515],[745,470],[625,445],[455,443],[310,480],[205,530],[138,573],[235,650],[340,706],[535,733],[650,774],[730,844]]}
 },
 hazel:{
  title:"The Amber Crown",action:"Hazel · climb the canopy",art:"ability-hazel.webp",
  intro:"Hazel scrambles up the old oak to a hidden platform above the canopy, where moonlight catches the autumn leaves.",
  detail:"An exquisite carved golden oak-leaf brooch catches the light on the tree stump. Hazel’s sure paws have brought you above the woodland, to a place the other friends cannot reach this way.",
  entry:{id:"ability-entry",name:"The little climbing branch",x:570,y:650,artX:550,artY:610,hitRadius:42},
  map:{spawn:[835,881],exit:{id:"ability-exit",x:835,y:881,name:"Climb down to the trail"},
   find:{id:"ability-find",x:1125,y:650,artX:1148,artY:450,name:"Oak-leaf Brooch Memory",hit:[1050,399,1243,496]},
   floor:[[650,917],[1014,917],[1010,843],[1080,785],[1280,766],[1415,713],[1530,655],[1560,589],[1470,545],[1335,520],[1310,618],[1210,643],[1020,637],[920,602],[940,526],[782,518],[475,527],[340,551],[255,610],[200,672],[340,733],[500,754],[625,819]]}
 },
 clover:{
  title:"The Hidden Cypress Bend",action:"Clover · follow the riverbank",art:"ability-clover.webp",
  intro:"Clover’s curious paws find a narrow, leafy path beside the river leading to a hidden bend. Stay on the dry bank and listen to the water.",
  detail:"A small turquoise shell gleams on a mossy river rock. Clover’s careful exploring reveals a secret world of reflections, cypresses and moonlight.",
  entry:{id:"ability-entry",name:"The narrow riverside track",x:842,y:355,artX:842,artY:346,hitRadius:38},
  map:{spawn:[835,881],exit:{id:"ability-exit",x:835,y:881,name:"Back along the riverbank"},
   find:{id:"ability-find",x:1060,y:566,artX:1074,artY:428,name:"Turquoise River Shell Memory",hit:[1025,396,1122,463]},
   floor:[[530,918],[1030,918],[1120,851],[1240,804],[1428,711],[1510,640],[1445,606],[1300,585],[1120,553],[940,539],[780,529],[600,522],[430,514],[290,483],[205,465],[135,425],[105,398],[137,359],[187,326],[211,316],[185,306],[135,301],[86,333],[57,398],[89,435],[135,500],[150,560],[150,626],[244,690],[360,750],[480,829]]}
 },
 bramble:{
  title:"Above the Sleeping Mountains",action:"Bramble · fly to the aurora",art:"ability-bramble.webp",
  intro:"Captain Bramble spreads his wings and glides to a secret mountaintop perch. Beyond the cloud-covered mountains, an aurora dances overhead.",
  detail:"A little silver star pendant gleams on a moonlit stone. Captain Bramble has brought you high above the valley for a rare view of the sleeping mountains and shimmering sky.",
  entry:{id:"ability-entry",name:"The sheltered take-off ledge",x:1030,y:630,artX:1030,artY:610,hitRadius:44},
  map:{spawn:[835,881],exit:{id:"ability-exit",x:835,y:881,name:"Fly back to the terrace"},
   find:{id:"ability-find",x:1080,y:612,artX:1080,artY:481,name:"Silver Star Pendant Memory",hit:[984,437,1164,531]},
   floor:[[668,918],[1030,918],[1032,862],[1120,814],[1290,775],[1440,725],[1558,652],[1540,625],[1360,610],[1265,604],[1220,582],[1080,596],[940,580],[882,536],[741,537],[540,536],[382,547],[262,575],[282,616],[345,679],[392,722],[570,783],[644,838]]}
 }
};
