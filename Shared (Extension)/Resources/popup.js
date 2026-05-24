const storageKey = "savedLinks";
const extensionApi = globalThis.browser ?? globalThis.chrome;
const defaultLinks = [
    { title: "Главная", url: "/" }
];

const tabs = document.querySelectorAll(".tab");
const linksView = document.getElementById("linksView");
const settingsView = document.getElementById("settingsView");
const linkList = document.getElementById("linkList");
const settingsList = document.getElementById("settingsList");
const emptyLinks = document.getElementById("emptyLinks");
const emptySettings = document.getElementById("emptySettings");
const linkForm = document.getElementById("linkForm");
const titleInput = document.getElementById("titleInput");
const urlInput = document.getElementById("urlInput");

let links = [];

async function loadLinks() {
    const result = await extensionApi.storage.local.get(storageKey);
    links = Array.isArray(result[storageKey]) ? result[storageKey] : defaultLinks;
    render();
}

async function saveLinks() {
    await extensionApi.storage.local.set({ [storageKey]: links });
    render();
}

function render() {
    renderLinkList();
    renderSettingsList();
}

function renderLinkList() {
    linkList.replaceChildren();
    emptyLinks.hidden = links.length > 0;

    links.forEach((link, index) => {
        const button = document.createElement("button");
        button.className = "link-button";
        button.type = "button";
        button.dataset.index = String(index);

        const title = document.createElement("span");
        title.className = "link-title";
        title.textContent = link.title;

        const url = document.createElement("span");
        url.className = "link-url";
        url.textContent = link.url;

        button.append(title, url);
        linkList.append(button);
    });
}

function renderSettingsList() {
    settingsList.replaceChildren();
    emptySettings.hidden = links.length > 0;

    links.forEach((link, index) => {
        const row = document.createElement("div");
        row.className = "setting-row";

        const text = document.createElement("div");

        const title = document.createElement("span");
        title.className = "link-title";
        title.textContent = link.title;

        const url = document.createElement("span");
        url.className = "link-url";
        url.textContent = link.url;

        const actions = document.createElement("div");
        actions.className = "setting-actions";

        const upButton = createActionButton("↑", "Выше", "move-up", index === 0);
        const downButton = createActionButton("↓", "Ниже", "move-down", index === links.length - 1);
        const deleteButton = createActionButton("×", "Удалить", "delete", false, "danger");

        actions.append(upButton, downButton, deleteButton);
        text.append(title, url);
        row.append(text, actions);
        settingsList.append(row);
    });
}

function createActionButton(text, label, action, disabled, extraClass = "") {
    const button = document.createElement("button");
    button.className = `icon-button ${extraClass}`.trim();
    button.type = "button";
    button.textContent = text;
    button.title = label;
    button.ariaLabel = label;
    button.dataset.action = action;
    button.disabled = disabled;
    return button;
}

async function openLink(link) {
    const tabs = await extensionApi.tabs.query({ active: true, currentWindow: true });
    const activeTab = tabs[0];

    if (!activeTab?.id) {
        return;
    }

    const targetUrl = resolveUrl(link.url, activeTab.url);
    await extensionApi.tabs.update(activeTab.id, { url: targetUrl });
    window.close();
}

function resolveUrl(value, currentTabUrl) {
    const trimmedValue = value.trim();

    try {
        const currentUrl = currentTabUrl ? new URL(currentTabUrl) : null;

        if (trimmedValue.startsWith("/") && currentUrl) {
            return new URL(trimmedValue, currentUrl.origin).href;
        }

        return new URL(trimmedValue).href;
    } catch {
        return `https://${trimmedValue}`;
    }
}

function showView(viewName) {
    const showLinks = viewName === "links";
    linksView.classList.toggle("is-active", showLinks);
    settingsView.classList.toggle("is-active", !showLinks);

    tabs.forEach((tab) => {
        tab.classList.toggle("is-active", tab.dataset.view === viewName);
    });
}

tabs.forEach((tab) => {
    tab.addEventListener("click", () => showView(tab.dataset.view));
});

linkList.addEventListener("click", (event) => {
    const button = event.target.closest(".link-button");

    if (!button) {
        return;
    }

    const link = links[Number(button.dataset.index)];

    if (link) {
        openLink(link);
    }
});

settingsList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");

    if (!button) {
        return;
    }

    const row = button.closest(".setting-row");
    const index = Array.from(settingsList.children).indexOf(row);
    const action = button.dataset.action;

    if (action === "delete") {
        links.splice(index, 1);
    }

    if (action === "move-up" && index > 0) {
        [links[index - 1], links[index]] = [links[index], links[index - 1]];
    }

    if (action === "move-down" && index < links.length - 1) {
        [links[index], links[index + 1]] = [links[index + 1], links[index]];
    }

    saveLinks();
});

linkForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const title = titleInput.value.trim();
    const url = urlInput.value.trim();

    if (!title || !url) {
        return;
    }

    links.push({ title, url });
    titleInput.value = "";
    urlInput.value = "";
    titleInput.focus();
    saveLinks();
});

loadLinks();
