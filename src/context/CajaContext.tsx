import React, { createContext, useContext, useState, useEffect } from "react";

type AperturaCaja = {
  opening_cash: number;
  opening_gold: number;
  date?: string;
};

type CierreCaja = {
  closing_cash: number;
  closing_gold: number;
};

type CajaData = {
  id: number;
  date: string;
  opening_cash: number;
  opening_gold: number;
  closing_cash: number | null;
  closing_gold: number | null;
  opened_by: number;
  closed_by: number | null;
};

type CajaContextType = {
  caja: CajaData | null;
  abrirCaja: (data: AperturaCaja) => Promise<void>;
  cerrarCaja: (data: CierreCaja) => Promise<void>;
  cargarCaja: () => Promise<void>;
};

const CajaContext = createContext<CajaContextType | undefined>(undefined);

export const useCaja = () => {
  const context = useContext(CajaContext);
  if (!context) {
    throw new Error("useCaja debe usarse dentro de un CajaProvider");
  }
  return context;
};

export const CajaProvider = ({ children }: { children: React.ReactNode }) => {
  const [caja, setCaja] = useState<CajaData | null>(null);

  const BASE_URL = "http://localhost:8000"; // Cambia a tu backend real

  const abrirCaja = async (data: AperturaCaja) => {
    try {
      await fetch(`${BASE_URL}/sanctum/csrf-cookie`, {
        method: "GET",
        credentials: "include",
      });

      const res = await fetch(`${BASE_URL}/api/caja/abrir`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Error al abrir caja");
      }

      const result = await res.json();
      setCaja(result.data);
    } catch (error) {
      console.error("Abrir caja:", error);
      throw error;
    }
  };

  const cerrarCaja = async (data: CierreCaja) => {
    try {
      await fetch(`${BASE_URL}/sanctum/csrf-cookie`, {
        method: "GET",
        credentials: "include",
      });

      const res = await fetch(`${BASE_URL}/api/caja/cerrar`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Error al cerrar caja");
      }

      const result = await res.json();
      setCaja(result.data);
    } catch (error) {
      console.error("Cerrar caja:", error);
      throw error;
    }
  };

  const cargarCaja = async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/caja/actual`, {
        method: "GET",
        credentials: "include",
      });

      if (!res.ok) {
        const error = await res.json();
        if (res.status === 404) {
          setCaja(null); // No hay caja aún
          return;
        }
        throw new Error(error.message || "Error al cargar caja");
      }

      const result = await res.json();
      setCaja(result.data);
    } catch (error) {
      console.error("Cargar caja actual:", error);
    }
  };

  useEffect(() => {
    cargarCaja();
  }, []);

  return (
    <CajaContext.Provider value={{ caja, abrirCaja, cerrarCaja, cargarCaja }}>
      {children}
    </CajaContext.Provider>
  );
};
