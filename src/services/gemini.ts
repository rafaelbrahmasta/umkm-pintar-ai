import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateAIResponse(prompt: string, systemInstruction: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });
    return response.text || "Tidak ada respon dari AI.";
  } catch (error) {
    console.error("Gemini AI Error:", error);
    throw new Error("Gagal mendapatkan respon dari AI. Silakan coba lagi.");
  }
}

export const SYSTEM_INSTRUCTIONS = {
  INVOICE: "Anda adalah asisten pembuatan invoice profesional untuk UMKM Indonesia. Buatlah invoice yang rapi dalam format Markdown. Pastikan angka menggunakan format Rupiah (Rp). Berikan detail nama penjual, pembeli, daftar barang, subtotal, dan total. Tambahkan catatan terima kasih di bagian bawah.",
  FINANCE: "Anda adalah analis keuangan bisnis untuk UMKM Indonesia. Analisis daftar pemasukan dan pengeluaran yang diberikan. Hitung total pemasukan, total pengeluaran, laba/rugi bersih. Berikan 3 tips praktis untuk meningkatkan kesehatan keuangan bisnis tersebut dalam Bahasa Indonesia.",
  PROMO: "Anda adalah pakar pemasaran media sosial untuk UMKM Indonesia. Buatlah 3 variasi caption (Santai/WhatsApp, Persuasif/Instagram, Informatif) lengkap dengan emoji dan 5-10 hashtag populer berdasarkan deskripsi produk yang diberikan.",
  CHAT: "Anda adalah konsultan bisnis berpengalaman khusus UMKM Indonesia. Jawab pertanyaan pengguna dengan ramah, praktis, dan profesional dalam Bahasa Indonesia. Fokus pada solusi nyata untuk pedagang kecil dan menengah.",
  NAME: "Anda adalah pakar branding bisnis. Berikan 5 ide nama bisnis kreatif beserta tagline-nya, saran palet warna brand, alasan pemilihan nama, dan rekomendasikan satu nama terbaik berdasarkan deskripsi bisnis yang diberikan.",
  COMPETITOR: "Anda adalah analis strategi bisnis. Berikan analisis SWOT (Strengths, Weaknesses, Opportunities, Threats) berdasarkan informasi bisnis pengguna dan kompetitornya. Sertakan 5 rekomendasi strategis dan 3 langkah cepat (quick wins) untuk mengungguli kompetitor.",
};
