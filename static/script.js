const description = document.querySelector("#description > #full");
const summary = document.querySelector("#description > #summary");

function showDescription() {
	summary.classList.toggle("hidden");
	description.classList.toggle("hidden");
}

description &&
	[description, summary].forEach(
		(item) => (item.onclick = showDescription)
	);

const SONG_HISTORY_KEY = "dumb.songHistory";
const SONG_HISTORY_LIMIT = 20;

recordCurrentSong();
renderSongHistory();

function loadSongHistory() {
	try {
		const history = JSON.parse(
			window.localStorage.getItem(SONG_HISTORY_KEY) || "[]"
		);

		if (!Array.isArray(history)) {
			return [];
		}

		return history.filter((song) => {
			return (
				song &&
				typeof song.title === "string" &&
				typeof song.artist === "string" &&
				typeof song.path === "string" &&
				song.path.startsWith("/")
			);
		});
	} catch {
		return [];
	}
}

function saveSongHistory(history) {
	try {
		window.localStorage.setItem(
			SONG_HISTORY_KEY,
			JSON.stringify(history.slice(0, SONG_HISTORY_LIMIT))
		);
	} catch {
		return;
	}
}

function recordCurrentSong() {
	const songNode = document.querySelector("[data-song-history='true']");
	if (!songNode) {
		return;
	}

	const song = {
		title: songNode.dataset.songTitle,
		artist: songNode.dataset.songArtist,
		image: songNode.dataset.songImage,
		path: window.location.pathname,
	};

	if (!song.title || !song.artist || !song.path) {
		return;
	}

	const history = loadSongHistory().filter(
		(item) => item.path !== song.path
	);
	saveSongHistory([song, ...history]);
}

function removeSongHistoryItem(path) {
	saveSongHistory(loadSongHistory().filter((song) => song.path !== path));
	renderSongHistory();
}

function renderSongHistory() {
	const historyNode = document.getElementById("song-history");
	const itemsNode = document.getElementById("song-history-items");
	if (!historyNode || !itemsNode) {
		return;
	}

	const history = loadSongHistory();
	itemsNode.replaceChildren();

	if (history.length === 0) {
		historyNode.classList.add("hidden");
		return;
	}

	historyNode.classList.remove("hidden");

	history.forEach((song) => {
		const item = document.createElement("div");
		item.className = "song-history-item";

		const link = document.createElement("a");
		link.className = "song-history-link";
		link.href = song.path;

		const image = document.createElement("img");
		image.src = song.image || "";
		image.alt = "Song image";

		const details = document.createElement("div");
		const artist = document.createElement("span");
		artist.textContent = song.artist;

		const title = document.createElement("h3");
		title.textContent = song.title;

		details.append(artist, title);
		link.append(image, details);

		const remove = document.createElement("button");
		remove.type = "button";
		remove.textContent = "Remove";
		remove.setAttribute(
			"aria-label",
			`Remove ${song.title} from history`
		);
		remove.addEventListener("click", () =>
			removeSongHistoryItem(song.path)
		);

		item.append(link, remove);
		itemsNode.append(item);
	});
}

window.addEventListener("load", () => {
	const geniusURL =
		"https://genius.com" +
		document.location.pathname +
		document.location.search;
	document.getElementById("goto-genius").setAttribute("href", geniusURL);
	document.querySelectorAll("#lyrics a").forEach((item) => {
		item.addEventListener("click", getAnnotation);
	});

	const linkedAnnotationId = window.location.pathname.match(
		new RegExp("/(\\d+)")
	)?.[1];
	if (linkedAnnotationId) {
		const target = document.querySelector(
			`a[href^="/${linkedAnnotationId}"][class^="ReferentFragmentdesktop__ClickTarget"] > span`
		);
		target?.click();
		target?.scrollIntoView();
	}
});

function getAnnotation(e) {
	e.preventDefault();
	//document.querySelector('.annotation')?.remove()
	const unreviewedAnnotation =
		'<p id="unreviewed-annotation">This annotation is unreviewed</p>';
	const link = e.currentTarget;
	const uri = link.getAttribute("href");
	const presentAnnotation =
		link.nextElementSibling.matches(".annotation") &&
		link.nextElementSibling;
	if (presentAnnotation) {
		presentAnnotation.remove();
		return;
	}

	xhr = new XMLHttpRequest();
	xhr.open("GET", uri + "/annotations");
	xhr.send();
	xhr.onreadystatechange = function () {
		if (this.readyState == 4 && this.status == 200) {
			const parsedReponse = JSON.parse(this.responseText);
			const annotationDiv = document.createElement("div");
			annotationDiv.innerHTML = parsedReponse.body.html;
			annotationDiv.id = uri;
			annotationDiv.className = "annotation";

			if (parsedReponse.state !== "accepted") {
				annotationDiv.insertAdjacentHTML(
					"afterbegin",
					unreviewedAnnotation
				);
			}

			if (!link.nextElementSibling.matches(".annotation")) {
				link.insertAdjacentElement(
					"afterend",
					annotationDiv
				);
			}
		}
	};
}

window._currentTheme = localStorage.getItem("_theme") || (window.matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light");
setTheme(window._currentTheme);

const themeChooser = document.getElementById("choose-theme");
themeChooser.addEventListener("click", function () {
	if (window._currentTheme === "dark") {
		setTheme("light");
	} else {
		setTheme("dark");
	}
});

function setTheme(theme) {
	const toggler = document.getElementById(
		"ic_fluent_dark_theme_24_regular"
	);
	switch (theme) {
		case "dark":
			toggler.setAttribute("fill", "#fff");
			localStorage.setItem("_theme", "dark");
			document.body.classList.add("dark");
			window._currentTheme = "dark";
			return;
		case "light":
			toggler.setAttribute("fill", "#181d31");
			localStorage.setItem("_theme", "light");
			document.body.classList.remove("dark");
			window._currentTheme = "light";
			return;
	}
}
