// The original IDs, habitat pools and collision data stay identical in both languages.
(() => {
  if(!OceanLocale.english)return;
  const {maps,levels,species,roleNames,scenes}=OceanData;
  for(const scene of scenes)scene.name=scene.en;
  const seas=[
    ['Coral Lagoon','Search the coral branches for damselfish as you travel from the Indo-Pacific to the Red Sea and the Caribbean.',
      'Indo-Pacific Reef|Red Sea Reef|Caribbean Wall',
      'First Dive|Coral Gaps|Star Fish|Reef Hunters|Tidal Feast|King of the Reef'],
    ['Kelp Forest','Look for sheephead among the giant kelp of California and leafy seadragons in the seaweed beds of southern Australia.',
      'NE Atlantic Kelp|California Kelp|South Australia',
      'Filtered Light|Swaying Fronds|A Hunter’s Shadow|Golden Ripples|Against the Flow|Forest Crown'],
    ['Mangroves','Mullet and young snappers hide among the roots. Keep an eye on the surface for archerfish.',
      'Indo-Pacific Channel|Caribbean Estuary',
      'Tangled Roots|Rising Tide|Estuary Sprint|Sandbar Ambush|Silver Swirl|Tidal Champion'],
    ['Open Ocean','Follow flyingfish and scad through sunlit waters. Watch for oceanic whitetips patrolling the surface.',
      'Tropical Pacific|North Atlantic Front',
      'Offshore|Chasing Blue|Tuna Storm|Passing Giants|Ocean Frenzy|Lord of the Blue'],
    ['Shipwreck','Look for pineconefish off Japan, or swim among the stone arches and pottery of an old Atlantic port.',
      'Wrecks of Japan|Old Atlantic Port',
      'Silent Deck|Lost City|Cabin Shadows|Sunken Treasure|Wreck Chase|Pottery Cave'],
    ['Polar Seas','Polar cod and capelin gather on the Arctic shelf. At the Antarctic ice edge, watch for krill and silverfish.',
      'Arctic Shelf|Antarctic Ice Edge',
      'Under the Ice|Cold Currents|Blue Crevasse|Orca Trail|Race on Ice|Polar Survival'],
    ['Twilight','As daylight fades, living lights begin to appear. Swim patiently through the narrowing field of view.',
      'N Pacific Slope|N Atlantic Midwater|Indian Ocean Reef',
      'Last Daylight|Marine Snow|Dim Light Hunters|Quiet Migration|Blue Pulse|Twilight Crown'],
    ['Abyssal Vents','Dive from the continental slope to the Mid-Atlantic Ridge. Look for pale shrimp and eelpouts near the vents.',
      'Continental Slope|Mid-Atlantic Vents',
      'Descent|Black Smokers|Vent Fields|Last Light|Silent Frenzy|Ocean Feast']
  ];
  const regions=new Map();
  maps.forEach((m,i)=>{
    const [name,desc,zones,titles]=seas[i];
    m.name=name;m.desc=desc;m.stages=titles.split('|');
    m.zones.forEach((zone,j)=>{
      const region=zones.split('|')[j];regions.set(zone.region,region);zone.region=region;
    });
  });
  for(const l of levels){
    l.title=maps[l.map].stages[l.local];
    l.subtitle=['Getting started','Getting started','Growth challenge','Growth challenge','Survival','Finale'][l.local];
  }
  Object.assign(roleNames,{bonus:'Falling bonus',school:'Schooling fish',reef:'Reef fish',hunter:'Predator',
    apex:'Large predator',neutral:'Harmless wildlife',hazard:'Stuns on contact',bottom:'Bottom dweller',
    squid:'Agile swimmer',deep:'Deep-sea hunter'});
  // Habitat and identification note, indexed by permanent species ID.
  const entries=`Coastal shoals|Slender and silver, with translucent fins and a dark back.
Coastal shoals|Its bright flanks flash in unison as the school turns.
Cold seas|A blue-green back and silver belly form a countershading pattern.
Tropical reefs|Three white bands edged in black cross the bright orange body.
Tropical reefs|Look for a black pattern across the blue flanks and a vivid yellow tail.
Tropical reefs|Tall rounded fins frame a flattened lemon-yellow body.
Tropical reefs|Copper bands and a long narrow snout make this butterflyfish easy to spot.
Tropical reefs|The dark crown on its forehead gives this blue and yellow angelfish its name.
Reefs and wrecks|Fan-shaped fins and long spines stand out against red-brown stripes. Size determines who can eat whom.
Tropical reefs|The sturdy body blends blues and greens with warmer hues. Look for a beak-like mouth.
Rocky reefs and seaweed|Thick lips and mottled scales are common across its many colour variations.
Coastal waters and estuaries|A dark back and distinct dorsal fins rise above the silver flanks.
Temperate surface waters|Wavy dark marks run across a blue-green back above a narrow tail base.
Coastal reefs|Rosy scales and a well-defined dorsal fin outline this snapper.
Coral caves|Brown mottling breaks up the outline of its bulky body and wide mouth.
Reefs and open water|A steep forehead and deeply forked tail frame a powerful swimmer.
Warm offshore waters|A single long dorsal fin follows the blue, green and gold back almost to the tail.
Reefs and open water|A long torpedo-shaped body ends in a jutting lower jaw.
Warm offshore waters|Yellow finlets and curved sickle-shaped fins stand out on this streamlined tuna.
Open ocean|A powerful spindle-shaped body tapers to a crescent tail.
Cold continental shelves|Look for three dorsal fins, speckled skin and a barbel below the chin.
North Atlantic and rivers|Silver adults carry dark spots and a tiny fleshy fin just before the tail.
Coastal seabeds|Both eyes sit on one side of the flattened, camouflaged body.
Reef crevices|This flexible eel slips through narrow gaps without pectoral fins.
Shallow tropical reefs|The distinctive black tip of its dorsal fin is an easy field mark.
Tropical and temperate seas|The head stretches to either side in a broad, scalloped hammer shape.
Coastal and open waters|A grey back contrasts with the white belly of this powerful shark.
Warm seas|Pale lines and spots cover a broad head. This gentle giant is safe to swim beside.
Warm open waters|Wing-like fins carry it past you. Look for the paired lobes on either side of the head.
Warm seas|Long front flippers propel a smooth shell. Observe it safely in the background.
Coastal and open waters|A short beak, curved dorsal fin and horizontal flukes mark this friendly visitor.
Many marine habitats|A tall dorsal fin and white patches behind the eyes identify this formidable pursuer.
Ocean migration routes|Long flippers, knobbly bumps on the head and broad tail flukes give it a distinctive silhouette.
Upper ocean and coastal seas|Four rings show through the gently pulsing transparent bell.
Warm coastal waters|Wide fins run along the mantle. A cluster of arms points forwards.
Deep midwater|The female bears a lure above an enormous mouth on a dark body.
Temperate shelves and seabeds|A round dark spot and long dorsal spines mark the silver flank. Its upturned mouth can extend forwards.
Tropical reefs|Curved blue stripes lead to a blue ring behind the gill cover.
Tropical reefs|This round-headed puffer comes in a yellow form. Near large fish it inflates, repelling other fish until it deflates.
Warm open ocean|The mouth opens at the base of its long bill. The dorsal fin folds back as it swims.
Coasts and estuaries|A bright silver stripe runs along its slender translucent body.
Tropical reefs|A dark mask, white chest and yellow dorsal fin set off the powder-blue flanks.
Red Sea and nearby reefs|The deep purple-blue body contrasts with a bright yellow tail.
Tropical reefs and caves|Dark spots, large eyes and a tiny mouth mark this spiny fish. Watch its spines rise as it inflates.
Tropical reefs|A fine dorsal streamer trails behind the black, white and yellow bands.
Caribbean reef walls|The violet head fades into gold towards the tail. Look for the little black spot on the dorsal fin.
Tropical sand and seagrass|Bony plates form a box with horn-like projections at both ends.
Temperate rock and sand|Two barbels under the chin probe the bottom beneath red-striped flanks.
Temperate shelf floors|Large blue-green fins open like fans. Separate fin rays help it search the seabed.
Seagrass and mangroves|A small fin propels this upright swimmer with a curling tail and tubular snout.
Warm rocky seabeds|Eight arms meet around a central mouth beneath the soft, changing skin.
Temperate coastal seabeds|A rippling skirt of fins surrounds the broad, patterned mantle.
Shallow tropical reefs|A bright mantle lines two heavy fluted valves. In the game the clam stays fixed, offers pearls and snaps up nearby fish after a warning.
Tropical reef flats|Blue arms radiate from a central disc. In the game it falls through every sea. Catch it for 500 points without changing your size.
Temperate and tropical seas|Tall fins flank a round body that ends in a short, broad rudder. It swims past harmlessly.
Temperate and subtropical seas|The upper tail lobe is exceptionally long. The mouth sits below the short snout.
Temperate and tropical ocean|Long pectoral fins extend from a slender body with a deep blue back.
Deep continental slopes|A long flat snout projects above extendable jaws on this pink-grey shark.
Oceanic midwater|A red fin runs along its silvery ribbon of a body, rising into a crest above the head.
Deep tropical reef slopes|Many tentacles reach out of a striped spiral shell. The mouth is at their base.
Deep midwater|An elongated fin ray rises above the head. Look for large fangs and rows of light organs.
Warm deep seas|Females have a glowing chin barbel and long teeth on a slender black body.
Deep midwater|Lights along the belly help the silvery hatchet-shaped body blend into the glow above.
Oceanic midwater|Neat rows of light organs mark this small silver-grey fish.
Deep ocean|A heavy head and exceptionally long teeth dominate this small dark fish.
Deep midwater and below|A pouch-like mouth leads into a thin black body and a whip-like tail.
North Pacific midwater|Look inside the transparent shield for green tubular eyes. The little dots at the front sit below them.
Low-oxygen deep water|Webbing joins its reddish arms. It feeds on drifting debris such as marine snow and is harmless here.
Deep ocean|Eight arms and two much longer tentacles surround a hidden beak below enormous eyes.
Deep continental slopes|Many pairs of walking legs carry a segmented shell with compound eyes across the bottom.
Deep seabed and vent fields|Slender claws extend from a pale shell above a folded abdomen.
Soft abyssal sediments|This harmless, translucent pink sea cucumber walks on tube feet.
Tropical reefs|Adults wear a dark mask and striking bands of yellow and blue.
Shallow reefs and sandy lagoons|Fine blue lines run from snout to eye across a pattern of dark slanting bars.
Tropical reef floors|Broad pectoral fins support a tiny body patterned in turquoise and orange.
Reef slopes and lagoons|Look for a pronounced forehead hump, fleshy lips and blue-green scales on adults.
Tropical reefs|Dark and light stripes run along the body. Black spots dot its yellow fins.
Rocky caves and reef slopes|Dark edges on yellow scales resemble a pine cone. Light organs lie along the lower jaw.
Southern Australian seaweed beds|Leaf-like appendages provide camouflage while a narrow snout sucks in tiny shrimp.
Cold North Atlantic rock|Strong teeth and a massive head help this striped fish tackle hard-shelled prey.
Deep reefs and caves|Fleshy paired fins and a three-lobed tail mark this harmless visitor.
Cool sand and mud flats|Orange-red spots scatter across the brown upper side of this bottom-hugging flatfish.
NE Atlantic rocky seabeds|Two large claws and long antennae lead a dark blue-brown shell. Its mouth is behind the claws.
Tropical reef burrows|Protruding compound eyes and paired striking limbs stand out on the bright green-blue shell.
Warm offshore waters|A tall sail rises above the back. The mouth opens at the base of its thin bill.
Warm open ocean and deep water|The upper jaw extends into a flat sword in front of a powerful body and tall dorsal fin.
NE Pacific shallows|Look for dark saddles and spots along grey flanks. The mouth is under the snout.
Arctic and North Atlantic depths|Broad fins guide the slow movements of this blunt-snouted grey-brown shark.
Cold Southern Ocean shelf|A broad mouth and large head lead a bulky, mottled grey-brown body.
Upper Southern Ocean|Pink translucent shells and long antennae identify this tiny polar prey.
Open ocean midwater|A sail-like fin and long teeth distinguish this slender twilight swimmer.
NE Pacific shelf and slope|A pale spotted pattern, large eyes and a threadlike tail mark this silvery brown fish.
Deep ocean|Females carry a lure above a forward-opening mouth on a rounded, bumpy body.
Deep water near the seabed|Ear-like fins flank its head above webbed arms. Swim close for a safe look.
Shelf and slope off Japan|Very long orange and white legs carry a small round shell across the seafloor.
Deep open ocean|The belly can stretch to hold prey swallowed through wide jaws.
Shallow Indo-Pacific reefs|Schools feed over branching coral. A turn of the flank reveals a pale turquoise flash.
Western Pacific coral reefs|A yellow tail stands out as the cobalt-blue fish shelters among coral branches.
Tropical Atlantic reefs|Five dark bars cross silvery sides beneath a yellow-tinged back.
Western Atlantic reefs and wrecks|Thin white stripes cross red scales. Large eyes help it navigate dim caves.
Pacific coastal surface waters|Small round spots dot silver sides as schools pass the edges of kelp forests.
West coast of North America|A dark spot marks the tail base. This slender fish sometimes cleans parasites from larger fish.
California and Baja California reefs|Mottled light and dark patches blend in with the drifting shadows of kelp.
NE Pacific kelp and reefs|Adult males have dark ends, a red middle and a white chin. Strong teeth crush sea urchins.
Coastal flats and estuaries|A flat crown and fine stripes identify this schooling visitor where fresh and salt water mix.
Indo-West Pacific mangroves|The tall flattened body resembles a silver leaf. Young fish thread their way between roots.
Indo-West Pacific estuaries|The upward tilt of the mouth helps this fish aim at insects from just below the surface.
Indo-West Pacific estuaries and reefs|Young fish hide among mangrove roots and fallen branches before moving out to reefs.
Arctic ice and shelves|Fine brown spots cover its back. Young fish find shelter and food beneath floating ice.
Antarctic shelf|Schools of these small silver fish feed many other animals in Antarctic waters.
Cold North Atlantic and North Pacific|An olive-green sheen colours the backs of these fish in their enormous northern schools.
Island shelves of the Southern Ocean|A pale body, wide pectoral fins and a flat snout are easy to spot. Its blood lacks haemoglobin.
Warm ocean surface waters|Long pectoral fins spread like wings when this fish glides above the surface.
Warm offshore and island waters|A streamlined silver-blue body and deeply forked tail suit fast swimming in schools.
Tropical and subtropical ocean|Look for dark bars on the flanks of this frequent companion of sharks and drifting objects.
Upper waters of warm oceans|The broad rounded pectoral fins and first dorsal fin have white tips. The jaws open beneath the snout.
Warm oceanic midwater|A row of light organs lines the belly of this thin, hatchet-shaped fish.
Deep slopes and abyssal plains|A bulky head tapers into a long thin tail. Search just above the seabed.
Mid-Atlantic Ridge vents|Pale shrimp crowd the rocks at vent openings. Microbes inside their gill chambers help nourish them.
Near Mid-Atlantic Ridge vents|The long, flexible body tapers towards the tail as it swims over the vent floor.`.split('\n');
  if(entries.length!==species.length)throw Error('Missing English field guide entries');
  for(const s of species){
    s.zh=s.name;s.name=s.en;
    [s.habitat,s.note]=entries[s.id].split('|');
    s.regions=s.regions.map(region=>regions.get(region));
  }
})();

