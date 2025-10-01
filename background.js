const keywords = [
  "mac", "macos", "ios", "objective", "swift", "xcode", "resume", "github.io", "cv"
];

function uniqueReposByUrl(repos) {
  // Returns array of repos with unique URLs
  const seen = new Set();
  return repos.filter(repo => {
    if (seen.has(repo.url)) return false;
    seen.add(repo.url);
    return true;
  });
}

chrome.action.onClicked.addListener(async (tab) => {
  // Only run on GitHub Repo tab
  if (!/github\.com\/[^\/]+(\?tab=repositories|\/\?tab=repositories)/.test(tab.url)) {
    chrome.scripting.executeScript({
      target: {tabId: tab.id},
      func: () => alert('Please go to a GitHub profile Repositories page!')
    });
    return;
  }

  chrome.scripting.executeScript({
    target: {tabId: tab.id},
    files: ["content.js"]
  });
});