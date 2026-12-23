(() => {
  const APP = window.YOLO_APP;
  const DATA = window.YOLO_DATA;
  const $ = selector => document.querySelector(selector);
  const tr = (en, zh) => APP.lang === "zh" ? zh : en;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const hero = $(".showcase");
  const frames = [...hero.querySelectorAll(".scene")];
  const thumbs = [...hero.querySelectorAll(".previews button")];
  const film = $(".film-player");
  const reel = film.querySelector("video");
  const cabin = $(".interior video");
  const timeline = $(".timer i").animate([{transform:"scaleX(0)"}, {transform:"scaleX(1)"}], {duration: 10500, fill: "both"});
  let slide = 0, chapter = 0, story = 0, start = 0, category = "All";
  let paused = motion.matches, cabinPaused = motion.matches;
  let inView = true, cabinVisible = false;

  const icon = path => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" aria-hidden="true">${path}</svg>`;
  const next = icon('<path d="M3 12h17m-7-7 7 7-7 7"/>');
  const prev = icon('<path d="M21 12H4m7-7-7 7 7 7"/>');
  const play = icon('<path fill="currentColor" stroke="none" d="M7 4v16l13-8z"/>');
  const pause = icon('<path stroke-width="3" d="M8 5v14m8-14v14"/>');
  const linkArrow = APP.ICONS.arrowUpRight;
  function label(selector, text, html) {
    const button = $(selector);
    button.setAttribute("aria-label", text);
    button.title = text;
    button.innerHTML = html;
  }

  function paintHero() {
    const scenes = [
      [tr("Accra, Ghana", "加纳 · 阿克拉"), tr("Beyond", "一路向前"), tr("the drive", "超越所见"),
        tr("Discover premium electric, hybrid and 4×4 vehicles at our Accra showroom.", "探索纯电、混动与全地形四驱车型，<br>预约阿克拉展厅实车体验。"), "", tr("Explore Vehicles","探索车型")],
      [tr("Hybrid sedans", "混动轿车"), tr("Further", "静享旅途"), tr("in silence", "从容远行"),
        tr("From city streets to coastal roads, explore the range and comfort of hybrid sedans.", "从城市街巷到滨海公路，<br>感受混动轿车的静谧与长续航。"), "?category=Sedan", tr("Explore Sedans","探索轿车")],
      [tr("Premium SUVs", "豪华 SUV"), tr("Room to", "自在空间"), tr("explore", "尽兴探索"),
        tr("Choose a spacious SUV for your family, from five-seat hybrids to seven-seat 4×4s.", "从五座混动到七座四驱，<br>为每一次全家出行留出充裕空间。"), "?category=SUV", tr("Explore SUVs","探索 SUV")]
    ];
    const [tag, first, second, description, url, call] = scenes[slide];
    $("#hero-copy").innerHTML = `
      <div class="kicker">${tag}</div>
      <h1><span><b>${first}</b></span> <span><b>${second}${tr(".", "")}</b></span></h1>
      <p>${description}</p>`;
    $("#explore-link").href = "vehicles.html" + url;
    $("#explore-link").innerHTML = call + next;
    $("#film-label").textContent = tr("Watch Film", "观看影片");
    $("#scene-number").textContent = "0" + (slide + 1);
    frames.forEach((frame,i) => {
      frame.classList.toggle("is-current", i === slide);
      thumbs[i].setAttribute("aria-current", i === slide);
      thumbs[i].setAttribute("aria-label", scenes[i][0]);
    });
  }

  function selectSlide(index) {
    slide = (index + frames.length) % frames.length;
    timeline.currentTime = 0;
    paintHero();
    syncPlayback();
  }

  function syncPlayback() {
    const visible = !document.hidden && !document.querySelector("dialog[open]");
    const animate = visible && inView && !paused;
    hero.classList.toggle("is-paused", !animate);
    hero.classList.toggle("in-view", inView);
    if (animate) timeline.play();
    else timeline.pause();
    label(".auto-toggle", paused ? tr("Play slideshow", "播放轮播") : tr("Pause slideshow", "暂停轮播"), paused ? play : pause);
    if (cabinVisible && visible && !cabinPaused) {
      if (cabin.paused) cabin.play().catch(error => {
        if (error.name !== "AbortError" && cabin.paused) {
          cabinPaused = true;
          syncPlayback();
        }
      });
    } else if (!cabin.paused) cabin.pause();
    label("#cabin-toggle", cabinPaused ? tr("Play video","播放视频") : tr("Pause video","暂停视频"), cabinPaused ? play : pause);
  }

  function swipe(el, move) {
    let down;
    el.addEventListener("touchstart", e => { down = e.touches.length === 1 ? e.touches[0] : null; }, {passive: true});
    el.addEventListener("touchend", e => {
      if (!down) return;
      const {clientX, clientY} = e.changedTouches[0];
      const dx = clientX - down.clientX;
      if (Math.abs(dx) > Math.max(45, Math.abs(clientY - down.clientY) * 1.3)) move(dx < 0 ? 1 : -1);
      down = null;
    });
  }

  timeline.onfinish = () => selectSlide(slide + 1);
  $(".auto-toggle").onclick = () => { paused = !paused; syncPlayback(); };
  $("#prev-slide").onclick = () => selectSlide(slide - 1);
  $("#next-slide").onclick = () => selectSlide(slide + 1);
  thumbs.forEach((button, i) => { button.onclick = () => selectSlide(i); });
  hero.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") selectSlide(slide - 1);
    if (e.key === "ArrowRight") selectSlide(slide + 1);
  });
  const beam = $(".beam");
  hero.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" || motion.matches || paused || slide !== 0) return;
    beam.style.transform = `translateX(${(e.clientX / innerWidth - .65) * 18}%)`;
  });
  hero.addEventListener("pointerleave", () => { beam.style.transform = ""; });
  swipe(hero, dir => selectSlide(slide + dir));
  $("#cabin-toggle").onclick = () => { cabinPaused = !cabinPaused; syncPlayback(); };
  $(".film-trigger").onclick = () => {
    film.showModal();
    $("#film-error").hidden = true;
    reel.currentTime = 0;
    reel.play().catch(() => { if (film.open) $("#film-error").hidden = false; });
  };
  $("#close-film").onclick = () => film.close();
  film.addEventListener("click", e => { if (e.target === film) film.close(); });
  film.addEventListener("close", () => reel.pause());
  reel.addEventListener("error", () => { $("#film-error").hidden = false; });
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target === hero) inView = entry.isIntersecting;
      else cabinVisible = entry.isIntersecting;
    }
    syncPlayback();
  });
  visibility.observe(hero);
  visibility.observe(cabin);
  document.addEventListener("visibilitychange", syncPlayback);
  const dialogChanges = new MutationObserver(changes => {
    if (changes.some(change => change.target.tagName === "DIALOG")) syncPlayback();
  });
  dialogChanges.observe(document.body, {subtree: true, attributes: true, attributeFilter: ["open"]});
  motion.addEventListener("change", () => { paused = cabinPaused = motion.matches; syncPlayback(); });

  const models = [
    ["All", "全部"], ["SUV", "SUV"], ["Sedan", "轿车"], ["Pickup", "皮卡"]
  ];
  const grid = $("#home-featured-grid");
  const columns = () => innerWidth <= 670 ? 1 : innerWidth <= 1030 ? 2 : 3;
  function paintCollection(step = 0) {
    const cars = DATA.vehicles.filter(v => v.featured && (category === "All" || v.category === category));
    const size = columns();
    const shift = cars.length % size === 0 ? size : 1;
    start = cars.length > size ? (start + step * shift + cars.length) % cars.length : 0;
    const visible = [...cars.slice(start), ...cars.slice(0,start)].slice(0,size);
    grid.innerHTML = visible.map(car => APP.renderVehicleCardHTML(car)).join("");
    $(".gallery-paging").hidden = cars.length <= size;
    $("#home-cat-tabs").innerHTML = models.map(([key, zh]) =>
      `<button type="button" data-category="${key}" aria-pressed="${category === key}">${tr(key, zh)}</button>`
    ).join("");
    APP.observeReveals(grid);
  }
  $("#home-cat-tabs").onclick = e => {
    if (e.target.dataset.category) {
      category = e.target.dataset.category;
      start = 0;
      paintCollection();
      $('#home-cat-tabs [aria-pressed="true"]').focus({preventScroll:true});
    }
  };
  swipe(grid, paintCollection);
  $("#prev-model").onclick = () => paintCollection(-1);
  $("#next-model").onclick = () => paintCollection(1);
  let previousColumns = columns();
  window.addEventListener("resize", () => {
    if (columns() !== previousColumns) { previousColumns = columns(); paintCollection(); }
  });

  function paintFinder() {
    const finder = $("#finder");
    const values = new FormData(finder);
    const fields = [
      ["brand", tr("Brand","品牌"), tr("All brands","全部品牌"), [...new Set(DATA.vehicles.map(car => car.brand))].sort().map(b => [b,b])],
      ["category", tr("Body style","车型"), tr("All styles","全部车型"), [...models.slice(1), ["Commercial","商用车"]].map(([k,z]) => [k,tr(k,z)])],
      ["condition", tr("Condition","车况"), tr("Any condition","不限车况"), [["new",APP.t("condNew")], ["used",APP.t("condUsed")]]],
      ["priceRange", tr("Price (GHS)","参考价 (GHS)"), tr("Any budget","不限预算"), [["0-350000",tr("Up to 350,000","35 万及以下")], ["350000-750000","350,000 – 750,000"], ["750000-9999999",tr("750,000 and up","75 万及以上")]]]
    ];
    finder.innerHTML = fields.map(([key, title, all, options]) => `
      <label>${title}
        <select name="${key}">
          <option value="">${all}</option>
          ${options.map(([value,name]) => `<option value="${value}" ${values.get(key)===value?"selected":""}>${name}</option>`).join("")}
        </select>
      </label>`).join("") +
      `<button class="btn btn-aurora" type="submit">${APP.ICONS.search} ${tr("Find vehicles", "搜索车辆")}</button>`;
  }

  function paintCabin() {
    const chapters = [
      [tr("Comfort","舒适"), tr("Space to unwind.","舒展，自在。"), tr("Settle into the reclining seats of the Li Auto L7 Ultra and adjust the air suspension for a softer ride.", "坐进理想 L7 Ultra 的宽适座椅，调节空气悬架，感受平稳舒展的行程。"), 5],
      [tr("Technology","智能"), tr("Power beyond the road.","把电带到户外。"), tr("The all-electric Fangchengbao Ti3 can supply up to 6 kW to appliances at your next stop.", "方程豹钛 3 支持 6 kW 对外放电，抵达营地，即可为随行电器供电。"), 3],
      [tr("Range","续航"), tr("Fewer stops ahead.","下一站，更远。"), tr("Explore the BYD Qin L DM-i, with a combined driving range of up to 2,100 km on a full tank and charge.", "比亚迪秦 L DM-i 满油满电综合续航可达 2,100 公里，让跨城出行更加从容。"), 6]
    ];
    const [, title, desc, id] = chapters[chapter];
    const car = DATA.vehicles.find(v => v.id.endsWith("00" + id));
    $("#cabin-caption").innerHTML = `
      <div class="kicker">${tr("Behind the wheel","驾乘体验")}</div>
      <h2 class="section-title">${title}</h2>
      <p>${desc}</p>
      <a class="inline-link" href="vehicle-detail.html?id=${car.id}">${APP.pick(car.shortName)} ${linkArrow}</a>`;
    $("#cabin-tabs").innerHTML = chapters.map(([name],i) =>
      `<button type="button" data-chapter="${i}" aria-pressed="${chapter === i}">0${i+1} &nbsp; ${name}</button>`).join("");
    $(".interior").dataset.chapter = chapter;
  }
  $("#cabin-tabs").onclick = e => {
    if (!e.target.dataset.chapter) return;
    chapter = Number(e.target.dataset.chapter);
    paintCabin();
    $('#cabin-tabs [aria-pressed="true"]').focus({preventScroll:true});
  };

  function paintStory(step = 0) {
    story = (story + step + DATA.stories.length) % DATA.stories.length;
    const item = DATA.stories[story];
    const car = DATA.vehicles.find(v => v.id === item.vehicleId);
    $("#story-photo").innerHTML = `<a href="stories.html#${item.id}"><img loading="lazy" src="${car.image}" alt="${APP.pick(item.vehicleName)}" /></a>`;
    $("#story-text").innerHTML = `
      <div class="kicker">${tr("Owner stories", "车主故事")} &nbsp; / &nbsp; 0${story+1}</div>
      <h2><a href="stories.html#${item.id}">${APP.pick(item.title)} ${linkArrow}</a></h2>
      <blockquote>“${APP.pick(item.excerpt)}”</blockquote>
      <strong>${APP.pick(item.customer)}</strong><br/>${APP.pick(item.location)}`;
    $("#all-stories").innerHTML = tr("All stories","全部故事") + linkArrow;
  }
  $("#prev-story").onclick = () => paintStory(-1);
  $("#next-story").onclick = () => paintStory(1);
  swipe($("#story-photo"),paintStory);

  function render() {
    document.title = tr("YOLO-Motor | Premium vehicles in Ghana", "YOLO-Motor | 加纳汽车展厅");
    label("#prev-slide",tr("Previous scene","上一幕"),prev);
    label("#next-slide",tr("Next scene","下一幕"),next);
    label("#prev-model",tr("Previous vehicles","上一组车辆"),prev);
    label("#next-model",tr("Next vehicles","下一组车辆"),next);
    label("#prev-story",tr("Previous story","上一个故事"),prev);
    label("#next-story",tr("Next story","下一个故事"),next);
    label("#close-film",tr("Close film","关闭影片"),"×");
    $("#film-error").textContent = tr("Film unavailable. Close to continue browsing.","影片暂时无法播放，请关闭后继续浏览。");
    $(".scroll-cue").innerHTML = `<span></span>${tr("Scroll to explore","下滑探索")}`;
    paintHero();
    syncPlayback();
    paintFinder();
    $("#collection-heading").innerHTML = `<span class="kicker">${tr("Ghana collection", "加纳车库")}</span>
      <h2 class="section-title">${tr("Featured vehicles","精选车型")}</h2>`;
    $("#all-vehicles").innerHTML = tr("View all vehicles","浏览全部车型") + linkArrow;
    paintCollection();
    paintCabin();
    $("#company-text").innerHTML = `
      <div class="kicker">${tr("About YOLO-Motor","关于 YOLO-Motor")}</div>
      <h2 class="section-title">${tr("From China<br>to Ghana.","从中国出发，<br>在加纳交付。")}</h2>
      <p>${tr("We source new and pre-owned vehicles in China and arrange inspection at Tema Port. Visit our Accra showroom to compare trims, confirm your quote in Ghana cedis and plan delivery.", "我们在中国选购新车与精选二手车，车辆抵达特马港后由当地团队检查整备。欢迎到阿克拉展厅体验不同配置，确认加纳塞地报价与交车安排。")}</p>
      <a href="about.html#company" class="inline-link">${tr("Meet YOLO-Motor", "了解我们")} ${linkArrow}</a>`;
    paintStory();
    $("#news-section").innerHTML = `
      <div class="section-header">
        <h2 class="section-title">${tr("Latest news","最新动态")}</h2>
        <a class="inline-link" href="news.html">${tr("All news","全部新闻")} ${linkArrow}</a>
      </div>
      <div class="dispatches">${DATA.news.slice(0,3).map(n => `
        <a class="reveal" href="news.html#${n.id}">
          <div class="wide-photo"><img loading="lazy" src="${n.image}" alt="" /></div>
          <div class="byline">${APP.pick(n.category)} &nbsp; / &nbsp; ${n.date}</div>
          <h3>${APP.pick(n.title)} ${linkArrow}</h3>
        </a>`).join("")}</div>`;
    $("#location-heading").innerHTML = `
      <h2 class="section-title">${tr("Visit us","展厅与服务网点")}</h2>
      <button type="button" class="btn btn-aurora" data-open-inquiry="">${APP.t("ctaContactSales")} ${linkArrow}</button>`;
    APP.renderShowroomWidget("home-showroom-widget");
    APP.observeReveals();
  }
  document.addEventListener("DOMContentLoaded",render);
  window.addEventListener("yolo:langchange",render);
})();
