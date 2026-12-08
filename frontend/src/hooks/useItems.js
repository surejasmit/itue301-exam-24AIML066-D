import { useCallback, useEffect, useState } from 'react';
import {
  createItem,
  deleteItem,
  getItems,
  updateItem,
} from '../services/itemService';

export function useItems(initialFilters = {}) {
  const [items, setItems] = useState([]);
  const [filters, setFiltersState] = useState(initialFilters);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const fetchItems = useCallback(async (activeFilters = filters) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getItems(activeFilters);
      setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    let cancelled = false;

    getItems(filters)
      .then((data) => {
        if (!cancelled) {
          setItems(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [filters]);

  const setFilters = (nextFilters) => {
    setLoading(true);
    setError(null);
    setFiltersState(nextFilters);
  };

  const addItem = async (payload) => {
    setSubmitting(true);
    setError(null);
    try {
      const created = await createItem(payload);
      setItems((prev) => [created, ...prev]);
      return created;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const editItem = async (id, payload) => {
    setSubmitting(true);
    setError(null);
    try {
      const updated = await updateItem(id, payload);
      setItems((prev) => prev.map((item) => (item.id === id ? updated : item)));
      return updated;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const removeItem = async (id) => {
    setSubmitting(true);
    setError(null);
    try {
      await deleteItem(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const clearError = () => setError(null);

  return {
    items,
    filters,
    setFilters,
    loading,
    submitting,
    error,
    clearError,
    fetchItems,
    addItem,
    editItem,
    removeItem,
  };
}
