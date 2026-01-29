const button = document.getElementById("searchBtn");
const input = document.getElementById("username");
const statusText = document.getElementById("status");
const reposDiv = document.getElementById("repos");
const profileDiv = document.getElementById("profile");

async function getUserProfile(username) {
  const res = await fetch(`https://api.github.com/users/${username}`);

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || "User not found");
  }

  return res.json();
}

async function getAllRepos(username) {
  let page = 1;
  let allRepos = [];

  while (true) {
    statusText.textContent = `Loading repositories (page ${page})...`;

    const res = await fetch(
      `https://api.github.com/users/${username}/repos?per_page=5&page=${page}`,
    );

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || "User not found");
    }

    const data = await res.json();
    if (data.length === 0) break;

    allRepos.push(...data);
    page++;
  }

  return allRepos;
}

function renderProfile(user) {
  profileDiv.innerHTML = `
    <div class="profile">
      <img src="${user.avatar_url}" alt="${user.login}" />
      <div>
        <h2>${user.name || user.login}</h2>
        <p>${user.bio || "No bio available"}</p>
        <small>
          ${user.followers} followers • ${user.following} following • ${user.public_repos} repos
        </small>
      </div>
    </div>
  `;
}

function renderRepos(repos) {
  reposDiv.innerHTML = "";

  repos.forEach((repo) => {
    const div = document.createElement("div");
    div.className = "repo";

    div.innerHTML = `
      <a href="${repo.html_url}" target="_blank">${repo.name}</a>
      <p>${repo.description || "No description"}</p>
      <small>
        ⭐ ${repo.stargazers_count}
        ${repo.language ? `• ${repo.language}` : ""}
      </small>
    `;

    reposDiv.appendChild(div);
  });
}

input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") button.click();
});

button.addEventListener("click", async () => {
  const username = input.value.trim();
  if (!username) return;

  button.disabled = true;
  button.textContent = "Loading...";
  statusText.textContent = "Loading profile...";
  reposDiv.innerHTML = "";
  profileDiv.innerHTML = "";

  try {
    const user = await getUserProfile(username);
    renderProfile(user);

    const repos = await getAllRepos(username);

    if (repos.length === 0) {
      statusText.textContent = "User found, but no public repos 😶";
      return;
    }

    repos.sort((a, b) => b.stargazers_count - a.stargazers_count);

    statusText.textContent = `Found ${repos.length} repositories`;
    renderRepos(repos);
  } catch (err) {
    statusText.textContent = err.message;
  } finally {
    button.disabled = false;
    button.textContent = "Search";
  }
});
