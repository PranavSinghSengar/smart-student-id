const MODELS = "https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.13/model/";
const KEY = "smartStudents";
const LIMIT = 0.5; // face match: kam number = zyada strict
const $ = id => document.getElementById(id);
const msg = t => $("msg").textContent = t;
let current = null;

const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const save = list => localStorage.setItem(KEY, JSON.stringify(list));

async function hash(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

async function init() {
  try {
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODELS),
      faceapi.nets.faceLandmark68Net.loadFromUri(MODELS),
      faceapi.nets.faceRecognitionNet.loadFromUri(MODELS)
    ]);
    $("passBtn").disabled = false;
    $("video").srcObject = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
    $("regBtn").disabled = $("faceBtn").disabled = false;
    msg("Ready. Camera ki taraf dekhein.");
  } catch (e) {
    $("passBtn").disabled = false;
    msg("Camera ya AI model load nahi hua. Camera permission aur internet check karein.");
  }
}

async function scan() {
  msg("Face scan ho raha hai...");
  const found = await faceapi
    .detectAllFaces($("video"), new faceapi.TinyFaceDetectorOptions())
    .withFaceLandmarks().withFaceDescriptors();
  if (found.length !== 1) {
    msg("Camera me sirf ek face saaf dikhna chahiye.");
    return null;
  }
  return found[0].descriptor;
}

function match(face) {
  let best = null, dist = LIMIT;
  for (const s of load()) {
    const d = faceapi.euclideanDistance(face, s.face);
    if (d < dist) { best = s; dist = d; }
  }
  return best;
}

function newId(course, list) {
  const year = new Date().getFullYear();
  const next = list.reduce((m, s) => Math.max(m, Number(s.id.split("-")[3])), 0) + 1;
  return `STU-${year}-${course}-${String(next).padStart(4, "0")}`;
}

function photo() {
  const v = $("video"), c = document.createElement("canvas");
  c.width = 240; c.height = 300;
  const h = v.videoHeight, w = h * 0.8;
  c.getContext("2d").drawImage(v, (v.videoWidth - w) / 2, 0, w, h, 0, 0, 240, 300);
  return c.toDataURL("image/jpeg", 0.8);
}

$("regBtn").onclick = async () => {
  const name = $("name").value.trim(), pass = $("pass").value;
  if (!name || pass.length < 6) return msg("Naam aur 6+ characters ka password daalein.");
  $("regBtn").disabled = true;
  try {
    const face = await scan();
    if (!face) return;
    if (match(face)) return msg("Ye face pehle se registered hai. Face se login karein.");
    const list = load();
    const course = $("course").value;
    const id = newId(course, list);
    const salt = crypto.randomUUID();
    const student = { id, name, course, salt, pass: await hash(salt + pass), face: Array.from(face), photo: photo() };
    save([...list, student]);
    show(student, "Registration ho gaya. Aapki ID: " + id);
  } catch (e) {
    msg("Save nahi hua. Browser storage check karein.");
  } finally {
    $("regBtn").disabled = false;
  }
};

$("faceBtn").onclick = async () => {
  const face = await scan();
  if (!face) return;
  const s = match(face);
  s ? show(s, "Welcome " + s.name) : msg("Face match nahi hua. Pehle register karein.");
};

$("passBtn").onclick = async () => {
  const s = load().find(x => x.id === $("sid").value.trim().toUpperCase());
  if (s && s.pass === await hash(s.salt + $("pass").value)) show(s, "Welcome " + s.name);
  else msg("Student ID ya password galat hai.");
};

function show(s, text) {
  current = s;
  $("auth").hidden = true;
  $("dash").hidden = false;
  $("pass").value = "";
  msg(text);
  const g = $("card").getContext("2d");
  g.fillStyle = "#fff"; g.fillRect(0, 0, 640, 400);
  g.fillStyle = "#14213d"; g.fillRect(0, 0, 640, 80);
  g.fillStyle = "#f2b705"; g.fillRect(0, 80, 640, 8);
  g.fillStyle = "#fff"; g.font = "bold 32px sans-serif";
  g.fillText("STUDENT ID CARD", 30, 52);
  g.fillStyle = "#14213d";
  [["Name", s.name], ["Student ID", s.id], ["Course", s.course]].forEach(([k, v], i) => {
    g.font = "18px sans-serif"; g.fillText(k, 250, 135 + i * 75);
    g.font = "bold 28px sans-serif"; g.fillText(v, 250, 168 + i * 75, 360);
  });
  const img = new Image();
  img.onload = () => g.drawImage(img, 30, 115, 190, 238);
  img.src = s.photo;
}

$("dl").onclick = () => {
  const a = document.createElement("a");
  a.href = $("card").toDataURL("image/png");
  a.download = current.id + ".png";
  a.click();
};

$("logout").onclick = () => {
  current = null;
  $("dash").hidden = true;
  $("auth").hidden = false;
  msg("Logout ho gaya.");
};

$("del").onclick = () => {
  if (!confirm("Account delete karna hai?")) return;
  save(load().filter(s => s.id !== current.id));
  $("logout").onclick();
  msg("Account delete ho gaya.");
};

init();
