import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import axios from 'axios';

export interface Transaction {
  id: number;
  cash_register_id: number;
  type: 'compra' | 'venta';
  metal_type: 'oro' | 'plata';
  grams: number;
  purity?: number;
  discount_percentage?: number;
  price_per_gram: number;
  total_pen: number;
  total_usd: number;
  exchange_rate: number;
  hora?: string;
  created_by: number;
  created_at?: string;
}

interface TransactionContextType {
  transactions: Transaction[];
  fetchTransactions: () => Promise<void>;
  addTransaction: (tx: Omit<Transaction, 'id'>) => Promise<void>;
  deleteTransaction: (id: number) => Promise<void>;
}

const TransactionContext = createContext<TransactionContextType | undefined>(undefined);

export const TransactionProvider = ({ children }: { children: ReactNode }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Obtener todas las transacciones desde la API
  const fetchTransactions = async () => {
    try {
      const res = await axios.get('/api/transactions');
      setTransactions(res.data.data);
    } catch (error) {
      console.error('Error al obtener transacciones:', error);
    }
  };

  // Agregar una nueva transacción a la API
  const addTransaction = async (tx: Omit<Transaction, 'id'>) => {
    try {
      const res = await axios.post('/api/transactions', tx);
      setTransactions(prev => [...prev, res.data.data]);
    } catch (error) {
      console.error('Error al agregar transacción:', error);
    }
  };

  // Eliminar una transacción (requiere endpoint en Laravel)
  const deleteTransaction = async (id: number) => {
    try {
      await axios.delete(`/api/transactions/${id}`);
      setTransactions(prev => prev.filter(tx => tx.id !== id));
    } catch (error) {
      console.error('Error al eliminar transacción:', error);
    }
  };

  // Opcional: carga automática al montar el componente
  useEffect(() => {
    fetchTransactions();
  }, []);

  return (
    <TransactionContext.Provider
      value={{
        transactions,
        fetchTransactions,
        addTransaction,
        deleteTransaction,
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
};

export const useTransactions = (): TransactionContextType => {
  const context = useContext(TransactionContext);
  if (!context) {
    throw new Error('useTransactions debe usarse dentro de TransactionProvider');
  }
  return context;
};
