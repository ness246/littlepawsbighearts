/* Sitedeki bütün metinler (İngilizce + Türkçe). Metni değiştirmek için yalnızca bu dosyayı düzenleyin. */

window.UI = {
  brand: { en: "Little Paws, Big Hearts", tr: "Küçük Patiler, Kocaman Kalpler" },
  navBook: { en: "Book", tr: "Kitap" },
  navGames: { en: "Games", tr: "Oyunlar" },
  navWords: { en: "Word Box", tr: "Kelime Kutusu" },
  navAdults: { en: "Adult Zone", tr: "Yetişkin Alanı" },
  wordsKicker: { en: "For little learners", tr: "Minik öğrenciler için" },
  adultBannerTitle: { en: "Are you a grown-up?", tr: "Yetişkin misin?" },
  adultBannerText: {
    en: "Practical tips, how to report cruelty, and our campus project are in the Adult Zone.",
    tr: "Pratik öneriler, şiddeti nasıl bildireceğin ve kampüs projemiz Yetişkin Alanı'nda."
  },
  sound: { en: "Sound", tr: "Ses" },
  music: { en: "Music", tr: "Müzik" },
  prev: { en: "Previous page", tr: "Önceki sayfa" },
  next: { en: "Next page", tr: "Sonraki sayfa" },
  tapHint: { en: "Tap the animals!", tr: "Hayvanlara dokun!" },
  // kapaklar
  coverKicker: { en: "A tiny picture book", tr: "Minik bir resimli kitap" },
  coverText: {
    en: "Meet Bonbon, Kiko, Pamuk and Pip, and learn how to be a friend to animals.",
    tr: "Bonbon, Kiko, Pamuk ve Pip'le tanış; hayvanlara nasıl dost olunur, birlikte öğrenelim."
  },
  open: { en: "Open the book", tr: "Kitabı aç" },
  theEnd: { en: "The End", tr: "Son" },
  endText: { en: "Thank you for being a Paw Friend!", tr: "Bir Pati Dostu olduğun için teşekkürler!" },
  readAgain: { en: "Read again", tr: "Yeniden oku" },
  toGames: { en: "Play the games →", tr: "Oyunlara geç →" },
  tipLabel: { en: "Tip:", tr: "İpucu:" },
  promiseDone: { en: "Yay! You're a Paw Friend! 🐾", tr: "Yaşasın! Artık bir Pati Dostusun! 🐾" },
  // oyunlar
  gamesKicker: { en: "Let's play!", tr: "Hadi oynayalım!" },
  gamesTitle: { en: "Paw Friend Games", tr: "Pati Dostu Oyunları" },
  home: { en: "All games", tr: "Tüm oyunlar" },
  again: { en: "Play again", tr: "Tekrar oyna" },
  nextBtn: { en: "Next", tr: "Sıradaki" },
  wordsTitle: { en: "Word Box", tr: "Kelime Kutusu" },
  wordsLead: { en: "English words from the book.", tr: "Kitaptaki İngilizce kelimeler." },
  credit: {
    en: "A project by Istanbul Aydın University, English Language Teaching Department.",
    tr: "İstanbul Aydın Üniversitesi İngilizce Öğretmenliği Bölümü tarafından hazırlanmıştır."
  }
};

// Karakterler dokunulunca ne der
window.HELLO_LINES = {
  bonbon: { en: ["Woof! I'm Bonbon!", "Soft pats, please!", "I love my family!"], tr: ["Hav hav! Ben Bonbon!", "Beni nazikçe sev!", "Ailemi çok seviyorum!"] },
  kiko: { en: ["Hi! I'm Kiko the fox!", "Shh, I'm a little shy.", "I love the forest!"], tr: ["Merhaba! Ben tilki Kiko!", "Şşş, biraz utangacım.", "Ormanı çok seviyorum!"] },
  pamuk: { en: ["Meow! I'm Pamuk!", "Some water, please?", "Purr... thank you!"], tr: ["Miyav! Ben Pamuk!", "Biraz su alabilir miyim?", "Mırr... teşekkürler!"] },
  pip: { en: ["Tweet tweet! I'm Pip!", "I live on your roof!", "Seeds are yummy!"], tr: ["Cik cik! Ben Pip!", "Senin çatında yaşıyorum!", "Tohumlar çok lezzetli!"] }
};
window.NAMES = { bonbon: "Bonbon", kiko: "Kiko", pamuk: "Pamuk", pip: "Pip" };

