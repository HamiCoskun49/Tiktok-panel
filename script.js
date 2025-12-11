// Basit local veri tutucu
const videos = [];

const videoForm = document.getElementById("videoForm");
const videoTableBody = document.querySelector("#videoTable tbody");
const totalVideosEl = document.getElementById("totalVideos");
const totalViewsEl = document.getElementById("totalViews");
const avgEngagementEl = document.getElementById("avgEngagement");
const bestHourText = document.getElementById("bestHourText");
const contentSelect = document.getElementById("videoSelect");
const reviveResult = document.getElementById("reviveResult");

videoForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = document.getElementById("title").value.trim();
  const views = Number(document.getElementById("views").value || 0);
  const likes = Number(document.getElementById("likes").value || 0);
  const hour = document.getElementById("hour").value;

  if (!title || !hour) return;

  const engagement = views > 0 ? (likes / views) * 100 : 0;

  videos.push({ title, views, likes, hour, engagement });

  videoForm.reset();
  renderTable();
  renderStats();
  updateBestHour();
  updateVideoSelect();
});

// Tabloyu doldur
function renderTable() {
  videoTableBody.innerHTML = "";
  videos
    .slice()
    .sort((a, b) => b.views - a.views)
    .forEach((v) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${escapeHtml(v.title)}</td>
        <td>${v.views.toLocaleString("tr-TR")}</td>
        <td>${v.likes.toLocaleString("tr-TR")}</td>
        <td>${v.engagement.toFixed(1)}%</td>
        <td>${v.hour}</td>
      `;
      videoTableBody.appendChild(tr);
    });
}

// İstatistikler
function renderStats() {
  const totalVideos = videos.length;
  const totalViews = videos.reduce((sum, v) => sum + v.views, 0);
  const avgEngagement =
    totalVideos > 0
      ? videos.reduce((sum, v) => sum + v.engagement, 0) / totalVideos
      : 0;

  totalVideosEl.textContent = totalVideos;
  totalViewsEl.textContent = totalViews.toLocaleString("tr-TR");
  avgEngagementEl.textContent = `${avgEngagement.toFixed(1)}%`;
}

// En iyi saat tahmini
function updateBestHour() {
  if (videos.length === 0) {
    bestHourText.textContent = "Henüz veri yok. Videolar ekleyince öneri çıkar.";
    return;
  }

  const hourStats = {};

  for (const v of videos) {
    if (!v.hour) continue;
    const hourKey = v.hour.slice(0, 2);
    if (!hourStats[hourKey]) {
      hourStats[hourKey] = { sumEng: 0, count: 0 };
    }
    hourStats[hourKey].sumEng += v.engagement;
    hourStats[hourKey].count += 1;
  }

  let bestHour = null;
  let bestScore = -1;

  for (const h in hourStats) {
    const { sumEng, count } = hourStats[h];
    const avg = sumEng / count;
    if (avg > bestScore) {
      bestScore = avg;
      bestHour = h;
    }
  }

  if (!bestHour) {
    bestHourText.textContent = "Veriden anlamlı bir saat çıkarılamadı.";
    return;
  }

  const hourInt = Number(bestHour);
  const rangeStart = hourInt.toString().padStart(2, "0") + ":00";
  const rangeEnd = ((hourInt + 1) % 24).toString().padStart(2, "0") + ":00";

  bestHourText.textContent = `Senin videolarına göre en iyi aralık: ${rangeStart} - ${rangeEnd} (ortalama engagement: ${bestScore.toFixed(
    1
  )}%)`;
}

// Select kutusunu doldur
function updateVideoSelect() {
  contentSelect.innerHTML = "";
  if (videos.length === 0) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "Önce yukarıdan birkaç video ekle";
    contentSelect.appendChild(opt);
    reviveResult.textContent =
      "Eski videon için yapılacaklar listesi burada görünecek.";
    return;
  }

  const first = document.createElement("option");
  first.value = "";
  first.textContent = "Bir video seç";
  contentSelect.appendChild(first);

  videos.forEach((v, index) => {
    const opt = document.createElement("option");
    opt.value = index;
    opt.textContent = `${v.title} (${v.views.toLocaleString("tr-TR")} izlenme)`;
    contentSelect.appendChild(opt);
  });
}

// Yeniden canlandırma planı
document.getElementById("reviveBtn").addEventListener("click", () => {
  const idx = contentSelect.value;
  if (idx === "") {
    reviveResult.textContent = "Önce bir video seçmelisin.";
    return;
  }
  const video = videos[Number(idx)];
  reviveResult.innerHTML = buildRevivePlan(video);
});

function buildRevivePlan(v) {
  const lines = [];

  lines.push(`<strong>Seçilen video:</strong> ${escapeHtml(v.title)}`);
  lines.push(
    `İzlenme: ${v.views.toLocaleString("tr-TR")} • Beğeni: ${v.likes.toLocaleString(
      "tr-TR"
    )} • Engagement: ${v.engagement.toFixed(1)}%`
  );

  if (v.views < 500 && v.engagement < 5) {
    lines.push(
      "👀 Bu video hem az izlenmiş hem az beğeni almış. Aynı videoyu yeniden çekip daha kısa, daha direkt ve daha güçlü girişle yayınlamayı dene."
    );
  } else if (v.views < 500 && v.engagement >= 10) {
    lines.push(
      "🔥 Engagement oranı yüksek ama izlenme düşük. Bu, izleyenlerin sevdiği ama az kişiye gittiği anlamına gelir. Aynı konuyu farklı müzik, farklı kapak ve daha iyi hashtag ile tekrar yükle."
    );
  } else if (v.views >= 1000 && v.engagement < 5) {
    lines.push(
      "📉 İzlenme fena değil ama beğeni az. Bu videonun sonuna doğru izleyici sıkılmış olabilir. Aynı videoyu daha kısa ve tempolu bir şekilde yeniden kurgula."
    );
  } else if (v.views >= 1000 && v.engagement >= 10) {
    lines.push(
      "💎 Bu video zaten iyi. Bunu 'örn. Bölüm 2 / devamı' şeklinde seri haline getirirsen takipçi kazanman daha kolay olur."
    );
  } else {
    lines.push(
      "⚙️ Bu video orta seviyede performans vermiş. Küçük dokunuşlarla (başlık, kapak, hashtag, süre) yeniden deneyebilirsin."
    );
  }

  // Genel yapılacaklar listesi
  const todo = [
    "Başlığı daha merak uyandıran ve kısa bir şekilde yeniden yaz.",
    "Kapak görseline büyük ve okunaklı bir yazı ekle (en fazla 3–4 kelime).",
    "Bu panelde üretilen hashtag paketlerinden birini kullan.",
    "Videonun ilk 2–3 saniyesini çok daha güçlü hale getir (aşağıdaki Hook Önericiyi kullan).",
    "Analize göre en iyi görünen saat aralığında bu videoyu tekrar dene.",
    "Yorumlara sabit bir yorum bırak: izleyene soru sor veya küçük çağrı yap (örn. 'Devamı gelsin mi?').",
  ];

  lines.push("<br/><strong>Yapılacaklar:</strong>");
  lines.push(
    "<ul>" +
      todo.map((t) => `<li>${escapeHtml(t)}</li>`).join("") +
      "</ul>"
  );

  return lines.join("<br/>");
}

// Hashtag üretici
const generateTagsBtn = document.getElementById("generateTags");
const tagsResult = document.getElementById("tagsResult");

generateTagsBtn.addEventListener("click", () => {
  const topicInput = document.getElementById("topicInput");
  const rawTopic = topicInput.value.trim().toLowerCase();

  const baseTags = ["#fyp", "#foryou", "#keşfet", "#viral", "#trend", "#tiktokturkiye"];

  let topic = rawTopic || "tiktok";
  topic = topic.replace(/[^a-z0-9çğıöşü\s]/g, "").trim().replace(/\s+/g, "");

  const topicTag = `#${topic}`;
  const extra = [];

  if (rawTopic.includes("bahçe") || rawTopic.includes("peyzaj")) {
    extra.push("#bahçe", "#peyzaj", "#bahçedüzenleme", "#bitki", "#yeşil");
  } else if (rawTopic.includes("komik")) {
    extra.push("#komik", "#eğlence", "#şaka", "#gülmek", "#mizah");
  } else if (rawTopic.includes("motivasyon")) {
    extra.push("#motivasyon", "#gününsözü", "#başarı", "#hayat", "#pesetme");
  } else if (rawTopic.includes("oyun")) {
    extra.push("#oyun", "#mobilegame", "#oyuncu", "#gaming", "#pubg");
  } else if (rawTopic) {
    extra.push(`#${topic}video`, `#${topic}tiktok`);
  }

  const allTags = [topicTag, ...extra, ...baseTags];
  tagsResult.innerHTML = "";
  allTags.forEach((t) => {
    const span = document.createElement("span");
    span.textContent = t;
    tagsResult.appendChild(span);
  });
});

