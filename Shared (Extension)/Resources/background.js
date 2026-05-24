const extensionApi = globalThis.browser ?? globalThis.chrome;

extensionApi.action.onClicked.addListener((tab) => {
    if (!tab.id || !tab.url) return;

    const url = new URL(tab.url);
    const rootUrl = url.origin + "/";

    extensionApi.tabs.update(tab.id, {
        url: rootUrl
    });

    // снимаем "active highlight"
    extensionApi.action.setBadgeText({ text: "" });
});
