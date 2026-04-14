import { useState, useEffect, useRef } from "react";
import { useApp } from "./AppContext";
import { Mic, X, Send, Trash2, Volume2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { api } from "./api";

interface Message {
  role: "user" | "model";
  text?: string;
  audio?: string;
  done?: boolean;
  timestamp?: string;
}

export function Chat() {
  const { uf, modoEscuro } = useApp();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showClearBtn, setShowClearBtn] = useState(false);
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [recordTime, setRecordTime] = useState(0);
  const [audioLevels, setAudioLevels] = useState<number[]>(Array(24).fill(0));
  const isCancelledRef = useRef(false);
  const shouldSendRef = useRef(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const getTimestamp = () => {
    const now = new Date();
    return now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  };

  useEffect(() => {
    const saved = localStorage.getItem("chat_messages");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setMessages(parsed.map((m: Message) => ({ ...m, done: true })));
      } catch {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("chat_messages", JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        { role: "model", text: "👋 Olá! Sou seu assistente virtual. Como posso te ajudar hoje?", done: true, timestamp: getTimestamp() }
      ]);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    if (isRecording) {
      drawWaveform();
    }
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      setAudioLevels(Array(24).fill(0));
    };
  }, [isRecording]);

  const drawWaveform = () => {
    const analyser = analyserRef.current;
    if (!analyser || !dataArrayRef.current) return;

    analyser.getByteFrequencyData(dataArrayRef.current);
    
    const data = dataArrayRef.current;
    const barCount = 24;
    const step = Math.floor(data.length / barCount);
    
    const newLevels = [];
    for (let i = 0; i < barCount; i++) {
      const value = data[i * step];
      const normalized = value / 255;
      newLevels.push(normalized);
    }
    
    setAudioLevels(newLevels);
    animationFrameRef.current = requestAnimationFrame(drawWaveform);
  };

  const startTimer = () => {
    setRecordTime(0);
    timerRef.current = window.setInterval(() => {
      setRecordTime((t) => t + 1);
    }, 1000);
  };

  const stopTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const cancelRecording = () => {
    isCancelledRef.current = true;
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
    
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
    }
    
    setIsRecording(false);
    stopTimer();
    audioChunksRef.current = [];
    setAudioLevels(Array(24).fill(0));
  };

  const startRecording = async () => {
    isCancelledRef.current = false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const audioContext = new AudioContext();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);

      audioContextRef.current = audioContext;
      analyserRef.current = analyser;
      const bufferLength = analyser.frequencyBinCount;
      dataArrayRef.current = new Uint8Array(bufferLength);

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        if (isCancelledRef.current) return;
        
        stream.getTracks().forEach((track) => track.stop());
        audioContextRef.current?.close();

        if (audioChunksRef.current.length === 0) return;

        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const audioUrl = URL.createObjectURL(audioBlob);

        setMessages((prev) => [...prev, { role: "user", audio: audioUrl, timestamp: getTimestamp() }]);
        processAudio(audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);
      startTimer();
      drawWaveform();
    } catch (err) {
      console.error("Erro ao iniciar gravação:", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    stopTimer();
  };

  const processAudio = async (blob: Blob) => {
    setIsTyping(true);
    try {
      const historico = messages.filter((m) => m.text).map((m) => ({ role: m.role, content: m.text || "" }));
      const data = await api.sendAudio(blob, historico, uf);
      const botText = data?.mensagem || "Áudio processado com sucesso";
      setMessages((prev) => [...prev, { role: "model", text: botText, done: true, timestamp: getTimestamp() }]);
    } catch {
      setMessages((prev) => [...prev, { role: "model", text: "Erro ao processar áudio 😢", done: true, timestamp: getTimestamp() }]);
    } finally {
      setIsTyping(false);
    }
  };

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userText = input;
    setMessages((prev) => [...prev, { role: "user", text: userText, timestamp: getTimestamp() }]);
    setInput("");
    setIsTyping(true);

    try {
      const historico = messages.filter((m) => m.text).map((m) => ({ role: m.role, content: m.text || "" }));
      const data = await api.sendText(userText, historico, uf);
      const botText = data?.mensagem || "Sem resposta da API";
      setMessages((prev) => [...prev, { role: "model", text: botText, done: true, timestamp: getTimestamp() }]);
    } catch {
      setMessages((prev) => [...prev, { role: "model", text: "Erro ao consultar a API 😢", done: true, timestamp: getTimestamp() }]);
    } finally {
      setIsTyping(false);
    }
  };

  const clearChat = () => {
    setMessages([{ role: "model", text: "👋 Olá! Sou seu assistente virtual. Como posso te ajudar hoje?", done: true, timestamp: getTimestamp() }]);
    setShowClearBtn(false);
  };

  const theme = {
    bg: modoEscuro ? "#1f2937" : "#ffffff",
    text: modoEscuro ? "#f9fafb" : "#111827",
    border: modoEscuro ? "#374151" : "#e5e7eb",
    input: modoEscuro ? "#374151" : "#f0f0f0",
    userBg: "#3b82f6",
  };

  const speak = (text: string, index: number) => {
    if (!window.speechSynthesis) {
      console.error("Speech synthesis not supported");
      return;
    }

    if (speakingId === index) {
      speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    speechSynthesis.cancel();
    
    const cleanText = text
      .replace(/#{1,6}\s/g, "")
      .replace(/\*\*/g, "")
      .replace(/\*/g, "")
      .replace(/`/g, "")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/\n/g, " ");
    
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = "pt-BR";
    utterance.rate = 1;
    utterance.pitch = 1;
    
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = (e) => {
      console.error("Speech error:", e);
      setSpeakingId(null);
    };
    
    try {
      speechSynthesis.speak(utterance);
      setSpeakingId(index);
    } catch (err) {
      console.error("Failed to speak:", err);
    }
  };

const AudioPlayer = ({ src, isPlaying, onPlay, onEnded }: { src: string; isPlaying: boolean; onPlay: () => void; onEnded: () => void }) => {
    const audioRef = useRef<HTMLAudioElement>(null);

    useEffect(() => {
      const audio = audioRef.current;
      if (!audio) return;

      const handleEnded = () => onEnded();
      audio.addEventListener("ended", handleEnded);
      return () => audio.removeEventListener("ended", handleEnded);
    }, [onEnded]);

    useEffect(() => {
      if (!isPlaying && audioRef.current) {
        audioRef.current.pause();
      }
    }, [isPlaying]);

    const barColor = modoEscuro ? "#818cf8" : "#6366f1";
    const inactiveColor = modoEscuro ? "#4b5563" : "#c7d2fe";

    return (
      <div className="flex items-center gap-2">
        <audio ref={audioRef} src={src} />
        <button
          onClick={() => {
            if (isPlaying) {
              audioRef.current?.pause();
              onEnded();
            } else {
              audioRef.current?.play();
              onPlay();
            }
          }}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shrink-0 ${
            isPlaying 
              ? "bg-indigo-500 text-white" 
              : modoEscuro ? "bg-gray-600 text-gray-200" : "bg-indigo-100 text-indigo-600"
          }`}
        >
          {isPlaying ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>
        <div className="flex items-center h-10 flex-1 min-w-0 gap-[2px]">
          {[...Array(32)].map((_, i) => {
            const baseHeight = 20 + Math.sin(i * 0.3) * 15;
            return (
              <div
                key={i}
                className="w-[3px] rounded-full"
                style={{
                  height: `${baseHeight}%`,
                  backgroundColor: isPlaying ? barColor : inactiveColor,
                  transition: "background-color 0.3s ease",
                  transformOrigin: "bottom",
                  animation: isPlaying 
                    ? `audioBar 0.5s ease-in-out infinite alternate` 
                    : "none",
                  animationDelay: `${i * 0.03}s`,
                }}
              />
            );
          })}
        </div>
        <style>{`
          @keyframes audioBar {
            0% { transform: scaleY(0.3); }
            100% { transform: scaleY(1); }
          }
        `}</style>
      </div>
    );
  };

  const TypingIndicator = () => (
    <div className="flex justify-start">
      <div style={{ display: "flex", gap: 4, padding: "12px 16px", background: theme.input, borderRadius: "16px 16px 16px 4px", width: "fit-content" }}>
        {[0, 1, 2].map((i) => (
          <span key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: modoEscuro ? "#9ca3af" : "#6b7280", opacity: 0.4, animation: `blink 1.4s infinite`, animationDelay: `${i * 0.2}s` }} />
        ))}
        <style>{`@keyframes blink { 0%, 80%, 100% { opacity: 0.2 } 40% { opacity: 1 } }`}</style>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      <div className={`flex-1 overflow-y-auto pt-4 space-y-3 ${modoEscuro ? "bg-gray-900" : "bg-gray-50"}`}>
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[80%] p-3 rounded-2xl whitespace-pre-wrap break-words ${
                m.role === "user" 
                  ? "bg-indigo-600 text-white rounded-br-sm" 
                  : modoEscuro 
                    ? "bg-gray-600 text-gray-100 rounded-bl-sm" 
                    : "bg-white text-gray-900 rounded-bl-sm shadow-sm"
              }`}
            >
              {m.audio ? (
                <AudioPlayer 
                  src={m.audio} 
                  isPlaying={playingAudio === m.audio}
                  onPlay={() => setPlayingAudio(m.audio!)}
                  onEnded={() => setPlayingAudio(null)}
                />
              ) : (
                <div className={`text-sm ${modoEscuro ? "text-gray-100" : "text-gray-900"}`}>
                  <ReactMarkdown
                    components={{
                      ul: ({ children }) => <ul className="list-disc pl-4 my-1 space-y-1">{children}</ul>,
                      ol: ({ children }) => <ol className="list-decimal pl-4 my-1 space-y-1">{children}</ol>,
                      li: ({ children }) => <li className="text-sm">{children}</li>,
                      p: ({ children }) => <p className="my-1">{children}</p>,
                      a: ({ href, children }) => (
                        <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-500 underline">
                          {children}
                        </a>
                      ),
                      strong: ({ children }) => <strong className="font-bold">{children}</strong>,
                      em: ({ children }) => <em className="italic">{children}</em>,
                      code: ({ children }) => (
                        <code className={`px-1 py-0.5 rounded text-xs ${modoEscuro ? "bg-gray-600" : "bg-gray-200"}`}>
                          {children}
                        </code>
                      ),
                    }}
                  >
                    {m.text}
                  </ReactMarkdown>
                </div>
              )}
              
              <div className={`flex justify-end mt-1 items-center gap-2 ${m.role === "user" ? "text-indigo-200" : modoEscuro ? "text-gray-400" : "text-gray-400"}`}>
                <span style={{ fontSize: "0.7rem" }}>{m.timestamp}</span>
                {m.role === "model" && m.text && (
                  <button
                    onClick={() => speak(m.text, i)}
                    className={`p-1.5 rounded-full transition-all cursor-pointer ${
                      speakingId === i 
                        ? "bg-indigo-100 dark:bg-indigo-900" 
                        : "hover:bg-gray-200 dark:hover:bg-gray-600"
                    }`}
                    title={speakingId === i ? "Parar" : "Ouvir mensagem"}
                  >
                    <Volume2 
                      size={16} 
                      className={speakingId === i ? "text-indigo-600" : modoEscuro ? "text-gray-400" : "text-gray-500"} 
                    />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
        
        {isTyping && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      <div 
        className={`p-3 border-t transition-colors ${modoEscuro ? "bg-gray-700 border-gray-600" : "bg-white border-gray-200"}`}
        onMouseEnter={() => setShowClearBtn(true)}
        onMouseLeave={() => setShowClearBtn(false)}
      >
        {isRecording ? (
          <div className="flex items-center gap-2 sm:gap-3">
            <button 
              onClick={cancelRecording}
              className="p-2 sm:p-3 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              title="Cancelar"
            >
              <X size={20} className="text-red-500" />
            </button>
            
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <span className="text-red-500 text-sm font-medium animate-pulse whitespace-nowrap">
                ● {Math.floor(recordTime / 60)}:{(recordTime % 60).toString().padStart(2, "0")}
              </span>
              <div className="flex items-center gap-[2px] h-8 flex-1">
                {audioLevels.map((level, i) => (
                  <div
                    key={i}
                    className="w-1 rounded-full bg-red-500 transition-all duration-75"
                    style={{
                      height: `${Math.max(15, level * 100)}%`,
                    }}
                  />
                ))}
              </div>
            </div>
            
            <button 
              onClick={stopRecording}
              className="p-3 sm:p-4 rounded-full bg-green-500 hover:bg-green-600 text-white transition-colors shadow-lg"
            >
              <Send size={18} />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative flex-1">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Digite sua mensagem..."
                className={`w-full p-3 pl-4 pr-12 rounded-full border focus:outline-none focus:border-blue-500 transition-colors ${
                  modoEscuro 
                    ? "bg-gray-600 text-white border-gray-500 placeholder-gray-400" 
                    : "bg-gray-100 border-gray-200 text-gray-900 placeholder-gray-500"
                }`}
              />
              <button
                onMouseDown={startRecording}
                onMouseUp={stopRecording}
                onMouseLeave={() => {
                  if (isRecording) cancelRecording();
                }}
                className={`absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full transition-all ${
                  modoEscuro ? "bg-gray-500 hover:bg-gray-400" : "bg-gray-300 hover:bg-gray-400"
                } active:scale-90`}
                title="Segure para gravar"
              >
                <Mic size={18} className={modoEscuro ? "text-white" : "text-gray-700"} />
              </button>
            </div>
            
            <button
              onClick={sendMessage}
              disabled={!input.trim()}
              className={`p-3 sm:p-4 rounded-full transition-all ${
                input.trim() 
                  ? "bg-green-500 hover:bg-green-600 text-white shadow-lg" 
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              <Send size={18} />
            </button>
          </div>
        )}
      </div>

      {showClearBtn && messages.length > 1 && (
        <button
          onClick={clearChat}
          className={`absolute top-2 right-4 p-2 rounded-full shadow-lg transition-all hover:scale-110 ${
            modoEscuro ? "bg-gray-600 text-gray-300" : "bg-white text-gray-600"
          }`}
          title="Limpar chat"
        >
          <Trash2 size={18} />
        </button>
      )}
    </div>
  );
}