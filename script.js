// Ambil elemen screen
const startScreen = document.getElementById("screen-start");
const cameraScreen = document.getElementById("screen-camera");
const flash = document.getElementById("flash");
const reviewScreen = document.getElementById("screen-review");

// Tombol
const startBtn = document.getElementById("startBtn");
const sessionBtn = document.getElementById("sessionBtn");
const backToStartBtn = document.getElementById("backToStart");
const downloadBtn = document.getElementById("downloadphoto");

// Kamera + Canvas + Countdown
const video = document.getElementById("camera");
const canvas = document.getElementById("canvas");
const countdown = document.getElementById("countdown");

// Review UI
const photoList = document.getElementById("photoList");
const filterButtons = document.querySelectorAll(".filter-btn");

let photos = [];
let selectedImage = null;
let maxPhotos = 1;
let photoCounter = 0;

// Halaman Switch
function showPage(page) {
  document
    .querySelectorAll(".screen")
    .forEach((s) => s.classList.add("hidden"));
  page.classList.remove("hidden");
}

// Start
startBtn.addEventListener("click", () => {
  showPage(cameraScreen);
  startCamera();
});

// Start Kamera
async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    video.srcObject = stream;
    window.stream = stream;
  } catch (err) {
    alert("Izin kamera diperlukan!");
  }
}

// ================= COUNTDOWN 3x JEPRET =================
sessionBtn.addEventListener("click", () => {
  photos = [];
  photoCounter = 0;
  takeWithCountdown();
});

function takeWithCountdown() {
  let timer = 3;
  countdown.style.display = "block";

  const interval = setInterval(() => {
    countdown.textContent = timer;
    timer--;

    if (timer < 0) {
      clearInterval(interval);
      countdown.style.display = "none";
      capturePhoto();
    }
  }, 1000);
}

function triggerFlash() {
  flash.style.transition = "none";
  flash.style.opacity = "1";

  // paksa browser render
  flash.offsetHeight;

  flash.style.transition = "opacity 0.25s ease-out";
  flash.style.opacity = "0";
}

function capturePhoto() {
  triggerFlash();
  const flash = document.getElementById("flash");
  flash.style.opacity = 1;
  setTimeout(() => {
    flash.style.opacity = 0;
  }, 120);

  const ctx = canvas.getContext("2d");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  ctx.drawImage(video, 0, 0);

  photos.push(canvas.toDataURL("image/png"));
  photoCounter++;

  if (photoCounter < maxPhotos) {
    setTimeout(takeWithCountdown, 1200);
  } else {
    renderPhotos();
    showPage(reviewScreen);
  }
}

// ================= TAMPILKAN PREVIEW =================
function renderPhotos() {
  photoList.innerHTML = "";

  photos.forEach((src, index) => {
    const img = document.createElement("img");
    img.src = src;
    img.className = "preview-image";
    img.dataset.index = index;
    photoList.appendChild(img);

    img.addEventListener("click", () => {
      document
        .querySelectorAll(".preview-image")
        .forEach((i) => i.classList.remove("selected"));

      img.classList.add("selected");
      selectedImage = img;
    });
  });
}

// ================= FILTER FOTO =================
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    if (!selectedImage) {
      alert("Pilih dulu fotonya!");
      return;
    }
    selectedImage.style.filter = btn.getAttribute("data-filter");
  });
});

// ================= DOWNLOAD FOTO (FIXED) =================
downloadBtn.addEventListener("click", () => {
  if (!selectedImage) {
    alert("Pilih foto dulu ya!");
    return;
  }

  const ctx = canvas.getContext("2d");
  const img = new Image();
  img.src = selectedImage.src;

  img.onload = () => {
    canvas.width = img.width;
    canvas.height = img.height;

    // 🔥 Terapkan filter yang dipilih
    ctx.filter = selectedImage.style.filter || "none";

    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const link = document.createElement("a");
    link.download = "ciis-photobooth.png";
    link.href = canvas.toDataURL("image/png");
    link.click();

    // reset filter supaya tidak numpuk
    ctx.filter = "none";
  };
});

// ================= KEMBALI KE AWAL =================
backToStartBtn.addEventListener("click", () => {
  showPage(startScreen);
  photos = [];
  selectedImage = null;
  photoList.innerHTML = "";

  if (window.stream) {
    window.stream.getTracks().forEach((t) => t.stop());
  }
});
