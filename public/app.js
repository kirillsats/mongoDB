const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const tpl = $("#userCardTpl");

const listEl = $("#users");
const form = $("#userForm");
const idEl = $("#userId"), nameEl = $("#name"), ageEl = $("#age"), emailEl = $("#email");
const resetBtn = $("#resetBtn");
const searchEl = $("#search");
const addDemoBtn = $("#addDemo");

let allUsers = [];

async function api(path, options){
    const res = await fetch(path, { headers: {"Content-Type":"application/json"}, ...options });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
}

async function load(){
    allUsers = await api("http://localhost:3000/api/users");
    render(allUsers);
}

function render(items){
    listEl.innerHTML = "";
    items.forEach(u => {
        const node = tpl.content.firstElementChild.cloneNode(true);
        $(".name", node).textContent = u.name || "—";
        $(".meta", node).textContent = `${u.email || "ilma emailita"} • ${u.age ?? "—"} aastat`;
        node.dataset.id = u._id;

        $(".edit", node).addEventListener("click", () => {
            idEl.value = u._id;
            nameEl.value = u.name || "";
            ageEl.value = u.age ?? "";
            emailEl.value = u.email || "";
            nameEl.focus();
        });

        $(".del", node).addEventListener("click", async () => {
            if (!confirm(`Kustutada ${u.name || "kasutaja"}?`)) return;
            await api(`http://localhost:3000/api/users/${u._id}`, { method: "DELETE" });
            await load();
        });

        listEl.appendChild(node);
    });
}

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
        name: nameEl.value.trim(),
        age: ageEl.value ? Number(ageEl.value) : undefined,
        email: emailEl.value.trim()
    };
    if (!payload.name) {
        alert("Palun sisesta nimi");
        nameEl.focus();
        return;
    }

    if (idEl.value){
        await api(`http://localhost:3000/api/users/${idEl.value}`, { method: "PUT", body: JSON.stringify(payload) });
    } else {
        await api("http://localhost:3000/api/users", { method: "POST", body: JSON.stringify(payload) });
    }
    form.reset();
    idEl.value = "";
    await load();
});

resetBtn.addEventListener("click", () => { form.reset(); idEl.value=""; });

searchEl.addEventListener("input", () => {
    const q = searchEl.value.toLowerCase().trim();
    if (!q) return render(allUsers);
    const filtered = allUsers.filter(u =>
        (u.name || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q)
    );
    render(filtered);
});

addDemoBtn.addEventListener("click", async () => {
    const rand = Math.floor(Math.random()*1000);
    await api("http://localhost:3000/api/users", {
        method: "POST",
        body: JSON.stringify({
            name: `Kasutaja ${rand}`,
            age: 18 + (rand % 10),
            email: `kasutaja${rand}@mail.com`
        })
    });
    await load();
});

load().catch(err => alert(err.message));
