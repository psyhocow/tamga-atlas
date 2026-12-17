// The first six sites are visible at the regional scale. All coordinates locate
// landscapes, not individual panels. Supplementary sites appear as space allows.
const survey = 'https://isc-car.org/wp-content/uploads/2023/10/rock-art-in-central-asia-2011a.pdf#page=';
const tentative = 'https://whc.unesco.org/en/tentativelists/';
const sources = {
  tan: ['UNESCO World Heritage Centre. Tanbaly, inscribed in 2004.', 'https://whc.unesco.org/en/list/1145/', 'The official record gives the date range, archaeological setting and approximate total.'],
  kaz: ['A. E. Rogozhinskiy. “Rock Art Sites in Kazakhstan.” ICOMOS, 2011, pp. 13–15.',survey+'15','The site catalogue distinguishes several carving phases. Its reading of the figures as deities is an interpretation.'],
  history: ['Qazaqstan Tarihy. “Древнее искусство на скалах Казахстана.”', 'https://e-history.kz/ru/historical-education/show/12876','This public history article describes the museum and early research. The chronology here follows the specialist survey.'],
  kg: ['Kyrgyz National Commission for UNESCO. Saimaly-Tash Petroglyphs, 2001.',tentative+'1512/','The national inventory counts engraved stones. Its early dating is an estimate.'],
  count: ['Murujuga Cultural Landscape. World Heritage nomination, comparative analysis, p. 177.', 'https://whc.unesco.org/document/206065#page=177','This comparison gives an estimate of 90,000 engravings across roughly 10,000 stones. It is a secondary estimate.'],
  rock: ['D. M. Freire-Lista et al. “Saimaluu-Tash I Rock Art.” Heritage 9(6), 241, 2026.', 'https://doi.org/10.3390/heritage9060241','Laboratory measurements and a study of twelve blocks explain the contrast between grooves and weathered surfaces. The sample covers one part of the site.'],
  uz: ['M. Khujanazarov. “Rock Art Sites in Uzbekistan.” ICOMOS, 2011, pp. 102–105.',survey+'104','The survey compares overlapping engravings, surface colour and dated objects. The oldest dates remain disputed.'],
  uzlist: ['Uzbekistan. Sarmishsay petroglyphs, 2024.',tentative+'6784/','The national submission describes the changes in animals and hunting scenes.'],
  tj: ['B. S. Bobomulloev. “Rock Art in Tajikistan.” ICOMOS, 2011, pp. 77–79.',survey+'79','The catalogue separates the 1972 field count from a higher estimate for the whole area.'],
  tjlist: ['Tajikistan. Petroglyphs of Langar and four other Pamir sites, 2026.',tentative+'7032/','This submission identifies the location. Its wider description covers five places.'],
  tm: ['E. Muradova. “Rock Art Sites in Turkmenistan.” ICOMOS, 2011, pp. 93–94.',survey+'95','This field synthesis describes the marks and the finds used to estimate their age.'],
  loc: ['Silk Road Adventures. “Cave drawing of Butentau.”','https://silkadv.com/en/content/save-drawing-butentau','This travel gazetteer supplies an approximate position for the tract. The historical evidence comes from Muradova.'],
  ter: ['Abai Institute. “Terekti Aulie.” Sacred Kazakhstan.','https://oq.gov.kz/en/abai/terekti-aulie','The public heritage inventory describes four groups of images and summarises the excavations. Its counts are approximate.'],
  bai: ['Archaeology.kz. “Baikonyr, the petroglyphs.”','https://archaeology.kz/en/heritages/111-baiqonyr-petroglifteri','The archaeological inventory distinguishes four clusters and records engravings that overlap.'],
  zhe: ['Kazakhstan. Petroglyphs of Zhetysu.',tentative+'6911/','The national submission compares the three mountain sites. Its dates refer to groups of carvings.'],
  kar: ['Kazakhstan. Petroglyphs of the Karatau Range.',tentative+'6912/','The national submission gives approximate totals for each valley. Some themes apply to the wider mountain range.']
};
const sites = [
  {
    id:'tamgaly', name:'Tamgaly', country:'Kazakhstan', region:'Chu-Ili Mountains · Almaty Region',
    x:75.535, y:43.8033, icon:'sun', 
    facts:[
      'People carved about 5,000 images in this gorge, also known as Tanbaly. The earliest date to the second half of the second millennium BCE.',
      'Bronze Age artists carved sun-headed figures, hunters, chariots and wild animals. Early Iron Age carvings make up the largest group.',
      'On one panel, figures with rays around their heads stand above a row of dancers.'
    ],
    reading:'The arrangement suggests a ritual. Some archaeologists identify the radiant figures as deities. No surviving caption tells us what the dancers believed.',
    relevance:'Tamgaly joined the World Heritage List in 2004. Protecting the nearby graves and settlements helps researchers connect the carvings with the people who lived here.',
    refs:['tan','kaz','history']
  },
  {
    id:'saimaluu-tash', name:'Saimaluu-Tash', country:'Kyrgyzstan', region:'Fergana Range · Jalal-Abad Region',
    x:73.8144,y:41.1783,icon:'cart',
    facts:[
      'High in a glacial valley, people engraved roughly 90,000 images on about 10,000 stones. A single stone can carry many figures.',
      'Researchers date some of the earliest images to the third or early second millennium BCE.',
      'Scenes of hunting, herding and animals pulling a plough survive on darkened sandstone.'
    ],
    reading:'A 2026 study of twelve blocks found lighter rock beneath the weathered surface. Cutting through that surface made the images stand out. As the surface darkens again, details become harder to see.',
    relevance:'Both Saimaluu-Tash and Tamgaly have been interpreted as sacred places. Comparing their rock surfaces also gives conservators in Kazakhstan a practical way to study fading.',
    refs:['kg','count','rock']
  },
  {
    id:'sarmishsay',name:'Sarmishsay',country:'Uzbekistan',region:'Nuratau Mountains · Navoi Region',
    x:65.59,y:40.30,icon:'bull',
    facts:[
      'Artists carved both sides of a narrow canyon. Researchers recorded more than 4,000 images in the main groups alone.',
      'Early panels show aurochs, the wild ancestors of domestic cattle. Some show people hunting them.',
      'Horse riders and hunting scenes become prominent in the Early Iron Age.'
    ],
    reading:'Where a rider cuts across an older animal, the order of the grooves can tell us which came first. It rarely gives a calendar date. A change in subject may reflect a change in what artists valued.',
    relevance:'At Tamgaly, later artists also recut older figures. Archaeologists in Kazakhstan can compare these layers to see how communities reused the same places over centuries.',
    refs:['uz','uzlist']
  },
  {
    id:'langar',name:'Langar',country:'Tajikistan',region:'Pamir Mountains · Wakhan Valley',
    x:72.67027,y:37.06514,icon:'goat',
    facts:[
      'A 1972 expedition recorded 5,883 images, or about 6,000. The researchers thought many more remained outside their count.',
      'The carvings lie on granite slopes roughly 2,700 to 3,500 metres above sea level.',
      'Researchers counted 3,511 mountain goats. Some appear in herds alongside hunters.'
    ],
    reading:'The repeated hunting scenes show how much attention people gave to ibex. Counting these images cannot tell us how often people hunted or how much meat they ate.',
    relevance:'Horses dominate at Terekty Aulie in Kazakhstan. Comparing those images with Langar’s goats raises a question for both sites. Which animals mattered enough to carve, and why?',
    refs:['tj','tjlist']
  },
  {
    id:'kyrk-deshik',name:'Kyrk-Deshik',country:'Turkmenistan',region:'Butentau upland · Northern Turkmenistan',
    x:58.0286,y:42.0686,icon:'sign',
    facts:[
      'At the edge of the Ustyurt Plateau, artists cut lines into limestone cave walls, cliffs and loose rocks.',
      'Geometric designs appear alongside human figures and wild animals.',
      'Finds in the caves include pottery from the 12th and 13th centuries and manuscripts from the 15th century.'
    ],
    reading:'The finds date visits to the caves. An engraving on a wall could be older than pottery left on the floor, so the two dates need to be considered separately.',
    relevance:'The Ustyurt Plateau extends into Kazakhstan. Comparing evidence across today’s border helps students follow a landscape that people used long before the modern states existed.',
    refs:['tm','loc']
  },
  {
    id:'terekty-aulie',name:'Terekty Aulie',country:'Kazakhstan',region:'Ulytau Region · Central Kazakhstan',
    x:68.62,y:48.2111,icon:'horse',
    facts:[
      'About 300 images survive on 27 granite surfaces across the hilltops.',
      'Horses appear most often. Artists also carved camels, deer, birds and goats.',
      'Excavations nearby uncovered Bronze Age burials and monuments from the early Islamic period.'
    ],
    reading:'Some panels contain only circles and lines. Archaeologists can describe their shapes, but their meaning remains open. Even the many horse images may have served several purposes.',
    relevance:'The Ulytau museum-reserve protects the ridges and burial sites together. Visitors can compare the horses here with the sun-headed figures of Tamgaly.',
    refs:['ter']
  },
  {
    id:'baikonyr',name:'Baikonyr',country:'Kazakhstan',region:'Baikonyr River · Ulytau Region',
    x:66.013,y:47.816,icon:'horse',detail:true,
    facts:['Rock carvings extend along both banks of the river for about 25 kilometres.','Horses and camels are frequent. One panel shows predators attacking a bull.','Several artists cut new figures across earlier ones.'],
    reading:'Overlapping lines reveal a sequence. Differences in style also help distinguish Bronze Age work from the art of early nomads.',
    relevance:'Documenting the overlaps preserves a record of how successive generations in central Kazakhstan reused the same rock faces.',
    refs:['bai']
  },
  {
    id:'kulzhabasy',name:'Kulzhabasy',country:'Kazakhstan',region:'Chu-Ili Mountains · Zhambyl Region',
    x:75.25,y:43.2833,icon:'bull',detail:true,
    facts:['Early Bronze Age artists cut large wild cattle into the rocks.','Later Bronze Age scenes include domestic animals and chariots.','Medieval Turkic inscriptions survive here too.'],
    reading:'Writing and imagery share this landscape. The inscriptions are much later than the earliest animals and cannot be treated as their captions.',
    relevance:'Comparing Kulzhabasy and Tamgaly shows how much two neighbouring valleys can differ in the historical evidence they preserve.',refs:['zhe']
  },
  {
    id:'eshkiolmes',name:'Eshkiolmes',country:'Kazakhstan',region:'Dzungarian Alatau · Jetisu Region',
    x:78.3333,y:44.5833,icon:'cart',detail:true,
    facts:['Over 20 gorges hold roughly 10,000 carvings.','Images span the Late Bronze Age to the 20th century.','Horses, chariots and radiant human figures appear in the galleries.'],
    reading:'Sun-headed figures also appear at Tamgaly. Similar outlines give researchers a reason to compare sites, while their local meanings may differ.',
    relevance:'The many gorges show why Kazakhstan’s heritage inventories need to record the location of each panel along with the images on it.',refs:['zhe']
  },
  {
    id:'bayan-zhurek',name:'Bayan-Zhurek',country:'Kazakhstan',region:'Ili basin · Jetisu Region',
    x:79.2667,y:44.9,icon:'horse',detail:true,
    facts:['Groups of engravings overlook the Ili basin.','Researchers assign many images to the Late Bronze and Early Iron Ages.','Artists carved horses, solar symbols and other animals in considerable detail.'],
    reading:'Researchers interpret some scenes as horse sacrifice. The arrangement of figures matters as much as the presence of a horse.',
    relevance:'Here and at Terekty Aulie, students in Kazakhstan can compare how a familiar animal takes on different roles in rock art.',refs:['zhe']
  },
  {
    id:'arpaozen',name:'Arpaozen',country:'Kazakhstan',region:'Karatau Range · Turkestan Region',
    x:68.2167,y:43.65,icon:'cart',detail:true,
    facts:['Over 30 groups of petroglyphs contain roughly 5,000 carvings.','Archaeologists have recorded 20 ancient settlements nearby.','More than 80 burial grounds form part of the same landscape.'],
    reading:'The Karatau galleries include wheeled vehicles. Comparing them with other finds helps historians study how people and goods moved through the mountains.',
    relevance:'The valley connects the Syr Darya basin with the steppe. Protecting the settlements alongside the galleries helps preserve evidence of that connection.',refs:['kar']
  },
  {
    id:'sauyskandyk',name:'Sauyskandyk',country:'Kazakhstan',region:'Karatau Range · Southern Kazakhstan',
    x:67.6667,y:43.8,icon:'sign',detail:true,
    facts:['More than 3,000 carvings line the Bala Sauyskandyk stream.','Burial mounds stand near the rock art.','Researchers have also identified structures used for rituals.'],
    reading:'The nearby structures suggest that some people visited for ceremonies. The reason for making each individual image remains uncertain.',
    relevance:'Comparing the stream with nearby Arpaozen helps researchers in southern Kazakhstan study how communities used watercourses and mountain valleys.',refs:['kar']
  }
];

