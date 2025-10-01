(async function() {
  // KEYWORDS: Add or edit as needed.
  const keywords = [
    "mac", "macos", "ios", "objective", "swift", "xcode", "resume", "github.io", "cv", "homebrew"
  ];
  const keywordLimit = 5;

  // Regex escape function
  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // Get username/org from URL
  const matches = window.location.pathname.match(/^\/([^\/]+)/);
  if (!matches) {
    alert("Could not determine GitHub username/org!");
    return;
  }
  const username = matches[1];
  
  let page = 1;
  let keepGoing = true;
  let allRepos = [];
  const maxPages = 100; // Safety

  // Helper: fetch a repositories page and parse
  async function fetchReposPage(pageNum) {
    let url = `https://github.com/${username}?tab=repositories&page=${pageNum}`;
    const resp = await fetch(url, {credentials: "include"});
    const html = await resp.text();
    const dom = new DOMParser().parseFromString(html, 'text/html');
    const repoNodes = dom.querySelectorAll('li[itemprop="owns"]');

    let repos = [];
    repoNodes.forEach(li => {
      const link = li.querySelector('a[itemprop="name codeRepository"]');
      const name = link?.textContent.trim() || '';
      const url = link ? (new URL(link.getAttribute('href'), location.origin).href) : '';
      const desc = li.querySelector('p[itemprop="description"]')?.textContent.trim() || '';
      const lang = li.querySelector('[itemprop="programmingLanguage"]')?.textContent.trim() || '';
      repos.push({name, desc, lang, url});
    });

    // Check if there's a next page
    const hasNext = dom.querySelector('.paginate-container a.next_page:not(.disabled)');
    return {repos, hasNext};
  }

  // Crawl all repo pages
  for (let pageNum=1; keepGoing && pageNum<=maxPages; pageNum++) {
    const {repos, hasNext} = await fetchReposPage(pageNum);
    allRepos = allRepos.concat(repos);
    keepGoing = hasNext && repos.length > 0;
    if (!keepGoing) break;
    // Gentle pacing for rate limits
    await new Promise(r=>setTimeout(r, 300));
  }

  let openedUrls = new Set();
  let matchesToOpen = [];

  keywords.forEach(keyword => {
    let count = 0;
    // Improved boundary-matching regex: not adjacent to letter/number
    let regexStr = `(^|[^a-zA-Z0-9])${escapeRegex(keyword)}([^a-zA-Z0-9]|$)`;
    let regex = new RegExp(regexStr, 'i');
    for (let repo of allRepos) {
      if (count >= keywordLimit) break;
      // Include language in search string:
      let text = (repo.name + ' ' + repo.desc + ' ' + repo.lang);
      if (regex.test(text) && !openedUrls.has(repo.url)) {
        matchesToOpen.push(repo.url);
        openedUrls.add(repo.url);
        count++;
      }
    }
  });

  if (matchesToOpen.length === 0) {
    alert("No repositories matched the keywords.");
  } else {
    matchesToOpen.forEach(url => window.open(url, '_blank'));
  }
})();