// Kitabın çift sayfaları. image: img/<id>-bg.webp ve img/<id>-fg.webp
// fx: sahnedeki ortam animasyonu (book.js içinde tanımlı)
window.PAGES = [
  {
    id: "hello", bg: "#fcc7d1", tint: "#f08ba0", fx: "butterflies",
    kicker: { en: "Say", tr: "Dostlarımıza" },
    word: { en: "HELLO!", tr: "MERHABA!" },
    title: { en: "Meet our friends", tr: "Dostlarımızla tanış" },
    text: {
      en: "This is Bonbon the poodle, Kiko the fox, Pamuk the street cat and little Pip the sparrow. They all want to be your friends!",
      tr: "Bu kaniş Bonbon, bu tilki Kiko, bu sokak kedisi Pamuk, bu da minik serçe Pip. Hepsi seninle arkadaş olmak istiyor!"
    },
    tip: { en: "Tap the animals to say hello!", tr: "Merhaba demek için hayvanlara dokun!" }
  },
  {
    id: "notice", bg: "#fdb450", tint: "#fff1d6", fx: "leaves",
    kicker: { en: "Look around &", tr: "Etrafına bak ve" },
    word: { en: "NOTICE", tr: "FARK ET" },
    title: { en: "Our neighbors", tr: "Komşularımız" },
    text: {
      en: "Pamuk lives on our street, and Pip lives on our roof. Animals are our neighbors too!",
      tr: "Pamuk bizim sokakta, Pip de çatımızda yaşıyor. Hayvanlar da bizim komşumuz!"
    },
    tip: { en: "Say hello when you see them. Who lives on your street?", tr: "Onları görünce selam ver. Senin sokağında kimler yaşıyor?" }
  },
  {
    id: "share", bg: "#fde778", tint: "#f2b52a", fx: "sunny",
    kicker: { en: "Let's", tr: "Hadi" },
    word: { en: "SHARE", tr: "PAYLAŞ" },
    title: { en: "Food and water", tr: "Mama ve su" },
    text: {
      en: "On hot days, Pamuk and Pip get very thirsty. A bowl of fresh water is a big gift!",
      tr: "Sıcak günlerde Pamuk ve Pip çok susar. Bir kap temiz su, kocaman bir hediyedir!"
    },
    tip: { en: "Keep a little bag of food with you when you go out.", tr: "Dışarı çıkarken yanına biraz mama al." }
  },
  {
    id: "warm", bg: "#7485dc", tint: "#e6ebff", fx: "snow",
    kicker: { en: "Keep them", tr: "Onları" },
    word: { en: "WARM", tr: "SICAK TUT" },
    title: { en: "A cozy home", tr: "Sıcacık bir yuva" },
    text: {
      en: "Brrr! Winter is cold. A dry, warm box can be a cozy home for Pamuk.",
      tr: "Brrr! Kış çok soğuk. Kuru ve sıcak bir kutu, Pamuk için sıcacık bir yuva olabilir."
    },
    tip: { en: "Put it somewhere safe from wind and rain.", tr: "Kutuyu rüzgâr ve yağmur almayan bir yere koy." }
  },
  {
    id: "gentle", bg: "#c2f5cb", tint: "#6cc583", fx: "hearts",
    kicker: { en: "Always be", tr: "Her zaman" },
    word: { en: "GENTLE", tr: "NAZİK OL" },
    title: { en: "Soft hands", tr: "Yumuşacık eller" },
    text: {
      en: "Bonbon loves soft pats. No pulling tails or ears, and let sleeping animals sleep.",
      tr: "Bonbon yumuşacık sevilmeyi çok sever. Kuyruk ve kulak çekmek yok! Uyuyan hayvanları da uyandırmayız."
    },
    tip: { en: "Ask the owner first, then let the dog sniff your hand.", tr: "Önce sahibine sor, sonra köpeğin elini koklamasına izin ver." }
  },
  {
    id: "respect", bg: "#0a413a", tint: "#bfe5d8", dark: true, fx: "fireflies",
    kicker: { en: "Please", tr: "Yaban hayvanlarına" },
    word: { en: "RESPECT", tr: "SAYGI DUY" },
    title: { en: "Wild and free", tr: "Özgür ve yabani" },
    text: {
      en: "Kiko is a wild fox, and he is a little shy. We watch him quietly from far away and never chase him.",
      tr: "Kiko yabani bir tilki ve biraz utangaç. Onu uzaktan, sessizce izleriz; asla kovalamayız."
    },
    tip: { en: "Wild animals find their own food. Let them be.", tr: "Yaban hayvanları yiyeceklerini kendileri bulur. Onları rahat bırak." }
  },
  {
    id: "protect", bg: "#fba69d", tint: "#ef6b62", fx: "pulse",
    kicker: { en: "Stand up &", tr: "Sesini çıkar ve" },
    word: { en: "PROTECT", tr: "KORU" },
    title: { en: "Never hurt them", tr: "Asla canlarını yakma" },
    text: {
      en: "One day, someone threw a stone at Kiko. Ouch! Animals feel pain, just like us. If you see someone hurting an animal, tell a grown-up right away.",
      tr: "Bir gün biri Kiko'ya taş attı. Canı çok yandı! Hayvanlar da tıpkı bizim gibi acı hisseder. Bir hayvanın canını yakan birini görürsen hemen bir büyüğüne söyle."
    },
    tip: { en: "Being brave means speaking up.", tr: "Cesur olmak, sesini çıkarmaktır." }
  },
  {
    id: "adopt", bg: "#e0d0fd", tint: "#a98be6", fx: "butterflies",
    kicker: { en: "Don't shop,", tr: "Satın alma," },
    word: { en: "ADOPT", tr: "SAHİPLEN" },
    title: { en: "A home forever", tr: "Sonsuza dek bir yuva" },
    text: {
      en: "Bonbon once lived in a shelter. Now he has a family who loves him forever. A pet is a friend for life, not a toy.",
      tr: "Bonbon eskiden bir barınakta yaşıyordu. Şimdi onu sonsuza dek seven bir ailesi var. Evcil hayvan oyuncak değil, ömürlük bir dosttur."
    },
    tip: { en: "Shelters are full of friends waiting for a home.", tr: "Barınaklarda yuva bekleyen bir sürü dost var." }
  },
  {
    id: "care", bg: "#a6defb", tint: "#4fb3e6", fx: "bubbles",
    kicker: { en: "Take good", tr: "Onlara her gün" },
    word: { en: "CARE", tr: "İYİ BAK" },
    title: { en: "Love every day", tr: "Her gün sevgi" },
    text: {
      en: "Clean water, good food, walks, hugs and visits to the vet. That's how we show love every day!",
      tr: "Temiz su, sağlıklı mama, yürüyüşler, sarılmalar ve veteriner ziyaretleri. Sevgimizi her gün böyle gösteririz!"
    },
    tip: { en: "Pets need vaccines too, just like you!", tr: "Evcil hayvanların da tıpkı senin gibi aşı olması gerekir!" }
  },
  {
    id: "promise", bg: "#291346", tint: "#fff3e2", dark: true, fx: "stars",
    kicker: { en: "Now it's your turn:", tr: "Şimdi sıra sende:" },
    word: { en: "I PROMISE", tr: "SÖZ VERİYORUM" },
    title: { en: "Tap to promise", tr: "Söz vermek için dokun" },
    promises: {
      en: ["I will be gentle.", "I will share water and food.", "I will never hurt an animal.", "I will tell a grown-up if an animal needs help."],
      tr: ["Nazik olacağım.", "Suyumu ve mamamı paylaşacağım.", "Hiçbir hayvanın canını yakmayacağım.", "Yardıma ihtiyacı olan bir hayvan görürsem bir büyüğüme söyleyeceğim."]
    }
  }
];

