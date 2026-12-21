let data = [];
const listIds = ["l1", "l2", "l3"];
const shifts = ["Открытие", "Утренняя", "Закрытие"];
const colors = ["ros", "mint", "blue", "yel", "violet"];

const modal = document.getElementById("modal");
const form = document.getElementById("form");
const mtitle = document.getElementById("mtitle");
const tid = document.getElementById("tid");
const tname = document.getElementById("tname");
const tshift = document.getElementById("tshift");
const impor = document.getElementById("impor");
const addBtn = document.getElementById("add");
const cancelBtn = document.getElementById("cancel");
const progtext = document.getElementById("progtext");
const progbar = document.getElementById("progbar");

function today() {
    return new Date().toISOString().split("T")[0];
}

function load() {
    const s = localStorage.getItem("vt_check2");
    if (s) {
        try {
            data = JSON.parse(s);
        } catch (e) {
            data = [];
        }
    }
}

function save() {
    localStorage.setItem("vt_check2", JSON.stringify(data));
}

function openModal() {
    modal.classList.remove("none");
}

function closeModal() {
    modal.classList.add("none");
}

function show() {
    const d = today();

    shifts.forEach((sh, i) => {
        const box = document.getElementById(listIds[i]);
        box.innerHTML = "";

        const arr = data.filter(x => x.shift === sh);
        document.getElementById("c" + (i + 1)).textContent = arr.length;

        arr.forEach((item, idx) => {
            const el = document.createElement("div");
            el.className = "card " + colors[idx % colors.length];

            const isDone = item.done === d;

            el.innerHTML = `
                <p class="title">${item.name}</p>
                <div class="row">
                    <label class="check">
                        <input type="checkbox" class="done" ${isDone ? "checked" : ""}>
                        сделано
                    </label>
                    <button type="button" class="reset">сброс</button>
                </div>
                <p class="status">${isDone ? "Готово сегодня" : "Ждёт выполнения"} ${item.impor !== "Обычная" ? "• " + item.impor : ""}</p>
                <div class="right">
                    <button type="button" class="edit">ред.</button>
                    <button type="button" class="del">удалить</button>
                </div>
            `;

            el.querySelector(".done").addEventListener("change", () => {
                const t = data.find(x => x.id === item.id);
                if (!t) return;
                t.done = t.done === d ? null : d;
                save();
                show();
            });

            el.querySelector(".reset").addEventListener("click", () => {
                const t = data.find(x => x.id === item.id);
                if (!t) return;
                t.done = null;
                save();
                show();
            });

            el.querySelector(".edit").addEventListener("click", () => {
                tid.value = item.id;
                tname.value = item.name;
                tshift.value = item.shift;
                impor.value = item.impor || "Обычная";
                mtitle.textContent = "Редактировать";
                openModal();
            });

            el.querySelector(".del").addEventListener("click", () => {
                if (confirm("Удалить задачу?")) {
                    data = data.filter(x => x.id !== item.id);
                    save();
                    show();
                }
            });

            box.appendChild(el);
        });
    });

    const total = data.length;
    const doneCount = data.filter(x => x.done === d).length;
    progtext.textContent = doneCount + " из " + total + " сделано";
    progbar.style.width = total ? (doneCount / total * 100) + "%" : "0%";
}

addBtn.addEventListener("click", () => {
    tid.value = "";
    tname.value = "";
    tshift.value = "Открытие";
    impor.value = "Обычная";
    mtitle.textContent = "Новая задача";
    openModal();
});

cancelBtn.addEventListener("click", () => {
    closeModal();
});

modal.addEventListener("click", (e) => {
    if (e.target === modal) {
        closeModal();
    }
});

form.addEventListener("submit", (e) => {
    e.preventDefault();

    const id = tid.value || Date.now().toString();
    const name = tname.value.trim();
    const shift = tshift.value;
    const imp = impor.value;

    if (!name) return;

    if (tid.value) {
        const t = data.find(x => x.id === tid.value);
        if (t) {
            t.name = name;
            t.shift = shift;
            t.impor = imp;
        }
    } else {
        data.push({
            id,
            name,
            shift,
            impor: imp,
            done: null
        });
    }

    save();
    closeModal();
    show();
});

load();
show();
closeModal();