import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Alert } from 'react-native';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const API_URL = 'http://TU_API/api/users'; // Cambia según tu backend
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  /** Obtener todos los usuarios */
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(API_URL);
      setUsers(res.data);
    } catch (err) {
      Alert.alert('Error', 'No se pudieron cargar los usuarios');
    }
    setLoading(false);
  }, []);

  /** Crear usuario */
  const createUser = async (userData) => {
    try {
      await axios.post(API_URL, userData);
      await fetchUsers();
    } catch (err) {
      Alert.alert('Error', 'No se pudo crear el usuario');
    }
  };

  /** Actualizar usuario */
  const updateUser = async (id, userData) => {
    try {
      await axios.put(`${API_URL}/${id}`, userData);
      await fetchUsers();
    } catch (err) {
      Alert.alert('Error', 'No se pudo actualizar el usuario');
    }
  };

  /** Eliminar usuario */
  const deleteUser = async (id) => {
    Alert.alert(
      'Confirmar eliminación',
      '¿Estás seguro de eliminar este usuario?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await axios.delete(`${API_URL}/${id}`);
              await fetchUsers();
            } catch (err) {
              Alert.alert('Error', 'No se pudo eliminar el usuario');
            }
          }
        }
      ]
    );
  };

  /** Cargar usuarios al iniciar */
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return (
    <UserContext.Provider
      value={{
        users,
        loading,
        fetchUsers,
        createUser,
        updateUser,
        deleteUser
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

// Hook personalizado para usar el contexto
export const useUsers = () => useContext(UserContext);
