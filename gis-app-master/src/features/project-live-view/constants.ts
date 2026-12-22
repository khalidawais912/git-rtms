export const TREND_LINES = [
  { key: "planned", label: "Planned Physical Progress", color: "#008FFB" },
  { key: "achieved", label: "Achieved Physical Progress", color: "#00E396" },
  { key: "financial", label: "Financial Progress", color: "#FEB019" },
] as const;

export const FINANCE_COLORS = ["#074F83", "#0C8CE9", "#36F097", "#f0f036"];

export const PC1_COLORS = { revenue: "#FEB019", capital: "#37B5EF" };

export const STRIP_SIZE = 3;

export const PHOTO_PREVIEW = 4;

export const DISTRICT_COORDINATES: Record<string, [number, number]> = {
  Lahore: [31.5204, 74.3587],
  Sargodha: [32.0836, 72.6711],
  Murree: [33.907, 73.3943],
  Bahawalpur: [29.3956, 71.6836],
  Jhelum: [32.9405, 73.7276],
  "Dera Ghazi Khan": [30.0459, 70.6403],
  Rawalpindi: [33.5651, 73.0169],
  Okara: [30.8138, 73.4534],
  Layyah: [30.9693, 70.9428],
  Pakpattan: [30.3438, 73.3894],
  Rajanpur: [29.1044, 70.3301],
  Muzaffargarh: [30.0736, 71.1805],
  "Kot Addu": [30.4691, 70.9669],
  Chakwal: [32.9328, 72.8630],
  Vehari: [30.0442, 72.3441],
  Bahawalnagar: [29.9987, 73.2536],
  Lodhran: [29.5339, 71.6324],
  Attock: [33.7660, 72.3609],
  Sheikhupura: [31.7131, 73.9783],
  Faisalabad: [31.4504, 73.1350],
  Sahiwal: [30.6682, 73.1114],
  Jhang: [31.2681, 72.3181],
  "Rahim Yar Khan": [28.4202, 70.2952],
  Multan: [30.1575, 71.5249],
  Gujranwala: [32.1877, 74.1945],
  Gujrat: [32.5731, 74.0789],
  Sialkot: [32.4945, 74.5229],
  Kasur: [31.1187, 74.4507],
  Narowal: [32.1014, 74.8730],
  "Mandi Bahauddin": [32.5862, 73.4917],
  Hafizabad: [32.0712, 73.6880],
  Chiniot: [31.7200, 72.9789],
  "Toba Tek Singh": [30.9709, 72.4827],
  Khanewal: [30.3017, 71.9321],
  Khushab: [32.2955, 72.3489],
  Mianwali: [32.5839, 71.5370],
  Bhakkar: [31.6333, 71.0667],
  Nankana: [31.4492, 73.7124],
  Talagang: [32.9289, 72.4167],
  Taunsa: [30.7046, 70.6505],
  Wazirabad: [32.4430, 74.1200],
};

export const CHART_POPUP_DELAY_MS = 650;
export const CHART_ANIMATION_MS = 900;