// Fikir üretici
const generateIdeasBtn = document.getElementById("generateIdeas");
const ideasResult = document.getElementById("ideasResult");

generateIdeasBtn.addEventListener("click", () => {
  const goal = document.getElementById("goalSelect").value;
  ideasResult.innerHTML = "";

  let ideas = [];

  if (goal === "view") {
    ideas = [
      "1. Aynı anda önce ve sonra halini gösteren 'öncesi / sonrası' videolar çek.",
      "2. 3 saniyede merak uyandıran başlık kullan: 'Sonuna kadar izle, pişman olmazsın'.",
      "3. En çok etkileşim alan videonu kısaltıp tekrar farklı müzikle yükle.",
      "4. İlk 1 saniyede güçlü bir görüntü veya yazı göster: 'Bunu kimse söylemedi...'.",
    ];
  } else if (goal === "like") {
    ideas = [
      "1. Videonun sonunda izleyiciye soru sor: 'Sence hangisi daha iyi? Yorumla yaz.'",
      "2. 'Bu emeğe bir kalp gelir mi?' tarzı samimi çağrılar dene.",
      "3. Beğeni karşılığı mini çekiliş veya sürpriz duyur.",
      "4. Duygusal müzikle kısa ama anlamlı hikayeler paylaş.",
    ];
  } else if (goal === "follow") {
    ideas = [
      "1. Seriye başla: 'Peyzajcı Günlükleri Bölüm 1,2,3...' gibi.",
      "2. Videonun sonunda 'devamı için takip et' cümlesini ekle.",
      "3. Profilinde sabit hikaye / video ile ne paylaştığını net anlat.",
      "4. Haftanın belirli günlerinde düzenli konsept başlat (Pazartesi ipucu, Cuma espri gibi).",
    ];
  }

  ideas.forEach((text) => {
    const li = document.createElement("li");
    li.textContent = text;
    ideasResult.appendChild(li);
  });
});

