export const API_URL = "http://localhost:8080";

export const api = {
  async sendText(prompt: string, historico: { role: string; content: string }[], uf: string) {
    const res = await fetch(`${API_URL}/api/auxilio-duvidas/texto`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, historico, uf }),
    });
    if (!res.ok) throw new Error("Erro na API");
    return res.json();
  },

  async sendAudio(audioBlob: Blob, historico: { role: string; content: string }[], uf: string) {
    const formData = new FormData();
    formData.append("audio", audioBlob, "audio.webm");
    formData.append("dados", JSON.stringify({ prompt: null, historico, uf }));

    const res = await fetch(`${API_URL}/api/auxilio-duvidas/audio`, {
      method: "POST",
      body: formData,
    });
    if (!res.ok) throw new Error("Erro na API");
    return res.json();
  },
};