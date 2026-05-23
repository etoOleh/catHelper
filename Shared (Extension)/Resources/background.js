browser.action.onClicked.addListener((tab) => {
    if (!tab.id || !tab.url) return;

    const url = new URL(tab.url);
    const rootUrl = url.origin + "/";

    browser.tabs.update(tab.id, {
        url: rootUrl
    });

    // снимаем "active highlight"
    browser.action.setBadgeText({ text: "" });
});
