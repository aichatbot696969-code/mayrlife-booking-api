import express from "express";
import cors from "cors";

const app = express();
app.use(cors());

// --- Mapping IDs ---
const programMap = {
  "classic": 13,
  "10y-special": 62,
  "optimal-weight": 18,
  "longevity": 59,
  "active-detox": 16,
  "stress-control": 17,
  "diabetes": 14,
  "anti-inflammation": 54,
  "leaders-excellence": 56,
};

const roomMap = {
  "comfort-bergblick": 17,
  "comfort-seeblick": 18,
  "comfort-seitlich-seeblick": 19,
  "deluxe-bergblick": 20,
  "deluxe-seeblick": 21,
  "deluxe-seitlich-seeblick": 22,
  "junior-suite-bergblick": 23,
  "junior-suite-seeblick": 24,
  "junior-suite-smart": 25,
  "penthouse-seeblick": 26,
  "park-residence-120": 27,
  "park-residence-160": 28,
  "park-residence-single": 29,
};

// --- Main route ---
app.get("/prefill", (req, res) => {
  const { lang = "de", arrival, departure, adults = 1, program, room } = req.query;

  // Check required parameters
  if (!arrival || !departure || !program || !room) {
    return res.status(400).send("❌ Missing required parameters: arrival, departure, program, room.");
  }

  const programId = programMap[program.toLowerCase()];
  const roomId = roomMap[room.toLowerCase()];

  if (!programId || !roomId) {
    return res.status(400).send("❌ Invalid program or room name. Please check spelling.");
  }

  // Build final MAYRLIFE URL
  const url = `https://booking.mayrlife.com/websLINE-ABM/Homepage/Booking/Index/${lang}?Hotel=MLA&Paket=${programId}&RoomCategoryId=${roomId}&Anreise=${arrival}&Abreise=${departure}&Erwachsene=${adults}&Kinder=0`;

  console.log("🔗 Redirecting to:", url);

  // Redirect user
  return res.redirect(url);
});

// --- Server start ---
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ MAYRLIFE API live on port ${PORT}`));