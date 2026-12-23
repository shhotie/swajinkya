/* ============================
   SHUBH VIVAH - CUSTOM JS
   ============================ */

/* ---------------- 1. COUNTDOWN TIMER ---------------- */
const muhuratDate = new Date("February 10, 2027 19:05:00").getTime();

function updateCountdown() {
    const now = new Date().getTime();
    const distance = muhuratDate - now;

    if (distance < 0) {
        document.getElementById("days").innerText = "00";
        document.getElementById("hours").innerText = "00";
        document.getElementById("minutes").innerText = "00";
        document.getElementById("seconds").innerText = "00";
        return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    document.getElementById("days").innerText = days < 10 ? '0' + days : days;
    document.getElementById("hours").innerText = hours < 10 ? '0' + hours : hours;
    document.getElementById("minutes").innerText = minutes < 10 ? '0' + minutes : minutes;
    document.getElementById("seconds").innerText = seconds < 10 ? '0' + seconds : seconds;
}
setInterval(updateCountdown, 1000);
updateCountdown();


/* ---------------- 2. PETAL ANIMATION ---------------- */
const canvas = document.getElementById('petalCanvas');
const ctx = canvas.getContext('2d');
let animationActive = true;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const petals = [];
const petalCount = 30;
const petalColors = ['#FF9933', '#FFD700', '#800020', '#FF7722', '#F3D5D5'];

class IndianPetal {
    constructor() { this.reset(); }
    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * -canvas.height;
        this.size = Math.random() * 9 + 5;
        this.speedY = Math.random() * 1.2 + 0.6;
        this.speedX = Math.random() * 0.6 - 0.3;
        this.opacity = Math.random() * 0.6 + 0.4;
        this.color = petalColors[Math.floor(Math.random() * petalColors.length)];
        this.rotation = Math.random() * 360;
        this.rotSpeed = Math.random() * 1.5 - 0.75;
    }
    update() {
        this.y += this.speedY;
        this.x += this.speedX;
        this.rotation += this.rotSpeed;
        if (this.y > canvas.height) this.reset();
    }
    draw() {
        if (!animationActive) return;
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate((this.rotation * Math.PI) / 180);
        ctx.beginPath();
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.opacity;
        ctx.ellipse(0, 0, this.size, this.size / 1.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}
for (let i = 0; i < petalCount; i++) petals.push(new IndianPetal());

function animatePetals() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    petals.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animatePetals);
}
animatePetals();

function togglePetals() {
    animationActive = !animationActive;
    const icon = document.getElementById('petalIcon');
    icon.className = animationActive ? "fa-solid fa-spa text-lg" : "fa-solid fa-circle-xmark text-lg";
}


/* ---------------- 3. FULL SONG + SHEHNAI FALLBACK ---------------- */
const bgMusic = document.getElementById('bgMusic');
let isPlaying = false;
let usingSynth = false;
let audioCtx = null;
let audioTimer = null;

// Set a comfortable default volume
if (bgMusic) bgMusic.volume = 0.6;

function setMusicUI(playing) {
    const icon = document.getElementById('musicIcon');
    const status = document.getElementById('musicStatus');

    if (playing) {
        icon.className = 'fa-solid fa-volume-high text-xl';
        status.innerText = usingSynth ? 'Playing Shehnai Melody' : 'Playing Wedding Song';
        status.classList.remove('opacity-0');
    } else {
        icon.className = 'fa-solid fa-compact-disc text-xl animate-spin-slow';
        status.innerText = 'Music Paused';
        setTimeout(() => status.classList.add('opacity-0'), 2000);
    }
}

function toggleAudio() {
    if (!isPlaying) playMusic();
    else pauseMusic();
}

function playMusic() {
    if (usingSynth) {
        startShehnaiMelody();
        isPlaying = true;
        setMusicUI(true);
        return;
    }
    if (!bgMusic) { fallbackToSynth(); return; }

    // Attempt to play the mp3; if it fails (missing file / autoplay blocked), fallback to synth
    bgMusic.play().then(() => {
        isPlaying = true;
        setMusicUI(true);
    }).catch(() => fallbackToSynth());
}

function fallbackToSynth() {
    usingSynth = true;
    startShehnaiMelody();
    isPlaying = true;
    setMusicUI(true);
}

function pauseMusic() {
    if (usingSynth) stopShehnaiMelody();
    else if (bgMusic) bgMusic.pause();
    isPlaying = false;
    setMusicUI(false);
}

