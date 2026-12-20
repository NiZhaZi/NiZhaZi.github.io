/* Ocean Feast — authored game data; all dimensions are arcade scales. */
window.OceanData = (() => {
  const rows = [
    ['欧洲鳀','European anchovy','Engraulis encrasicolus','近岸鱼群','细长银色身体、半透明鱼鳍与深色背部。','school','#b8d8de'],
    ['欧洲沙丁鱼','European sardine','Sardina pilchardus','近岸鱼群','银亮的侧腹与流线形身体，适合成群巡游。','school','#b6d0cf'],
    ['大西洋鲱','Atlantic herring','Clupea harengus','冷水鱼群','蓝绿色背部与银色腹部构成典型的反荫蔽配色。','school','#99bbc8'],
    ['眼斑双锯鱼','Clownfish','Amphiprion ocellaris','热带珊瑚礁','橙色身体上有三条白色横带，边缘带黑色描边。','reef','#f6a05a'],
    ['蓝刺尾鱼','Blue tang','Paracanthurus hepatus','热带珊瑚礁','鲜蓝色体侧、黑色图案与黄色尾鳍非常醒目。','reef','#4ca1ea'],
    ['黄高鳍刺尾鱼','Yellow tang','Zebrasoma flavescens','热带珊瑚礁','侧扁的亮黄色身体，背鳍与臀鳍轮廓高而圆。','reef','#f1d65f'],
    ['镊口鱼','Copperband butterflyfish','Chelmon rostratus','热带珊瑚礁','狭长吻部与铜橙色竖纹是鲜明的外形特征。','reef','#e9bd79'],
    ['女王神仙鱼','Queen angelfish','Holacanthus ciliaris','热带珊瑚礁','蓝黄相间的侧扁体形，额部具有冠状深色斑纹。','reef','#86c9cb'],
    ['蓑鲉','Red lionfish','Pterois volitans','珊瑚礁与沉船','红褐条纹、扇状胸鳍与醒目的鳍棘。对应一代经典蓑鲉形象，按游戏体型参与食物链。','reef','#c58b73'],
    ['虹彩鹦嘴鱼','Rainbow parrotfish','Scarus guacamaia','热带珊瑚礁','粗壮的身体与喙状口部，体表带蓝绿及暖色调。','reef','#72c8ae'],
    ['斑点隆头鱼','Ballan wrasse','Labrus bergylta','岩礁与海藻区','厚唇与有斑纹的鳞片，体色变化较丰富。','reef','#b49471'],
    ['欧洲海鲈','European sea bass','Dicentrarchus labrax','近岸与河口','银灰色身躯、深色背部与分明的背鳍。','hunter','#a1c1c9'],
    ['大西洋鲭','Atlantic mackerel','Scomber scombrus','温带上层海洋','蓝绿背部具有波浪状暗纹，尾柄细而有力。','school','#73b8c2'],
    ['红笛鲷','Northern red snapper','Lutjanus campechanus','近岸礁区','红粉色鳞片和轮廓清晰的背鳍。','hunter','#d79583'],
    ['褐点石斑鱼','Brown-marbled grouper','Epinephelus fuscoguttatus','珊瑚礁与礁洞','大口、厚重的身体和褐色斑驳花纹。','hunter','#a59c80'],
    ['珍鲹','Giant trevally','Caranx ignobilis','礁区与外海','侧扁而强壮，头部较陡，尾鳍深叉。','hunter','#96b8b9'],
    ['鲯鳅','Mahi-mahi','Coryphaena hippurus','热带与亚热带外海','蓝绿金黄的虹彩身体，长背鳍几乎延伸至尾部。','hunter','#a6d561'],
    ['大魣','Great barracuda','Sphyraena barracuda','礁区与外海','细长的鱼雷形身体与突出的下颌。','hunter','#afbdc3'],
    ['黄鳍金枪鱼','Yellowfin tuna','Thunnus albacares','温暖外海','纺锤形身体，黄色离鳍与弯曲的镰状鳍。','hunter','#a5bdb2'],
    ['大西洋蓝鳍金枪鱼','Atlantic bluefin tuna','Thunnus thynnus','远洋水域','厚实的纺锤形身体与新月状尾鳍。','hunter','#7d99a7'],
    ['大西洋鳕','Atlantic cod','Gadus morhua','冷水大陆架','带斑点的体表、三枚背鳍和下颌触须。','hunter','#b7b0a0'],
    ['大西洋鲑','Atlantic salmon','Salmo salar','北大西洋与河流','银色成鱼带深色斑点，尾前具有小脂鳍。','hunter','#b9c1c4'],
    ['牙鲆','Olive flounder','Paralichthys olivaceus','近岸海底','扁平的身体与斑驳伪装，双眼位于身体同侧。','bottom','#aa9c7e'],
    ['绿裸胸鳝','Green moray','Gymnothorax funebris','礁洞与缝隙','长而柔韧的鳗形身体，没有胸鳍。','hunter','#94a76d'],
    ['黑鳍礁鲨','Blacktip reef shark','Carcharhinus melanopterus','热带浅礁','背鳍等部位的黑色鳍尖，是辨识它的线索。','apex','#a0bbc0'],
    ['路氏双髻鲨','Scalloped hammerhead','Sphyrna lewini','热带与温带外海','横向扩展的头部形成标志性的锤形轮廓。','apex','#a6b7bf'],
    ['大白鲨','Great white shark','Carcharodon carcharias','沿岸与外海','背部灰色、腹部白色，躯干粗壮，尾鳍有力。','apex','#b9c5ce'],
    ['鲸鲨','Whale shark','Rhincodon typus','温暖海洋','宽阔头部、斑点与纵横浅纹。作为温和的背景巨兽出现。','neutral','#8dabb9'],
    ['双吻前口蝠鲼','Oceanic manta ray','Mobula birostris','温暖外海','翼状胸鳍、头鳍和修长尾部，缓慢掠过海域。','neutral','#92a2b1'],
    ['绿海龟','Green sea turtle','Chelonia mydas','热带与亚热带海洋','流线形龟壳与桨状前肢。游戏中只作环境生物。','neutral','#9baf85'],
    ['宽吻海豚','Bottlenose dolphin','Tursiops truncatus','沿岸与外海','弯曲背鳍、短吻与水平尾叶。游戏中不会攻击玩家。','neutral','#a4bec8'],
    ['虎鲸','Orca','Orcinus orca','多种海洋环境','黑白色块、高背鳍与眼后白斑。是本作大型追逐者。','apex','#cad2d3'],
    ['座头鲸','Humpback whale','Megaptera novaeangliae','广泛迁徙的海洋','修长胸鳍、头部结节与宽大的水平尾叶。','neutral','#92a5b2'],
    ['海月水母','Moon jelly','Aurelia spp.','近岸与上层海洋','半透明伞体与四个环状结构，随水流轻缓脉动。','hazard','#a9d9e2'],
    ['莱氏拟乌贼','Bigfin reef squid','Sepioteuthis lessoniana','温暖近岸水域','身体两侧的宽鳍与前端腕足，具有喷射游动的轮廓。','squid','#c1a7ae'],
    ['约氏黑角鮟鱇','Black seadevil','Melanocetus johnsonii','深海中层','雌鱼具有醒目的头部诱饵器、大口与暗色身体。','deep','#8d939c'],
    ['海鲂','John Dory','Zeus faber','温带大陆架与近底水域','侧扁的银灰色身体、体侧黑色圆斑与细长背鳍棘。大而斜向上的口可向前伸出，对应一代 J.D. 的真实原型。','hunter','#c2b77e'],
    ['蓝环神仙鱼','Blue-ringed angelfish','Pomacanthus annularis','热带珊瑚礁','暖褐色体侧分布弧形蓝纹，鳃盖后有蓝色环斑。作为一代 Andy 神仙鱼形象的现实参照。','reef','#cfad64'],
    ['叉鼻鲀（黄色型）','Guineafowl puffer','Arothron meleagris','热带礁区','圆钝头部、小口与扇形尾鳍；黄色体色型为一代黄色河豚提供现实参照。','reef','#e0cb68'],
    ['大西洋蓝枪鱼','Atlantic blue marlin','Makaira nigricans','热带与亚热带远洋','蓝色背部、银色侧腹与长枪状吻。真正的嘴在长吻根部，游动时背鳍可收拢。','hunter','#839fad'],
    ['地中海银汉鱼','Mediterranean sand smelt','Atherina hepsetus','近岸与河口鱼群','细长半透明身体，体侧贯穿银色纵带。为一代小鱼群提供真实海洋鱼类参照。','school','#b7d3d6'],
    ['白胸刺尾鱼','Powder blue surgeonfish','Acanthurus leucosternon','热带珊瑚礁','粉蓝色身体、黑色面部、白色胸口与黄色背鳍；丰富经典刺尾鱼的真实配色。','reef','#80bad5'],
    ['黄尾高鳍刺尾鱼','Yellowtail purple tang','Zebrasoma xanthurum','红海与邻近礁区','紫蓝色的高而侧扁的身体，配有醒目的黄色尾鳍。','reef','#9388b9'],
    ['密斑刺鲀','Spot-fin porcupinefish','Diodon hystrix','热带礁区与洞穴','浅褐底色上布满黑斑，体表具有可竖起的棘，圆眼与小嘴十分突出。','reef','#c8b68b'],
    ['角镰鱼','Moorish idol','Zanclus cornutus','热带珊瑚礁','黑白黄色带与长长的背鳍丝，细吻用于啄取礁面食物。','reef','#dbc57a'],
    ['紫金鲈','Royal gramma','Gramma loreto','加勒比礁壁与岩穴','前半身紫色，后半身金黄色，背鳍带小黑斑。','reef','#a97dcc'],
    ['角箱鲀','Longhorn cowfish','Lactoria cornuta','热带沙地与海草床','体表骨板形成箱状躯干，头部和尾部有角状突起。','reef','#d4c575'],
    ['条纹羊鱼','Striped red mullet','Mullus surmuletus','温带沙底与岩礁','体侧红色纵带，下颌的两根触须用于寻找底栖食物。','bottom','#c48d7b'],
    ['蓝鳍鲂鮄','Bluefin gurnard','Chelidonichthys kumu','温带大陆架海底','红褐色身体与蓝绿色大胸鳍；游离胸鳍条可在底部探查食物。','bottom','#bf8f78'],
    ['长吻海马','Longsnout seahorse','Hippocampus reidi','热带近岸海草与红树林','直立身体、管状长吻与可卷曲的尾巴，依靠小背鳍缓慢移动。','bottom','#d3b76c'],
    ['普通章鱼','Common octopus','Octopus vulgaris','温暖海底与岩穴','柔软的囊状身体连接八条腕，皮肤斑驳多变，嘴位于腕的中央根部。','bottom','#b79985'],
    ['欧洲乌贼','Common cuttlefish','Sepia officinalis','温带近岸海底','宽扁外套膜两侧有波浪形鳍裙，腕足前伸，体表常见斑驳条纹。','squid','#c4b5a0'],
    ['大砗磲','Giant clam','Tridacna gigas','热带浅礁','厚重波褶双壳与彩色外套膜。游戏中固定在礁底，开口时可能出现珍珠；闭合前会预警，合拢时吞掉开口附近的玩家与 NPC。此捕食行为是街机玩法设定。','neutral','#9dbbb0'],
    ['蓝指海星','Blue sea star','Linckia laevigata','热带浅海礁坪','蓝色的腕从中央盘伸出。自然界中它生活在礁底，游戏里则是所有海域都会从上方落下的奖励。用嘴接住得 500 分，不增加成长值。','bonus','#6ba3dc'],
    ['翻车鱼','Ocean sunfish','Mola mola','温带与热带远洋','圆而侧扁的躯干、高背鳍与臀鳍，尾端是短而宽的舵鳍。游戏中温和巡游。','neutral','#acb6be'],
    ['浅海长尾鲨','Common thresher shark','Alopias vulpinus','温带与亚热带沿岸外海','尾鳍上叶极长，身体背面蓝灰、腹面较浅。嘴位于短吻下方。','apex','#9bb2bf'],
    ['大青鲨','Blue shark','Prionace glauca','温带与热带外海','深蓝背部、修长胸鳍与纤细躯干，在开放水域持续游动。','apex','#779ebd'],
    ['欧氏尖吻鲛','Goblin shark','Mitsukurina owstoni','深水大陆坡','长而扁的吻与可前突的颌；嘴在吻下方，身体偏粉灰色。','apex','#c3a1a8'],
    ['皇带鱼','Giant oarfish','Regalecus glesne','远洋中层水域','银色带状身体，红色背鳍沿身体延伸，头顶有高耸的鳍条。作为环境生物游过。','neutral','#b8b5c0'],
    ['鹦鹉螺','Chambered nautilus','Nautilus pompilius','热带礁坡深水','带棕褐色横纹的螺旋外壳，多根触手从壳口伸出；嘴位于触手根部。','squid','#c7b094'],
    ['太平洋蝰鱼','Pacific viperfish','Chauliodus macouni','深海中层','细长身体、大口尖牙与成排发光器，头部上方有细长背鳍条。','deep','#8b9aa8'],
    ['大西洋黑巨口鱼','Black dragonfish','Idiacanthus atlanticus','热带与亚热带深海','雌鱼呈细长黑色，颏部有发光须，长牙和腹面发光器构成鲜明轮廓。','deep','#81909e'],
    ['半裸银斧鱼','Half-naked hatchetfish','Argyropelecus hemigymnus','深海中层','银色高而侧扁的前躯像小斧头，腹面发光器用于融入上方微光。','deep','#a0bbc9'],
    ['斑点灯笼鱼','Spotted lanternfish','Myctophum punctatum','远洋中层水域','小型银灰色身体与排列有序的发光器，是深海食物网的重要小鱼。','school','#98b4bb'],
    ['角高体金眼鲷','Common fangtooth','Anoplogaster cornuta','深海中层至深层','虽然体型不大，却有粗壮头部、大口与极长牙齿，身体呈深褐色。','deep','#9e9893'],
    ['宽咽鱼','Pelican gulper eel','Eurypharynx pelecanoides','深海中层与深层','硕大的囊状口部连接细长黑色身体，尾端细如鞭。','deep','#8d939f'],
    ['管眼鱼','Barreleye','Macropinna microstoma','北太平洋深海中层','透明头罩内可见绿色管状眼。前端小点不是主眼，嘴在头部最前下方。','deep','#92b5b1'],
    ['吸血鬼乌贼','Vampire squid','Vampyroteuthis infernalis','低氧深海水层','红褐色身体和连接腕的蹼膜。实际以海洋雪等碎屑为食，游戏中是安全环境生物。','neutral','#b28285'],
    ['大王乌贼','Giant squid','Architeuthis dux','远洋深水','长筒形外套膜、大眼、八条腕和两条更长的触腕；嘴藏在腕足根部。','deep','#bb9390'],
    ['大王具足虫','Giant isopod','Bathynomus giganteus','深水大陆坡海底','分节甲壳、复眼与多对步足。沿海底缓慢爬行。','bottom','#b1a9a8'],
    ['铠甲虾','Squat lobster','Munidopsis spp.','深水海底与部分热泉区域','淡色甲壳、细长螯足和折叠腹部，贴近底部活动。','bottom','#cfb9b0'],
    ['海猪','Sea pig','Scotoplanes spp.','深海软底','半透明的粉色海参，用管足在软泥上行走。游戏中仅作安全的海底环境生物。','neutral','#caa4bd'],
    ['皇帝神仙鱼','Emperor angelfish','Pomacanthus imperator','热带珊瑚礁','成鱼体侧布满明亮的蓝黄横纹，眼部有深色面罩。','reef','#e5c866'],
    ['斜带锉鳞鲀','Lagoon triggerfish','Rhinecanthus aculeatus','浅礁与沙质泻湖','吻端至眼周的蓝色细纹，与体侧黑色斜带组成清晰的图案。','reef','#c6ae7e'],
    ['花斑连鳍鱼','Mandarinfish','Synchiropus splendidus','热带珊瑚礁底部','蓝绿色与橙色纹路布满小巧的身体，用宽胸鳍在礁面上活动。','bottom','#80c2b6'],
    ['波纹唇鱼','Humphead wrasse','Cheilinus undulatus','热带礁坡与泻湖','又称苏眉。成鱼的大额隆起、厚唇和蓝绿色鳞片十分醒目。','hunter','#85b4a2'],
    ['纵带胡椒鲷','Oriental sweetlips','Plectorhinchus vittatus','热带珊瑚礁','成鱼身体带有深浅相间的纵纹，黄色鳍面上散布黑点。','reef','#d2c082'],
    ['日本松球鱼','Japanese pineconefish','Monocentris japonica','岩礁洞穴与礁坡','黄鳞边缘的黑色网纹像松果鳞片，下颌两侧具有发光器。','reef','#dbc17e'],
    ['叶海龙','Leafy seadragon','Phycodurus eques','澳大利亚南部海藻床','叶片状附肢提供伪装，细长管状吻可迅速吸入小虾。','bottom','#b6c291'],
    ['大西洋狼鱼','Atlantic wolffish','Anarhichas lupus','北大西洋冷水岩底','粗大的头部与明显的条带，颚部牙齿适于处理硬壳猎物。','hunter','#99a1ab'],
    ['西印度洋矛尾鱼','West Indian Ocean coelacanth','Latimeria chalumnae','深水岩礁与洞穴','肉质偶鳍和三叶形尾部是它的辨识线索。以安全的环境生物出现。','neutral','#839eab'],
    ['欧鲽','European plaice','Pleuronectes platessa','温冷水域沙泥底','褐色有眼侧带鲜明的橙红斑点，扁平身体紧贴海底。','bottom','#c8a07d'],
    ['欧洲螯龙虾','European lobster','Homarus gammarus','东北大西洋礁底','深蓝褐色甲壳、长触角与两只大螯。捕食位置在头部螯足后方。','bottom','#8aa5a5'],
    ['雀尾螳螂虾','Peacock mantis shrimp','Odontodactylus scyllarus','热带礁区砂石洞穴','明亮的绿蓝甲壳、突出复眼和匀称的捕捉附肢。','bottom','#86c6a8'],
    ['芭蕉旗鱼','Indo-Pacific sailfish','Istiophorus platypterus','热带与亚热带外海','高大的帆状背鳍与细长吻部，口部位于长吻根部。','hunter','#85a8c4'],
    ['剑鱼','Broadbill swordfish','Xiphias gladius','温暖外海与深水','上颌延伸成扁长的剑形，粗壮身体前方有高大的第一背鳍。','hunter','#8fa9b5'],
    ['豹纹三齿鲨','Leopard shark','Triakis semifasciata','东北太平洋近岸浅水','灰色体侧带深色鞍斑与散点，嘴位于吻部下方。','apex','#acaa99'],
    ['格陵兰睡鲨','Greenland shark','Somniosus microcephalus','北极与北大西洋深水','灰褐色身体和短钝的吻，宽大的胸鳍帮助它缓缓巡游。','apex','#99a7a8'],
    ['南极犬牙鱼','Antarctic toothfish','Dissostichus mawsoni','南大洋冷水大陆架','大头、宽口与粗壮躯干，灰褐体表带斑驳花纹。','hunter','#9da6ab'],
    ['南极磷虾','Antarctic krill','Euphausia superba','南大洋上层水域','粉红半透明的甲壳与长触角。它在极地海域以小型猎物出现。','school','#d3adae'],
    ['长吻帆蜥鱼','Longnose lancetfish','Alepisaurus ferox','远洋中层水域','细长身躯、帆状背鳍和长牙，穿行于外海与暮光水域。','deep','#99abb7'],
    ['斑点银鲛','Spotted ratfish','Hydrolagus colliei','东北太平洋大陆架与大陆坡','银褐体色带浅斑，眼睛较大，尾部纤细如鞭。','deep','#aeb4ab'],
    ['大西洋足球鮟鱇','Atlantic footballfish','Himantolophus groenlandicus','远洋深水','雌鱼身体圆厚、皮肤多突起，吻上方有诱饵器，大口向前张开。','deep','#a59ba8'],
    ['小飞象章鱼','Dumbo octopus','Grimpoteuthis spp.','远洋深水与近底水域','头部两侧有像耳朵的鳍，腕之间有蹼。游戏中可安全观察。','neutral','#baa6bb'],
    ['巨螯蟹','Japanese spider crab','Macrocheira kaempferi','日本近海大陆架与大陆坡','橙白色长步足从小而圆的甲壳伸出，沿海底移动。','bottom','#c69c8d'],
    ['黑吞噬鱼','Black swallower','Chiasmodon niger','远洋深海','黑色身体与宽大的颌，腹部皮肤可扩张以容纳猎物。','deep','#9ca2ac'],
    ['青绿光鳃鱼','Blue-green chromis','Chromis viridis','印度洋和太平洋浅礁','成群在枝状珊瑚上方取食，侧身时闪出淡青色的光。','school','#57cec6'],
    ['黄尾蓝雀鲷','Yellowtail blue damselfish','Chrysiptera parasema','西太平洋珊瑚礁','钴蓝色身体配上鲜黄尾鳍，常在珊瑚枝间寻找掩护。','reef','#5288ed'],
    ['大西洋军曹雀鲷','Sergeant major','Abudefduf saxatilis','热带大西洋浅礁','银白身躯上的五道深色横带像军衔条纹，背部略带黄色。','reef','#d9c870'],
    ['长棘松鼠鱼','Longspine squirrelfish','Holocentrus rufus','西大西洋礁洞与沉船','红色鳞片间夹着细白纵纹，大眼有助于在昏暗的礁洞活动。','reef','#eb8769'],
    ['太平洋沙丁鱼','Pacific sardine','Sardinops sagax','太平洋沿岸上层水域','银亮的体侧有一列小圆斑，常成群经过海藻林外缘。','school','#a3c6d9'],
    ['加州海猪鱼','Señorita wrasse','Oxyjulis californica','北美西岸岩礁和巨藻林','体形细长，尾柄有黑斑。有时会为较大的鱼清除寄生虫。','reef','#eb9761'],
    ['海带鲈','Kelp bass','Paralabrax clathratus','加利福尼亚及下加利福尼亚岩礁','深浅相间的斑块在海藻投下的阴影中很难辨认。','hunter','#bea773'],
    ['加州羊头鱼','California sheephead','Semicossyphus pulcher','东北太平洋巨藻林与岩礁','成年雄鱼头尾深色，身体中段鲜红，下巴白色。强壮的牙齿可咬碎海胆。','hunter','#ca625c'],
    ['鲻鱼','Flathead grey mullet','Mugil cephalus','沿岸浅滩、河口和潟湖','头顶扁平，体侧有多条细暗纹，常在咸淡水交界处集群。','school','#adb7b9'],
    ['银大眼鲳','Silver moony','Monodactylus argenteus','印度洋和西太平洋红树林','扁而高的身体像一片银叶，小鱼会在红树林根系间穿梭。','school','#e6ce86'],
    ['射水鱼','Banded archerfish','Toxotes jaculatrix','印度洋和西太平洋河口','向上倾斜的嘴方便它从水面下瞄准昆虫。留意红树林的水面。','hunter','#c2b582'],
    ['紫红笛鲷','Mangrove red snapper','Lutjanus argentimaculatus','印度洋和西太平洋河口与近岸礁区','幼鱼常躲在红树气生根和倒木之间，长大后会移往近海礁区。','hunter','#c1775c'],
    ['极地鳕','Polar cod','Boreogadus saida','北极海冰下方和陆架水域','身体细长，背部有褐色细斑。幼鱼常在浮冰下寻找食物和掩护。','school','#adbccc'],
    ['南极银鱼','Antarctic silverfish','Pleuragramma antarcticum','南极大陆架水域','银色小鱼会在南极冷水中集群，是许多南极动物的猎物。','school','#bacbe1'],
    ['毛鳞鱼','Capelin','Mallotus villosus','北大西洋与北太平洋冷水区','银色的鱼身背部泛着橄榄绿，在北方冷水中形成庞大的鱼群。','school','#9ebdae'],
    ['黑鳍冰鱼','Blackfin icefish','Chaenocephalus aceratus','南大洋岛屿附近的陆架海底','淡色身体、宽大的胸鳍和扁长的吻很醒目。血液中没有血红蛋白。','bottom','#ccc9c8'],
    ['热带飞鱼','Tropical two-wing flyingfish','Exocoetus volitans','热带与亚热带大洋表层','宽而长的胸鳍在跃出水面后能像翼一样展开。游戏中常沿上层游动。','school','#92bce6'],
    ['圆鲹','Mackerel scad','Decapterus macarellus','温暖的外海与岛屿附近','流线形的银蓝色身体和深叉尾鳍适合快速集群巡游。','school','#a1bfbf'],
    ['舟鰤','Pilot fish','Naucrates ductor','热带和亚热带远洋','身侧的深色条带十分醒目，常在鲨鱼或漂浮物旁游动。','school','#7495c9'],
    ['长鳍真鲨','Oceanic whitetip shark','Carcharhinus longimanus','暖水远洋上层','宽圆的胸鳍和第一背鳍末端有白色斑块。嘴在吻的下方。','apex','#a79c8c'],
    ['透明胸斧鱼','Diaphanous hatchetfish','Sternoptyx diaphana','暖水大洋中层','身体侧扁，轮廓像一柄小斧头，腹缘排列着一串发光器。','school','#8dbedb'],
    ['深海鼠尾鳕','Abyssal grenadier','Coryphaenoides armatus','深海大陆坡与深海平原','前半身粗壮，尾部逐渐收细，常在海底上方寻找食物。','deep','#ab9588'],
    ['热泉盲虾','Vent shrimp','Rimicaris exoculata','大西洋中脊热液喷口','乳白色的虾群密集分布在喷口岩壁，鳃室内的微生物可为它提供营养。','bottom','#e3c9b0'],
    ['热泉绵鳚','Hydrothermal vent eelpout','Pachycara thermophilum','大西洋中脊热泉附近','身体柔长，尾部逐渐变细，在热液喷口周围的海底活动。','bottom','#d29c8d'],
  ];
  const classicCharacters={37:'Andy',8:'Leon',35:'Eddie',36:'J.D.',31:'Orville'};
  const originals=new Set([4,5,8,9,17,18,19,26,31,35,36,37,38,39,40,41,42]);
  const benthic=new Set([22,47,48,49,50,52,69,70,71,74,78,81,82,83,94,111,118,119]),rigid=new Set([28,33,49,50,51,52,53,54,59,67,68,69,70,71,34,118]);
  const surface=new Set([106,112]),upper=new Set([0,1,2,12,96,100,104,105,108,109,110,113]),slope=new Set([22,23,48,77,79,80,86,91,117]);
  const species = rows.map((r,id)=>({id,name:r[0],en:r[1],latin:r[2],habitat:r[3],note:r[4],role:r[5],color:r[6],classic:originals.has(id),character:classicCharacters[id]||'',benthic:benthic.has(id),layer:surface.has(id)?[.04,.21]:upper.has(id)?[.10,.64]:slope.has(id)?[.51,.94]:null,rigid:rigid.has(id)}));
  for(const id of [38,43]){species[id].puffer=true;species[id].note+=' 游戏中遇到较大的鱼靠近会鼓胀，膨胀时不能吞食，会弹开碰到它的鱼；缩回后恢复普通体型规则。';}
  const classicPlayers=[37,8,35,36,31];
  const maps = [
    {id:0,name:'珊瑚浅海',en:'CORAL LAGOON',depth:'02 — 30 M',color:'#64dfcd',desc:'从印太珊瑚浅礁游到红海与加勒比。寻找躲在珊瑚间的雀鲷。',current:0,dark:0,stages:['初入浅海','珊瑚间隙','海星礁壁','暗礁猎手','潮汐盛宴','礁区之王']},
    {id:1,name:'海带森林',en:'KELP FOREST',depth:'15 — 45 M',color:'#b3cd83',desc:'在加州巨藻林寻找羊头鱼，在南澳海藻床辨认叶海龙。',current:12,dark:0,stages:['林间微光','摇曳长廊','猎手的影子','金色波纹','逆流前行','森林领主']},
    {id:2,name:'红树林河口',en:'MANGROVE ESTUARY',depth:'02 — 15 M',color:'#d5c38c',desc:'红树根间藏着鲻鱼和幼鲷。沿着水面寻找射水鱼。',current:28,dark:0,stages:['根系迷宫','涨潮时分','河口快游','沙洲伏击','银鳞漩涡','潮间霸主']},
    {id:3,name:'蔚蓝远洋',en:'THE OPEN BLUE',depth:'00 — 180 M',color:'#79c9ef',desc:'追随飞鱼和圆鲹穿越大洋表层，留意巡游的长鳍真鲨。',current:18,dark:0,stages:['离岸航线','追逐蓝光','金枪鱼风暴','巨兽来访','远洋狂潮','蓝海王者']},
    {id:4,name:'沉船遗迹',en:'THE LOST WRECK',depth:'12 — 100 M',color:'#a5bbc7',desc:'在日本近海的沉船里寻找松球鱼，或游过东大西洋旧港的石拱和陶罐。',current:6,dark:.16,stages:['无声甲板','失落古城','船舱藏影','海底宝藏','残骸追逐','陶罐洞穴']},
    {id:5,name:'极地冰海',en:'POLAR WATERS',depth:'10 — 350 M',color:'#b4e3ec',desc:'北极圈有成群的极地鳕和毛鳞鱼，南极冰缘则聚集着磷虾和银鱼。',current:22,dark:.07,stages:['冰下之光','寒流鱼群','蓝色裂隙','虎鲸航迹','冰海竞速','极境生存']},
    {id:6,name:'暮光水域',en:'THE TWILIGHT ZONE',depth:'200 — 1,000 M',color:'#9eafe4',desc:'日光渐渐退去，生物微光浮现。视野收窄，保持耐心。',current:8,dark:.32,stages:['光的边缘','海洋之雪','微光猎手','无声迁徙','幽蓝脉冲','暮光之主']},
    {id:7,name:'深渊热泉',en:'THE ABYSS',depth:'1,000 — 3,500 M',color:'#bca6df',desc:'从深海陆坡潜入大西洋中脊。留意热泉盲虾和沿海底游动的绵鳚。',current:10,dark:.43,stages:['深渊入口','黑色烟囱','热泉边缘','最后的光','寂静狂潮','深海食物链']},
  ];
  // A stage and its preview share one local community. Only the guide takes
  // the union. Size groups are arcade roles, including juveniles and adults.
  const pools=['small','medium','large','predators','hazards','ambient','bonuses'];
  const zone=(region,player,small,medium,large,predators,ambient,hazards=[33])=>
    ({region,player,small,medium,large,predators,ambient,hazards,bonuses:[53]});
  const communities=[
    [
      zone('印太珊瑚浅礁',37,[3,96,97,4,5,6,74,83],[8,34,37,38,41,44,46,72,73,76],[14,15,43,75],[24,17],[28,29,52]),
      zone('红海外礁',42,[96,42,44,83],[8,38,46,72,73],[14,15,75],[24,17],[29,27]),
      zone('加勒比礁壁',7,[98,45,49],[7,99,9,43],[13,23,9],[17,25],[29,30])
    ],[
      zone('东北大西洋藻林',36,[0,1,2],[10,12,47,51,81,82],[11,20,21,36,50],[79,20],[30]),
      zone('加州巨藻林',102,[100,101],[102,103,91],[102,103,86],[86,26],[32,30]),
      zone('南澳海藻床',36,[100,78,104],[48,77,34],[36,48],[26,55],[30,32])
    ],[
      zone('印太红树水道',106,[105,104,106],[34,106,107],[107,15],[17,24],[29,30]),
      zone('加勒比河口',9,[49,104,98],[9,43,99],[13,17],[17,25],[30,29])
    ],[
      zone('热带太平洋',16,[112,113,114],[114,16,18],[18,84,85],[115,56,84],[27,28,30,54],[]),
      zone('北大西洋锋面',19,[1,2,12,0],[12,16,19],[19,39,85,90],[55,56,25],[32,54,30])
    ],[
      zone('日本近海沉船',36,[77,100,34],[8,22,48,77],[36,94,14],[25,26],[30,29]),
      zone('东大西洋旧港',11,[0,1,40],[10,47,51,81,82],[11,36,50],[55,26],[30])
    ],[
      zone('北极圈陆架',31,[108,110,2],[108,20,21],[20,79],[87,31],[32]),
      zone('南极冰缘',31,[89,109],[109,111],[88,111],[31,88],[32],[])
    ],[
      zone('北太平洋陆坡',60,[66,116,62],[60,64,91],[35,60,90,85],[57,68],[58,67],[]),
      zone('北大西洋中层',61,[62,63,116],[35,64,95],[61,92,90,85],[68,87,56],[58,67],[]),
      zone('印度洋深礁',35,[116,62],[59,64,35],[35,60,90],[57,68],[80,67],[])
    ],[
      zone('深海大陆坡',35,[70,95,64],[69,35,95],[61,92,117],[65,68],[71,93,67],[]),
      zone('大西洋中脊热泉',117,[118,70,64],[119,95,35],[117,119,92],[65,117],[93,71],[])
    ]
  ];
  for(const m of maps){
    m.zones=communities[m.id];m.player=m.zones[0].player;
    for(const pool of pools)m[pool]=[...new Set(m.zones.flatMap(z=>z[pool]))];
  }
  // Scenes decorate existing habitats. Their level numbers are one-based
  // here so the gallery, campaign and free swim share one route table.
  const scenes=[
    {key:'ridge',name:'珊瑚海岭',en:'Big Ridge',levels:[1,2,4,5]},
    {key:'deep',name:'幽暗深海',en:'Deep Sea',levels:[37,38,39,40,41,42]},
    {key:'city',name:'失落古城',en:'Lost City',levels:[26],file:'scenes/city.webp',focus:[.07,.59]},
    {key:'pottery',name:'陶罐洞穴',en:'Pottery Cave',levels:[30],file:'scenes/pottery.webp',focus:[.06,.76]},
    {key:'stars',name:'海星礁壁',en:'Star Fish',levels:[3,6],file:'scenes/stars.webp',focus:[.99,.34]},
    {key:'wreck',name:'海底宝藏',en:'Sunken Treasure',levels:[28]}
  ];
  const sceneAt=new Map(scenes.flatMap(scene=>scene.levels.map(n=>[n-1,scene])));
  function atZone(mapId,local=0){
    const map=maps[mapId];
    return {...map,...map.zones[local%map.zones.length],scene:sceneAt.get(mapId*6+local)};
  }
  const forLevel=level=>atZone(level.map,level.local);
  for(const s of species){
    s.maps=maps.filter(m=>pools.some(pool=>m[pool].includes(s.id))).map(m=>m.id);
    s.regions=communities.flat().filter(z=>pools.some(pool=>z[pool].includes(s.id))).map(z=>z.region);
  }
  // Mature body spans in game units. Compress the ocean's range of lengths so
  // a krill is still legible and a whale doesn't obscure the entire playfield.
  // Rows follow the stable guide IDs, ten at a time. Adult and juvenile cohorts
  // share this profile even when an animal occurs in more than one habitat.
  const adultSpan=[
    32,40,47,30,46,41,43,76,71,111,       // 00–09
    78,109,66,119,135,140,96,183,146,187,
    157,110,87,136,188,229,264,415,311,137,
    208,296,485,53,63,64,92,69,79,161,
    31,53,42,91,56,26,71,58,98,36,
    119,65,156,54,208,235,219,232,354,55,
    82,92,29,30,51,172,40,67,291,74,
    30,46,71,58,25,156,88,49,49,166,
    149,73,68,34,214,155,183,276,184,24,
    136,92,90,78,157,53,28,26,42,57,
    39,42,98,112,50,45,63,120,54,50,
    35,92,48,49,78,214,26,164,29,82
  ];
  for(const s of species){
    s.span=adultSpan[s.id];
    const cohorts=['small','medium','large','predators'].filter(k=>maps.some(m=>m[k].includes(s.id)));
    s.cohorts=cohorts;
  }
  function bodySpan(id,kind,variation=.5){
    const s=species[id],n=s.span,v=(variation-.5)*2;
    const juvenile=s.cohorts.indexOf(kind)>=0&&s.cohorts.indexOf(kind)<s.cohorts.length-1;
    const scaled=(age,scatter,lo,hi)=>Math.max(lo,Math.min(hi,n*age*(1+v*scatter)));
    if(kind==='small')return scaled(juvenile?.68:1,.09,23,50);
    if(kind==='medium')return scaled(juvenile?.69:1,.08,44,92);
    if(kind==='large')return scaled(juvenile?.69:1,.07,60,159);
    if(kind==='predator')return scaled(1,.06,158,310);
    if(kind==='hazard')return scaled(1,.14,42,65);
    return scaled(1,.06,32,510);
  }
  // The hero needs a guaranteed growth curve in every sea, even when the
  // selected species normally belongs to a different part of the food web.
  function heroSpan(id,fraction){
    const n=species[id].span;
    const adult=Math.min(232,Math.max(158,176+(.30*(n-92))));
    const start=Math.min(73,Math.max(61,64+.05*(n-92)));
    return start+(adult-start)*Math.pow(Math.max(0,Math.min(1,fraction)),.78);
  }
  // Turn the extra play time into hunting, without changing damage, chase
  // rates, or the number of predators. There is no minimum time to finish.
  const levels=maps.flatMap(m=>m.stages.map((title,n)=>({
    id:m.id*6+n,map:m.id,local:n,title,
    goal:114+n*16+m.id*7,time:225-n*5+m.id*2,
    density:30+n*2,threats:1+Math.floor(n/3),
    subtitle:n===5?'海域终章':n<2?'适应海域':n<4?'成长挑战':'生存进阶'
  })));
  // Keep the first playable stop for each distinct habitat and backdrop.
  // The old port has three looks but the same local species.
  for(const m of maps){
    const seen=new Map();
    for(const l of levels.filter(l=>l.map===m.id)){
      const key=[l.local%m.zones.length,sceneAt.get(l.id)?.file].join('/');
      if(!seen.has(key))seen.set(key,l.local);
      l.stop=seen.get(key);
    }
    m.stops=[...seen.values()];
  }
  const roleNames={bonus:'下落奖励',school:'群游鱼类',reef:'礁区鱼类',hunter:'捕食鱼类',apex:'大型追逐者',neutral:'环境生物',hazard:'接触眩晕',bottom:'近底生物',squid:'敏捷游泳者',deep:'深水猎手'};
  return {species,maps,levels,scenes,roleNames,classicPlayers,forLevel,atZone,bodySpan,heroSpan};
})();
