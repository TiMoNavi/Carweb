/* Vehicle selection is shared between the collection and individual model pages. */
(function () {
  const APP = window.YOLO_APP;
  const { vehicles } = window.YOLO_DATA;
  const key = "yolo_compare_ids";
  const lookup = id => vehicles.find(vehicle => vehicle.id === id);
  let selected = readSelection();

  function readSelection() {
    try {
      const stored = JSON.parse(localStorage.getItem(key) || "[]");
      return [...new Set(stored)].filter(lookup).slice(0, 3);
    } catch {
      return [];
    }
  }

  function control(car) {
    return `<label class="comparison-choice">
      <input type="checkbox" data-toggle-compare="${car.id}" ${selected.includes(car.id) ? "checked" : ""} />
      <span>${APP.lang === "zh" ? "加入对比" : "Compare"}</span>
    </label>`;
  }
  window.YOLO_COMPARE = { control };

  document.body.insertAdjacentHTML("beforeend", `
    <aside class="compare-tray" id="compare-tray" hidden>
      <div class="compare-pills" id="cmp-pills-mount"></div>
      <div class="compare-actions">
        <button type="button" class="btn btn-glass btn-sm" id="cmp-clear-btn"></button>
        <button type="button" class="btn btn-aurora btn-sm" id="cmp-open-btn"></button>
      </div>
    </aside>
    <dialog class="lux-dialog" id="compare-modal" closedby="any" aria-labelledby="compare-modal-title">
      <div class="dialog-header">
        <h2 id="compare-modal-title"></h2>
        <button type="button" class="icon-close-btn" id="compare-close-btn">×</button>
      </div>
      <div class="dialog-body" id="compare-table-mount"></div>
    </dialog>
  `);
  const tray = document.getElementById("compare-tray");
  const pills = document.getElementById("cmp-pills-mount");
  const modal = document.getElementById("compare-modal");
  const open = document.getElementById("cmp-open-btn");
  const clear = document.getElementById("cmp-clear-btn");
  const close = document.getElementById("compare-close-btn");

  function sync() {
    const zh = APP.lang === "zh";
    document.querySelectorAll("[data-toggle-compare]").forEach(input => {
      input.checked = selected.includes(input.dataset.toggleCompare);
    });
    tray.hidden = !selected.length;
    if (tray.hidden) return;
    pills.innerHTML = selected.map(lookup).map(car => `
      <button type="button" data-rm-cmp="${car.id}" aria-label="${zh ? "移除" : "Remove"} ${APP.pick(car.name)}">
        <img src="${car.image}" alt="" />
        <span>${APP.pick(car.name)}</span>
        <span aria-hidden="true">×</span>
      </button>
    `).join("");
    clear.textContent = zh ? "清空" : "Clear";
    open.textContent = `${zh ? "对比" : "Compare"} (${selected.length}/3)`;
  }

  function save(ids) {
    selected = ids;
    try {
      localStorage.setItem(key, JSON.stringify(selected));
    } catch {
      APP.showToast(APP.lang === "zh" ? "当前浏览器无法保存选择" : "Your browser could not save this selection.");
    }
    sync();
  }

  function showComparison() {
    const zh = APP.lang === "zh";
    if (selected.length < 2) {
      APP.showToast(zh ? "请至少选择两款车" : "Select at least two vehicles to compare.");
      return;
    }
    const cars = selected.map(lookup);
    const na = zh ? "未提供" : "Not provided";
    const rows = [
      [zh ? "参考价" : "Price", c => APP.formatPrice(c).text],
      [zh ? "年份" : "Year", c => c.year],
      [zh ? "车况" : "Condition", c => c.condition && APP.t(c.condition === "new" ? "condNew" : "condUsed")],
      [zh ? "里程" : "Mileage", c => c.specs.mileage],
      [zh ? "动力" : "Powertrain", c => APP.pick(c.specs.powertrain)],
      [zh ? "变速箱" : "Transmission", c => APP.pick(c.specs.transmission)],
      [zh ? "驱动" : "Drivetrain", c => c.specs.drivetrain],
      [zh ? "座位数" : "Seats", c => c.specs.seats]
    ];
    close.setAttribute("aria-label", zh ? "关闭对比" : "Close comparison");
    document.getElementById("compare-modal-title").textContent = zh ? "车型对比" : "Compare vehicles";
    document.getElementById("compare-table-mount").innerHTML = `
      <div class="compare-table-wrap" tabindex="0">
        <table class="compare-table">
          <thead><tr>
            <th scope="col">${zh ? "车型" : "Model"}</th>
            ${cars.map(c => `<th scope="col">
              <img src="${c.image}" alt="" />
              ${APP.pick(c.name)}
            </th>`).join("")}
          </tr></thead>
          <tbody>
            ${rows.map(([label, value]) => `<tr>
              <th scope="row">${label}</th>
              ${cars.map(c => `<td>${value(c) || na}</td>`).join("")}
            </tr>`).join("")}
            <tr>
              <th scope="row">${zh ? "咨询" : "Inquire"}</th>
              ${cars.map(c => `<td>
                <button type="button" class="btn btn-aurora btn-sm" data-cmp-inquire="${c.id}">
                  ${APP.t("ctaInquireCar")}
                </button>
              </td>`).join("")}
            </tr>
          </tbody>
        </table>
      </div>
    `;
    modal.showModal();
  }

  document.addEventListener("change", ({ target }) => {
    const id = target.dataset.toggleCompare;
    if (!id) return;
    if (!target.checked) return save(selected.filter(item => item !== id));
    if (selected.length >= 3) {
      target.checked = false;
      APP.showToast(APP.lang === "zh"
        ? "最多对比三款车，请先移除一款。"
        : "You can compare three vehicles. Remove one to add another.");
      return;
    }
    save([...selected, id]);
  });
  pills.addEventListener("click", event => {
    const button = event.target.closest("[data-rm-cmp]");
    if (button) save(selected.filter(item => item !== button.dataset.rmCmp));
  });
  modal.addEventListener("click", async event => {
    const button = event.target.closest("[data-cmp-inquire]");
    if (!button) return;
    await APP.closeTopLayer(modal);
    APP.openInquiryModal(button.dataset.cmpInquire);
  });
  APP.bindDialogLightDismissFallback(modal);
  close.addEventListener("click", () => APP.closeTopLayer(modal));
  clear.addEventListener("click", () => save([]));
  open.addEventListener("click", showComparison);
  window.addEventListener("yolo:langchange", sync);
  window.addEventListener("pageshow", () => {
    selected = readSelection();
    sync();
  });
  sync();
})();