/* Shehnai synth (fallback if mp3 not loaded) */
function startShehnaiMelody() {
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();

        // Indian Classical Raga Bhairavi tone frequencies
        const notes = [293.66, 329.63, 369.99, 392.00, 440.00, 493.88, 554.37];
        let step = 0;

        audioTimer = setInterval(() => {
            if (!isPlaying) return;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();

            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(notes[step % notes.length], audioCtx.currentTime);

            gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.8);

            osc.connect(gain);
            gain.connect(audioCtx.destination);

            osc.start();
            osc.stop(audioCtx.currentTime + 0.8);
            step++;
        }, 400);
    } catch (e) {
        console.log('Audio context error:', e);
    }
}

function stopShehnaiMelody() {
    if (audioTimer) { clearInterval(audioTimer); audioTimer = null; }
}


/* ---------------- 4. RSVP & BLESSINGS ---------------- */
const defaultBlessings = [
    { name: "Pandit Dwivedi & Family", status: "Joyfully Attending", guests: "4 Members", wish: "सदा सुहागिन रहो! May Lord Shiva & Parvati bless the couple with lifelong happiness and prosperity." },
    { name: "Sunil & Rashmi Agarwal", status: "Joyfully Attending", guests: "2 Members", wish: "Heartiest congratulations to both Sharma & Verma families on this divine occasion!" }
];

function getStoredBlessings() {
    const saved = localStorage.getItem('hindu_wedding_blessings');
    return saved ? JSON.parse(saved) : defaultBlessings;
}

function renderBlessingsList() {
    const list = getStoredBlessings();
    const container = document.getElementById('guestListContainer');
    const badge = document.getElementById('guestCountBadge');

    badge.innerText = `${list.length} Blessing${list.length !== 1 ? 's' : ''}`;

    container.innerHTML = list.map(item => `
        <div class="p-4 rounded-2xl border border-amber-200 bg-amber-50/50 text-xs font-sans">
            <div class="flex justify-between items-start mb-1">
                <strong class="font-cinzel text-sm text-royalCrimson font-bold">${escapeHtml(item.name)}</strong>
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${item.status.includes('Attending') ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}">
                    ${escapeHtml(item.status)} (${escapeHtml(item.guests)})
                </span>
            </div>
            ${item.wish ? `<p class="text-gray-700 italic font-serif text-sm mt-1">"${escapeHtml(item.wish)}"</p>` : ''}
        </div>
    `).join('');
}

function handleRSVP(event) {
    event.preventDefault();
    const name = document.getElementById('guestName').value.trim();
    const phone = document.getElementById('guestPhone').value.trim();
    const status = document.getElementById('attendanceStatus').value;
    const plusOne = document.getElementById('plusOne').value;
    const wish = document.getElementById('guestMessage').value.trim();

    if (!name || !phone) return;

    const newEntry = { name, status, guests: plusOne, wish };
    const currentList = getStoredBlessings();
    currentList.unshift(newEntry);

    localStorage.setItem('hindu_wedding_blessings', JSON.stringify(currentList));
    renderBlessingsList();

    document.getElementById('rsvpForm').reset();

    const modalMsg = document.getElementById('rsvpModalMessage');
    modalMsg.innerText = status.includes("Attending")
        ? `Dhanyawad ${name}! We eagerly await your auspicious presence at Jaipur!`
        : `Thank you for your blessings, ${name}. You will be fondly missed.`;

    showModal('rsvpModal');
}

function closeRsvpModal() { hideModal('rsvpModal'); }


/* ---------------- 5. MODALS ---------------- */
function showModal(id) {
    const el = document.getElementById(id);
    el.classList.remove('hidden');
    el.classList.add('flex');
}
function hideModal(id) {
    const el = document.getElementById(id);
    el.classList.add('hidden');
    el.classList.remove('flex');
}

function downloadInvitationCard() { showModal('invitationCardModal'); }
function closeInvitationModal() { hideModal('invitationCardModal'); }


/* ---------------- 6. UTIL ---------------- */
function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, m => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
    }[m]));
}


/* ---------------- 7. INIT ---------------- */
window.addEventListener('load', () => {
    renderBlessingsList();

    // If the audio file fails to load entirely, auto-switch to synth mode
    if (bgMusic) {
        bgMusic.addEventListener('error', () => {
            console.warn('Wedding song not found — using Shehnai synth fallback.');
            usingSynth = true;
        });
    }
});