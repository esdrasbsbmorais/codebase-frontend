import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { normalizeUF } from "./utils";

interface AppContextType {
  uf: string;
  modoEscuro: boolean;
  tamanhoFonte: number;
  setUf: (uf: string) => void;
  setModoEscuro: (value: boolean) => void;
  setTamanhoFonte: (value: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const savedModoEscuro = localStorage.getItem("modoEscuro");
  const savedTamanhoFonte = localStorage.getItem("tamanhoFonte");

  const [uf, setUf] = useState("");
  const [modoEscuro, setModoEscuro] = useState(() => savedModoEscuro ? savedModoEscuro === "true" : false);
  const [tamanhoFonte, setTamanhoFonte] = useState(() => savedTamanhoFonte ? parseFloat(savedTamanhoFonte) : 1);

  useEffect(() => {
    const savedUf = localStorage.getItem("uf");
    const savedModoEscuro = localStorage.getItem("modoEscuro");
    const savedTamanhoFonte = localStorage.getItem("tamanhoFonte");

    if (savedUf) {
      setUf(savedUf);
    } else {
      fetch("http://ip-api.com/json/?fields=status,countryCode,regionName")
        .then((res) => res.json())
        .then((data) => {
          if (data.status === "success" && data.countryCode === "BR") {
            const uf = normalizeUF(data.regionName);
            setUf(uf);
            localStorage.setItem("uf", uf);
          }
        })
        .catch(() => {});
    }

    if (savedModoEscuro) setModoEscuro(savedModoEscuro === "true");
    if (savedTamanhoFonte) setTamanhoFonte(parseFloat(savedTamanhoFonte));
  }, []);

  useEffect(() => {
    localStorage.setItem("modoEscuro", String(modoEscuro));
  }, [modoEscuro]);

  useEffect(() => {
    localStorage.setItem("tamanhoFonte", String(tamanhoFonte));
    document.documentElement.style.fontSize = `${tamanhoFonte * 100}%`;
  }, [tamanhoFonte]);

  return (
    <AppContext.Provider
      value={{
        uf,
        modoEscuro,
        tamanhoFonte,
        setUf: (value) => {
          setUf(value);
          localStorage.setItem("uf", value);
        },
        setModoEscuro,
        setTamanhoFonte,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
}