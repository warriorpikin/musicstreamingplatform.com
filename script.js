// Fetch Jamendo tracks in batches of 100 until no results are returned
async function fetchJamendoBatches(clientId) {
	let offset = 0;
	let batchNum = 1;
	while (true) {
		const url = `https://api.jamendo.com/v3.0/tracks/?client_id=${clientId}&format=json&limit=100&offset=${offset}`;
		try {
			const response = await fetch(url);
			const data = await response.json();
			const results = data.results || [];
			console.log(`Batch ${batchNum}: ${results.length} tracks`);
			if (results.length === 0) break;
			offset += 100;
			batchNum++;
		} catch (err) {
			console.error('Error fetching batch:', err);
			break;
		}
	}
}
// Demo music API (replace with real API if available)
 const API_URL = 'https://api.jamendo.com/v3.0/tracks/?client_id=95e05df9&format=json&limit=100&order=popularity_total';

let musicData = [];
let filteredMusic = [];

const musicList = document.getElementById('musicList');
const searchBar = document.getElementById('searchBar');
const overlay = document.getElementById('musicOverlay');
const overlayIcon = document.getElementById('overlayIcon');
const closeOverlay = document.getElementById('closeOverlay');
const overlayImg = document.getElementById('overlayImg');
const overlayTitle = document.getElementById('overlayTitle');
const overlayArtist = document.getElementById('overlayArtist');
const overlayAudio = document.getElementById('overlayAudio');

// Fetch music from API
async function fetchMusic() {
	try {
		  const response = await fetch(API_URL);
        const data = await response.json();
        // Jamendo API format: tracks: [{ name, artist_name, album_image, audio }]
        musicData = (data.results || []).filter(track => track.audio && track.album_image).map(track => ({
            title: track.name,
            artist: track.artist_name,
            image: track.album_image,
            audio: track.audio
}));
		
		filteredMusic = musicData;
		renderMusicList();
	} catch (err) {
		// Fallback demo data
		musicData = [
			{
				title: 'Demo Song',
				artist: 'Demo Artist',
				image: 'https://via.placeholder.com/500x500?text=Demo+Cover',
				audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
			},
			{
				title: 'Another Song',
				artist: 'Another Artist',
				image: 'https://via.placeholder.com/500x500?text=Another+Cover',
				audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'
			}
		];
		filteredMusic = musicData;
		renderMusicList();
	}
}

function renderMusicList() {
	musicList.innerHTML = '';
	filteredMusic.forEach((music, idx) => {
		const card = document.createElement('div');
		card.className = 'music-card';
		card.innerHTML = `
			<img src="${music.image}" alt="${music.title}" class="music-img">
			<div class="music-title">${music.title}</div>
			<div class="music-artist">${music.artist}</div>
			<audio src="${music.audio}" class="music-audio" style="display:none;"></audio>
		`;
		const audio = card.querySelector('audio');
		card.onclick = () => {
			// Show audio control only when card is clicked
			audio.style.display = 'block';
			audio.play(); // Play music immediately
			showOverlay(idx);
		};
		// Ensure only one audio plays at a time
		audio.addEventListener('play', () => {
			document.querySelectorAll('.music-audio').forEach(a => {
				if (a !== audio) a.pause();
			});
			overlayAudio.pause();
		});
		musicList.appendChild(card);
	});
}

searchBar.addEventListener('input', function() {
	const query = this.value.toLowerCase();
	filteredMusic = musicData.filter(music =>
		music.title.toLowerCase().includes(query) ||
		music.artist.toLowerCase().includes(query)
	);
	renderMusicList();
});

function showOverlay(idx) {
	const music = filteredMusic[idx];
	overlayImg.src = music.image;
	overlayTitle.textContent = music.title;
	overlayArtist.textContent = music.artist;
	overlayAudio.src = music.audio;
	overlay.classList.remove('hidden');
	overlayIcon.classList.add('hidden');
		// Pause all music list audio when overlay opens
		document.querySelectorAll('.music-audio').forEach(a => a.pause());
}

closeOverlay.addEventListener('click', () => {
	overlay.classList.add('hidden');
	overlayIcon.classList.remove('hidden');
});

overlayIcon.addEventListener('click', () => {
	overlay.classList.remove('hidden');
	overlayIcon.classList.add('hidden');
	// Ensure only one audio plays at a time (overlay)
	overlayAudio.addEventListener('play', () => {
		document.querySelectorAll('.music-audio').forEach(a => a.pause());
	});
});

// Hide overlay icon initially
overlayIcon.classList.add('hidden');

// Initial fetch
fetchMusic();