window.WORDS = [
  ["notice", "fark etmek"], ["share", "paylaşmak"], ["warm", "sıcak"], ["gentle", "nazik"],
  ["respect", "saygı duymak"], ["protect", "korumak"], ["adopt", "sahiplenmek"], ["care", "bakmak, özen"],
  ["paw", "pati"], ["shelter", "barınak"], ["wild", "yabani"], ["vet", "veteriner"],
  ["kind", "nazik, iyi kalpli"], ["thirsty", "susamış"], ["promise", "söz vermek"], ["friend", "arkadaş, dost"]
];

/* ---------------- Oyun metinleri ---------------- */
window.GAMES_TEXT = {
  list: [
    { id: "snack", who: "bonbon", color: "#fde778",
      title: { en: "Snack Time", tr: "Mama Zamanı" },
      desc: { en: "Who eats what? Feed our hungry friends!", tr: "Kim ne yer? Acıkan dostlarımızı doyur!" } },
    { id: "kind", who: "pamuk", color: "#c2f5cb",
      title: { en: "Kind or Not?", tr: "Nazik mi?" },
      desc: { en: "Help the animals feel happy and safe.", tr: "Hayvanların mutlu ve güvende olmasına yardım et." } },
    { id: "winter", who: "pip", color: "#b9c4f2",
      title: { en: "Winter Home", tr: "Kış Yuvası" },
      desc: { en: "Brrr! Build a cozy home for Pamuk.", tr: "Brrr! Pamuk'a sıcacık bir yuva yap." } },
    { id: "find", who: "kiko", color: "#9fd6c4",
      title: { en: "Find Kiko", tr: "Kiko'yu Bul" },
      desc: { en: "Use your flashlight. Shh, be quiet!", tr: "Fenerini kullan. Şşş, sessiz ol!" } }
  ],

  snack: {
    intro: { en: (n) => `${n} is hungry! Drag something yummy to ${n}.`, tr: (n) => `${n} acıktı! Ona lezzetli bir şey sürükle.` },
    water: { en: (n) => `Now ${n} is thirsty. Drag the water to the bowl!`, tr: (n) => `Şimdi ${n} susadı. Suyu kaba sürükle!` },
    drink: { en: "Gulp, gulp! Fresh water is the best!", tr: "Lık lık! Temiz su en güzeli!" },
    kikoIntro: {
      en: "Look, it's Kiko! He is a wild fox. What should we do?",
      tr: "Bak, Kiko! O yabani bir tilki. Ne yapmalıyız?"
    },
    doneTitle: { en: "Everyone is happy and full!", tr: "Herkes mutlu ve tok!" },
    doneText: { en: "You know what our friends need. Thank you!", tr: "Dostlarımızın neye ihtiyacı olduğunu biliyorsun. Teşekkürler!" },
    rounds: [
      { who: "bonbon", foods: [
        { e: "🦴", ok: true, n: { en: "Dog food", tr: "Köpek maması" },
          why: { en: "Yum! Dog food has everything Bonbon needs.", tr: "Afiyet olsun! Köpek mamasında Bonbon'un ihtiyacı olan her şey var." } },
        { e: "🍫", ok: false, n: { en: "Chocolate", tr: "Çikolata" },
          why: { en: "Oh no! Chocolate makes dogs very sick.", tr: "Eyvah! Çikolata köpekleri çok hasta eder." } },
        { e: "🍇", ok: false, n: { en: "Grapes", tr: "Üzüm" },
          why: { en: "Careful! Grapes are dangerous for dogs.", tr: "Dikkat! Üzüm köpekler için tehlikelidir." } }] },
      { who: "pamuk", foods: [
        { e: "🐟", ok: true, n: { en: "Cat food", tr: "Kedi maması" },
          why: { en: "Yum! Pamuk loves her cat food.", tr: "Afiyet olsun! Pamuk kedi mamasına bayılır." } },
        { e: "🥛", ok: false, n: { en: "Milk", tr: "Süt" },
          why: { en: "Most cats get a tummy ache from milk. Water is better!", tr: "Çoğu kedinin sütten karnı ağrır. Su çok daha iyi!" } },
        { e: "🧅", ok: false, n: { en: "Onion", tr: "Soğan" },
          why: { en: "Onions are poisonous for cats.", tr: "Soğan kediler için zehirlidir." } }] },
      { who: "pip", foods: [
        { e: "🌻", ok: true, n: { en: "Seeds", tr: "Tohum" },
          why: { en: "Yum! Little birds love seeds.", tr: "Afiyet olsun! Minik kuşlar tohumlara bayılır." } },
        { e: "🍞", ok: false, n: { en: "Bread", tr: "Ekmek" },
          why: { en: "Bread fills birds up but doesn't keep them healthy.", tr: "Ekmek kuşların karnını doyurur ama onları sağlıklı tutmaz." } },
        { e: "🍟", ok: false, n: { en: "Chips", tr: "Cips" },
          why: { en: "Too salty for little birds!", tr: "Minik kuşlar için fazla tuzlu!" } }] },
      { who: "kiko", wild: true, foods: [
        { e: "🍗", ok: false, n: { en: "Give chicken", tr: "Tavuk ver" },
          why: { en: "Feeding wild animals brings them close to roads and people. That can be dangerous for them.", tr: "Yaban hayvanlarını beslemek onları yollara ve insanlara yaklaştırır. Bu onlar için tehlikeli olabilir." } },
        { e: "🍪", ok: false, n: { en: "Give cookies", tr: "Kurabiye ver" },
          why: { en: "Cookies are not fox food. Wild animals find their own food.", tr: "Kurabiye tilki yemeği değil. Yaban hayvanları yiyeceğini kendisi bulur." } },
        { e: "🔭", ok: true, n: { en: "Watch from far away", tr: "Uzaktan izle" },
          why: { en: "That's right! Kiko finds his own food. We just watch quietly and smile.", tr: "Doğru! Kiko yiyeceğini kendisi bulur. Biz sadece sessizce izleyip gülümseriz." } }] }
    ]
  },

  kind: {
    intro: { en: "Is it kind or not kind? Tap a big button!", tr: "Bu nazik mi, değil mi? Büyük düğmelerden birine dokun!" },
    kindBtn: { en: "Kind", tr: "Nazik" },
    notKindBtn: { en: "Not kind", tr: "Nazik değil" },
    right: { en: "Right! ", tr: "Doğru! " },
    notQuite: { en: "Hmm, think again. ", tr: "Hımm, bir daha düşün. " },
    doneTitle: { en: "You're a Paw Friend!", tr: "Sen bir Pati Dostusun!" },
    doneText: { en: (n, t) => `You got ${n} of ${t} stars!`, tr: (n, t) => `${t} yıldızdan ${n} tanesini topladın!` },
    items: [
      { e: "💧", who: "pamuk", kind: true,
        q: { en: "Giving fresh water to a thirsty cat", tr: "Susamış bir kediye temiz su vermek" },
        why: { en: "On hot days, water is the best gift.", tr: "Sıcak günlerde su en güzel hediyedir." } },
      { e: "🐈", who: "pamuk", kind: false,
        q: { en: "Pulling a cat's tail", tr: "Kedinin kuyruğunu çekmek" },
        why: { en: "A tail is part of their body. It hurts!", tr: "Kuyruk onların vücudunun bir parçası. Canları yanar!" } },
      { e: "🪨", who: "pip", kind: false,
        q: { en: "Throwing stones at birds", tr: "Kuşlara taş atmak" },
        why: { en: "Never! Stones hurt animals badly. If you see it, tell a grown-up.", tr: "Asla! Taşlar hayvanların canını çok yakar. Görürsen bir büyüğüne söyle." } },
      { e: "✋", who: "bonbon", kind: true,
        q: { en: "Asking the owner, then letting a dog sniff your hand", tr: "Sahibine sorup köpeğin elini koklamasına izin vermek" },
        why: { en: "That's how dogs say hello!", tr: "Köpekler böyle merhaba der!" } },
      { e: "📦", who: "pamuk", kind: true,
        q: { en: "Making a cozy box for a street cat in winter", tr: "Kışın sokak kedisine sıcacık bir kutu hazırlamak" },
        why: { en: "A warm home helps them stay safe in the cold.", tr: "Sıcak bir yuva onları soğukta korur." } },
      { e: "🏃", who: "kiko", kind: false,
        q: { en: "Chasing a fox in the woods", tr: "Ormanda bir tilkiyi kovalamak" },
        why: { en: "Wild animals get scared. We watch quietly from far away.", tr: "Yaban hayvanları korkar. Onları uzaktan, sessizce izleriz." } },
      { e: "🗣️", who: "kiko", kind: true,
        q: { en: "Telling a grown-up when an animal is hurt", tr: "Yaralı bir hayvan görünce bir büyüğe söylemek" },
        why: { en: "You're a hero! Speaking up helps animals.", tr: "Sen bir kahramansın! Sesini çıkarmak hayvanlara yardım eder." } },
      { e: "📢", who: "bonbon", kind: false,
        q: { en: "Waking a sleeping dog with a loud shout", tr: "Uyuyan bir köpeği bağırarak uyandırmak" },
        why: { en: "Shh! Let sleeping animals rest. A scared dog may bite.", tr: "Şşş! Uyuyan hayvanlar dinlensin. Korkan bir köpek ısırabilir." } }
    ]
  },

  winter: {
    intro: { en: "Brrr! Pamuk is so cold. Let's build her a warm home!", tr: "Brrr! Pamuk çok üşüyor. Hadi ona sıcak bir yuva yapalım!" },
    steps: [
      { id: "box", e: "📦", n: { en: "Box", tr: "Kutu" },
        say: { en: "First, put the box in the quiet corner.", tr: "Önce kutuyu sessiz köşeye koy." },
        done: { en: "A dry box, out of the wind!", tr: "Rüzgâr almayan kuru bir kutu!" } },
      { id: "straw", e: "🌾", n: { en: "Straw", tr: "Saman" },
        say: { en: "Now put soft straw inside the box.", tr: "Şimdi kutunun içine yumuşak saman koy." },
        done: { en: "Straw keeps her warm and dry.", tr: "Saman onu sıcak ve kuru tutar." } },
      { id: "food", e: "🥣", n: { en: "Food", tr: "Mama" },
        say: { en: "Pamuk is hungry. Put the food next to the box.", tr: "Pamuk acıktı. Mamayı kutunun yanına koy." },
        done: { en: "Yum, yum!", tr: "Hım, çok lezzetli!" } },
      { id: "water", e: "💧", n: { en: "Water", tr: "Su" },
        say: { en: "And fresh water, too!", tr: "Bir de temiz su!" },
        done: { en: "Fresh water, thank you!", tr: "Temiz su, teşekkürler!" } }
    ],
    wrongOrder: { en: (n) => `Not yet! First the ${n.toLowerCase()}.`, tr: (n) => `Henüz değil! Önce ${n.toLocaleLowerCase("tr-TR")}.` },
    doneTitle: { en: "Pamuk is warm and cozy!", tr: "Pamuk artık sıcacık!" },
    doneText: { en: "Purr... Thank you for her new home!", tr: "Mırr... Yeni yuvası için teşekkürler!" }
  },

  find: {
    intro: { en: "It's dark in the forest. Use your flashlight to find Kiko!", tr: "Ormanda hava karanlık. Feneri kullanarak Kiko'yu bul!" },
    empty: { en: ["Hmm, not here.", "Just leaves!", "Try another bush!"], tr: ["Hımm, burada değil.", "Sadece yapraklar!", "Başka bir çalıya bak!"] },
    found: { en: "Shh! You found Kiko! Let's watch him quietly.", tr: "Şşş! Kiko'yu buldun! Onu sessizce izleyelim." },
    watchBtn: { en: "Watch quietly", tr: "Sessizce izle" },
    happy: { en: "Kiko feels safe. He goes to hide again!", tr: "Kiko kendini güvende hissediyor. Yine saklanmaya gidiyor!" },
    doneTitle: { en: "You are a great wildlife friend!", tr: "Harika bir doğa dostusun!" },
    doneText: {
      en: "Wild animals like to be free. We watch from far away and never chase them.",
      tr: "Yaban hayvanları özgür olmayı sever. Onları uzaktan izleriz, asla kovalamayız."
    }
  }
};