// Local gallery metadata also works when the atlas opens directly from disk.
const galleries = {
  "tamgaly": [
    {
      "src": "assets/photos/tanbaly-human-figures.webp",
      "caption": "Human figures at Tamgaly",
      "author": "Tokatosha",
      "source": "https://commons.wikimedia.org/wiki/File:Tamgaly_Petroglyphs_Human_Figures_Kazakhstan.jpg",
      "license": "CC BY-SA 4.0",
      "terms": "https://creativecommons.org/licenses/by-sa/4.0"
    },
    {
      "src": "assets/photos/tanbaly-sun-figure.webp",
      "caption": "A sun-headed figure with a ring of rays",
      "author": "Tokatosha",
      "source": "https://commons.wikimedia.org/wiki/File:Sun_God_at_Tamgaly_Petroglyphs.jpg",
      "license": "CC BY-SA 4.0",
      "terms": "https://creativecommons.org/licenses/by-sa/4.0"
    },
    {
      "src": "assets/photos/tanbaly-main.webp",
      "caption": "A wide view of the main rock-art panel",
      "author": "Stomac",
      "source": "https://commons.wikimedia.org/wiki/File:Tamgaly_main_petroglyph.jpg",
      "license": "CC BY-SA 3.0",
      "terms": "https://creativecommons.org/licenses/by-sa/3.0"
    },
    {
      "src": "assets/photos/tamgaly-dancers.webp",
      "caption": "A row of human figures with outstretched arms",
      "author": "Tokatosha",
      "source": "https://commons.wikimedia.org/wiki/File:Tamgaly_Petroglyphs_Dancing_People.jpg",
      "license": "CC BY-SA 4.0",
      "terms": "https://creativecommons.org/licenses/by-sa/4.0"
    },
    {
      "src": "assets/photos/tamgaly-hunt.webp",
      "caption": "Hunting scene with overlapping animal figures",
      "author": "Ken and Nyetta",
      "source": "https://commons.wikimedia.org/wiki/File:Complex_hunting_scene_in_a_bronze_age_petroglyph_at_Tamgaly%2C_Kazakhstan.jpg",
      "license": "CC BY 2.0",
      "terms": "https://creativecommons.org/licenses/by/2.0"
    },
    {
      "src": "assets/photos/tamgaly-gorge.webp",
      "caption": "The ravine where the carvings are found",
      "author": "Kiwiodysee",
      "source": "https://commons.wikimedia.org/wiki/File:Tamgaly_Ravine_Panorama.JPG",
      "license": "CC BY-SA 3.0",
      "terms": "https://creativecommons.org/licenses/by-sa/3.0"
    }
  ],
  "terekty-aulie": [
    {
      "src": "assets/photos/terekty-aulie-licensed.webp",
      "caption": "Terekty Aulie rock art, Kazakhstan",
      "author": "Yakov Fedorov",
      "source": "https://commons.wikimedia.org/wiki/File:Terekti-Aulie_1.jpg",
      "license": "CC BY-SA 4.0",
      "terms": "https://creativecommons.org/licenses/by-sa/4.0"
    },
    {
      "src": "assets/photos/terekty-aulie-detail.webp",
      "caption": "A closer look at the weathered lines on the granite",
      "author": "Yakov Fedorov",
      "source": "https://commons.wikimedia.org/wiki/File:Terekti-Aulie_2.jpg",
      "license": "CC BY-SA 4.0",
      "terms": "https://creativecommons.org/licenses/by-sa/4.0"
    }
  ],
  "arpaozen": [
    {
      "src": "assets/photos/arpaozen-licensed.webp",
      "caption": "Arpaozen petroglyphs, Kazakhstan",
      "author": "Coopypasted",
      "source": "https://commons.wikimedia.org/wiki/File:%D0%9F%D0%B5%D1%82%D1%80%D0%BE%D0%B3%D0%BB%D0%B8%D1%84%D1%8B_%D0%90%D1%80%D0%BF%D0%B0%D0%BE%D0%B7%D0%B5%D0%BD_%D0%BA%D1%80%D1%83%D0%BF%D0%BD%D0%BE.jpg",
      "license": "CC BY-SA 4.0",
      "terms": "https://creativecommons.org/licenses/by-sa/4.0"
    },
    {
      "src": "assets/photos/arpaozen-landscape.webp",
      "caption": "An engraved rock overlooking the Kelinshektau mountains",
      "author": "Coopypasted",
      "source": "https://commons.wikimedia.org/wiki/File:%D0%9F%D0%B5%D1%82%D1%80%D0%BE%D0%B3%D0%BB%D0%B8%D1%84%D1%8B_%D0%90%D1%80%D0%BF%D0%B0%D0%BE%D0%B7%D0%B5%D0%BD_%D0%B2_%D0%BB%D0%B0%D0%BD%D0%B4%D1%88%D0%B0%D1%84%D1%82%D0%B5.jpg",
      "license": "CC BY-SA 4.0",
      "terms": "https://creativecommons.org/licenses/by-sa/4.0"
    }
  ],
  "sauyskandyk": [
    {
      "src": "assets/photos/sauyskandyk-licensed.webp",
      "caption": "Sauyskandyk petroglyphs, Kazakhstan",
      "author": "Coopypasted",
      "source": "https://commons.wikimedia.org/wiki/File:%D0%9F%D0%B5%D1%82%D1%80%D0%BE%D0%B3%D0%BB%D0%B8%D1%84%D1%8B_%D0%A1%D0%B0%D1%83%D1%8B%D1%81%D0%BA%D0%B0%D0%BD%D0%B4%D1%8B%D0%BA.jpg",
      "license": "CC BY-SA 4.0",
      "terms": "https://creativecommons.org/licenses/by-sa/4.0"
    },
    {
      "src": "assets/photos/sauyskandyk-outcrop.webp",
      "caption": "Animal figures on a rocky outcrop at Sauyskandyk",
      "author": "Sergey Kurochkin and Alexander Petrov",
      "source": "https://silkadv.com/sites/default/files/Kazahstan/Pamyatniki/Yzhnui_Kazahstan/Kyzylordinskay_oblast/Sauskandyk_petr/0_5_DSC_1497-min.JPG",
      "license": "Source attribution required",
      "terms": "https://silkadv.com/en/content/sauiskandyk-petroglyphs",
      "publisher": "Silk Road Adventures"
    },
    {
      "src": "assets/photos/sauyskandyk-slab.webp",
      "caption": "Carvings across a broad slab at Sauyskandyk",
      "author": "Sergey Kurochkin and Alexander Petrov",
      "source": "https://silkadv.com/sites/default/files/Kazahstan/Pamyatniki/Yzhnui_Kazahstan/Kyzylordinskay_oblast/Sauskandyk_petr/0_2_DSC_1445-min.JPG",
      "license": "Source attribution required",
      "terms": "https://silkadv.com/en/content/sauiskandyk-petroglyphs",
      "publisher": "Silk Road Adventures"
    }
  ],
  "saimaluu-tash": [
    {
      "src": "assets/photos/saimaluu-tash-horns.webp",
      "caption": "Curved horns and angular bodies on dark stone",
      "author": "Lymantria",
      "source": "https://commons.wikimedia.org/wiki/File:Saimaluu-Tash_petroglyph_11.jpg",
      "license": "CC BY-SA 4.0",
      "terms": "https://creativecommons.org/licenses/by-sa/4.0"
    },
    {
      "src": "assets/photos/saimaluu-tash-herd.webp",
      "caption": "A group of horned animals on a single stone",
      "author": "Lymantria",
      "source": "https://commons.wikimedia.org/wiki/File:Saimaluu-Tash_petroglyph_04.jpg",
      "license": "CC BY-SA 4.0",
      "terms": "https://creativecommons.org/licenses/by-sa/4.0"
    },
    {
      "src": "assets/photos/saimaluu-tash-figures.webp",
      "caption": "Figures and curved lines across a flat slab",
      "author": "Lymantria",
      "source": "https://commons.wikimedia.org/wiki/File:Saimaluu-Tash_petroglyph_07.jpg",
      "license": "CC BY-SA 4.0",
      "terms": "https://creativecommons.org/licenses/by-sa/4.0"
    },
    {
      "src": "assets/photos/saimaluu-tash-outlines.webp",
      "caption": "Animal outlines on a fractured rock",
      "author": "Lymantria",
      "source": "https://commons.wikimedia.org/wiki/File:Saimaluu-Tash_petroglyph_14.jpg",
      "license": "CC BY-SA 4.0",
      "terms": "https://creativecommons.org/licenses/by-sa/4.0"
    }
  ],
  "sarmishsay": [
    {
      "src": "assets/photos/sarmishsay-panel.webp",
      "caption": "Engravings on a dark boulder in the gorge",
      "author": "Relisa Granovskaya",
      "source": "https://commons.wikimedia.org/wiki/File:2023.03.20_Sarmishsay_003.jpg",
      "license": "CC BY-SA 4.0",
      "terms": "https://creativecommons.org/licenses/by-sa/4.0"
    },
    {
      "src": "assets/photos/sarmishsay-cattle.webp",
      "caption": "Cattle carved on a vertical rock face",
      "author": "Carpodacus",
      "source": "https://commons.wikimedia.org/wiki/File:Oxes_in_Sarmysh.jpg",
      "license": "CC BY-SA 4.0",
      "terms": "https://creativecommons.org/licenses/by-sa/4.0"
    },
    {
      "src": "assets/photos/sarmishsay-horns.webp",
      "caption": "An animal with large curling horns",
      "author": "Stephanieadams99",
      "source": "https://commons.wikimedia.org/wiki/File:Petroglyph_of_an_animal.jpg",
      "license": "CC BY-SA 4.0",
      "terms": "https://creativecommons.org/licenses/by-sa/4.0"
    },
    {
      "src": "assets/photos/sarmishsay-cliff.webp",
      "caption": "Carved figures high on the cliff face",
      "author": "Relisa Granovskaya",
      "source": "https://commons.wikimedia.org/wiki/File:2023.03.20_Sarmishsay_013.jpg",
      "license": "CC BY-SA 4.0",
      "terms": "https://creativecommons.org/licenses/by-sa/4.0"
    }
  ],
  "baikonyr": [
    {
      "src": "assets/photos/baikonyr-animals.webp",
      "caption": "Dark animal silhouettes on pale rock at Baikonyr",
      "author": "Alexander Petrov",
      "source": "https://silkadv.com/sites/default/files/Kazahstan/Pamyatniki/Ulytauskay_obl/Baikonyr_petrogl/0_3_lawe_min.jpg",
      "license": "Source attribution required",
      "terms": "https://silkadv.com/en/content/rock-paintings-baikonyr",
      "publisher": "Silk Road Adventures"
    },
    {
      "src": "assets/photos/baikonyr-slabs.webp",
      "caption": "Animal figures on the fractured slabs at Baikonyr",
      "author": "Alexander Petrov",
      "source": "https://silkadv.com/sites/default/files/Kazahstan/Pamyatniki/Ulytauskay_obl/Baikonyr_petrogl/0_4_5543_min.jpg",
      "license": "Source attribution required",
      "terms": "https://silkadv.com/en/content/rock-paintings-baikonyr",
      "publisher": "Silk Road Adventures"
    }
  ],
  "bayan-zhurek": [
    {
      "src": "assets/photos/bayan-zhurek-rider.webp",
      "caption": "Horse and rider at Bayan-Zhurek",
      "author": "Alexander Petrov",
      "source": "https://silkadv.com/sites/default/files/Kazahstan/Pamyatniki/Yzhnui_Kazahstan/Almatinskoi_oblasti_pamytniki/Naskalnye_risunki_Almatinskoi_oblasti/Bayn_Zhurek_risunki/0_6_Votvo-min.JPG",
      "license": "Source attribution required",
      "terms": "https://silkadv.com/en/content/petroglyphs-bayan-zhurek",
      "publisher": "Silk Road Adventures"
    },
    {
      "src": "assets/photos/bayan-zhurek-wheels.webp",
      "caption": "A wheeled vehicle carved into dark stone",
      "author": "Alexander Petrov",
      "source": "https://silkadv.com/sites/default/files/Kazahstan/Pamyatniki/Yzhnui_Kazahstan/Almatinskoi_oblasti_pamytniki/Naskalnye_risunki_Almatinskoi_oblasti/Bayn_Zhurek_risunki/0_3_Karet-min.JPG",
      "license": "Source attribution required",
      "terms": "https://silkadv.com/en/content/petroglyphs-bayan-zhurek",
      "publisher": "Silk Road Adventures"
    },
    {
      "src": "assets/photos/bayan-zhurek-spear.webp",
      "caption": "A mounted figure carrying a spear",
      "author": "Alexander Petrov",
      "source": "https://silkadv.com/sites/default/files/Kazahstan/Pamyatniki/Yzhnui_Kazahstan/Almatinskoi_oblasti_pamytniki/Naskalnye_risunki_Almatinskoi_oblasti/Bayn_Zhurek_risunki/0_9_Zadavitkchert-min.JPG",
      "license": "Source attribution required",
      "terms": "https://silkadv.com/en/content/petroglyphs-bayan-zhurek",
      "publisher": "Silk Road Adventures"
    }
  ],
  "eshkiolmes": [
    {
      "src": "assets/photos/eshkiolmes-deer.webp",
      "caption": "A deer with branching antlers at Eshkiolmes",
      "author": "Alexander Petrov",
      "source": "https://silkadv.com/sites/default/files/Kazahstan/Pamyatniki/Yzhnui_Kazahstan/Almatinskoi_oblasti_pamytniki/Naskalnye_risunki_Almatinskoi_oblasti/Eshkiolmes_Petroglify/0_4_Olesjar-min.JPG",
      "license": "Source attribution required",
      "terms": "https://silkadv.com/en/content/petroglyps-eshkiolmes-0",
      "publisher": "Silk Road Adventures"
    },
    {
      "src": "assets/photos/eshkiolmes-chariot.webp",
      "caption": "A chariot with two wheels at Eshkiolmes",
      "author": "Alexander Petrov",
      "source": "https://silkadv.com/sites/default/files/Kazahstan/Pamyatniki/Yzhnui_Kazahstan/Almatinskoi_oblasti_pamytniki/Naskalnye_risunki_Almatinskoi_oblasti/Eshkiolmes_Petroglify/0_12_Kolesnis-min.JPG",
      "license": "Source attribution required",
      "terms": "https://silkadv.com/en/content/petroglyps-eshkiolmes-0",
      "publisher": "Silk Road Adventures"
    },
    {
      "src": "assets/photos/eshkiolmes-rider.webp",
      "caption": "A rider on horseback above a crack in the rock",
      "author": "Alexander Petrov",
      "source": "https://silkadv.com/sites/default/files/Kazahstan/Pamyatniki/Yzhnui_Kazahstan/Almatinskoi_oblasti_pamytniki/Naskalnye_risunki_Almatinskoi_oblasti/Eshkiolmes_Petroglify/0_7_Na_Loshadi_o-min.JPG",
      "license": "Source attribution required",
      "terms": "https://silkadv.com/en/content/petroglyps-eshkiolmes-0",
      "publisher": "Silk Road Adventures"
    }
  ],
  "kulzhabasy": [
    {
      "src": "assets/photos/kulzhabasy-animals.webp",
      "caption": "Animal carvings along a sloping slab at Kulzhabasy",
      "author": "Alexander Petrov",
      "source": "https://silkadv.com/sites/default/files/Kazahstan/Pamyatniki/Yzhnui_Kazahstan/Zhambylskay_oblast/Naskalnye_risunki-Zhambylskoi_oblasti/Kulzhabasy_Nask_ris/0_6_Ak-Kainar_285-min.JPG",
      "license": "Source attribution required",
      "terms": "https://silkadv.com/en/content/kulzhabasy-petroglyphs",
      "publisher": "Silk Road Adventures"
    },
    {
      "src": "assets/photos/kulzhabasy-panel.webp",
      "caption": "A group of animals on a dark rock face",
      "author": "Alexander Petrov",
      "source": "https://silkadv.com/sites/default/files/Kazahstan/Pamyatniki/Yzhnui_Kazahstan/Zhambylskay_oblast/Naskalnye_risunki-Zhambylskoi_oblasti/Kulzhabasy_Nask_ris/0_4_Ak_Kainar_274-min.JPG",
      "license": "Source attribution required",
      "terms": "https://silkadv.com/en/content/kulzhabasy-petroglyphs",
      "publisher": "Silk Road Adventures"
    }
  ],
  "kyrk-deshik": [
    {
      "src": "assets/photos/kyrk-deshik-circles.webp",
      "caption": "Horned animals and circles on the Butentau upland",
      "author": "Alexander Petrov",
      "source": "https://silkadv.com/sites/default/files/2_0830_min_0.jpg",
      "license": "Source attribution required",
      "terms": "https://silkadv.com/en/content/save-drawing-butentau",
      "publisher": "Silk Road Adventures"
    },
    {
      "src": "assets/photos/kyrk-deshik-outline.webp",
      "caption": "An animal outline on pale stone at Butentau",
      "author": "Alexander Petrov",
      "source": "https://silkadv.com/sites/default/files/1_22866_min_0.jpg",
      "license": "Source attribution required",
      "terms": "https://silkadv.com/en/content/save-drawing-butentau",
      "publisher": "Silk Road Adventures"
    }
  ],
  "langar": [
    {
      "src": "assets/photos/langar-horns.webp",
      "caption": "Horned animals on a narrow strip of rock at Langar",
      "author": "Surat Toymasov",
      "source": "https://silkadv.com/sites/default/files/1_0_3_1_6443483_3_-_kopiya-min_2.jpg",
      "license": "Source attribution required",
      "terms": "https://silkadv.com/en/content/petroglify-lyangara",
      "publisher": "Silk Road Adventures"
    },
    {
      "src": "assets/photos/langar-detail.webp",
      "caption": "Detail of an engraved rock surface at Langar",
      "author": "Pamir collection",
      "source": "https://silkadv.com/sites/default/files/4_0303_min_0.jpg",
      "license": "Source attribution required",
      "terms": "https://silkadv.com/en/content/petroglyphs-pamirs-tajikistan",
      "publisher": "Silk Road Adventures"
    }
  ]
};