// Hook & başlık önerici
const hookBtn = document.getElementById("hookBtn");
const hookResult = document.getElementById("hookResult");

hookBtn.addEventListener("click", () => {
  const topic = document.getElementById("topicInput").value.trim().toLowerCase();
  const goal = document.getElementById("goalSelect").value;

  const hooksGenel = [
    "Kimse sana bunu söylemedi...",
    "Bunu görmeden sakın geçme!",
    "Bunu yapmayan çok şey kaybediyor.",
    "Sonuna kadar izle, sebebini anlayacaksın.",
  ];

  const hooksView = [
    "Bu hatayı sen de yapıyorsun ama farkında değilsin...",
    "3 saniyede hayatını kolaylaştıracak bir şey göstereceğim.",
    "Bu görüntüye hazır mısın?",
  ];

  const hooksLike = [
    "Bu emeğe bir kalp bırakır mısın?",
    "Sen olsan hangisini seçerdin? Yorumlara yaz.",
    "Karar veremiyorum, sen seç!",
  ];

  const hooksFollow = [
    "Bunun gibi videolar istiyorsan takipte kal.",
    "Bu sadece başlangıç, devamı için takip et.",
    "Her gün böyle bir ipucu paylaşıyorum, kaçırma.",
  ];

  const topicWord =
    topic && topic.length > 2
      ? topic
      : "bunu mutlaka gör";

  let pool = hooksGenel.slice();

  if (goal === "view") pool = pool.concat(hooksView);
  if (goal === "like") pool = pool.concat(hooksLike);
  if (goal === "follow") pool = pool.concat(hooksFollow);

  // basit bir seçim
  const index = Math.floor(Date.now() / 1000) % pool.length;
  const hook = pool[index].replace("bunu", topicWord);

  const title = `Başlık Önerisi: ${capitalizeFirst(topicWord)} hakkında kimsenin anlatmadığı gerçek!`;

  hookResult.innerHTML = `
    <strong>Hook (ilk 2–3 saniye cümlesi):</strong><br/>
    "${escapeHtml(hook)}"<br/><br/>
    <strong>Başlık Önerisi:</strong><br/>
    ${escapeHtml(title)}
  `;
});

// Basit XSS koruması
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function capitalizeFirst(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}
