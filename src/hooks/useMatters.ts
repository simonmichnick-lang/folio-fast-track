import { useState, useEffect } from 'react';
import type { Matter, MatterStatus } from '@/types/legal';
import { SEED_MATTERS } from '@/data/seed';

const STORAGE_KEY = 'lm-matters';

export function useMatters() {
  const [matters, setMatters] = useState<Matter[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? (JSON.parse(stored) as Matter[]) : SEED_MATTERS;
    } catch {
      return SEED_MATTERS;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(matters));
  }, [matters]);

  function addMatter(data: Omit<Matter, 'id' | 'createdAt'>) {
    const matter: Matter = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setMatters((prev) => [matter, ...prev]);
  }

  function updateMatter(updated: Matter) {
    setMatters((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
  }

  function deleteMatter(id: string) {
    setMatters((prev) => prev.filter((m) => m.id !== id));
  }

  function getMatter(id: string): Matter | undefined {
    return matters.find((m) => m.id === id);
  }

  function getMattersByClient(clientId: string): Matter[] {
    return matters.filter((m) => m.clientId === clientId);
  }

  function updateMatterStatus(id: string, status: MatterStatus) {
    setMatters((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status } : m))
    );
  }

  return {
    matters,
    addMatter,
    updateMatter,
    deleteMatter,
    getMatter,
    getMattersByClient,
    updateMatterStatus,
  };
}
