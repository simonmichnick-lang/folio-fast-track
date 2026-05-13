import { useState, useEffect } from 'react';
import type { Client, ClientStatus } from '@/types/legal';
import { SEED_CLIENTS } from '@/data/seed';

const STORAGE_KEY = 'lm-clients';

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0]?.toUpperCase() ?? '?';
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function useClients() {
  const [clients, setClients] = useState<Client[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? (JSON.parse(stored) as Client[]) : SEED_CLIENTS;
    } catch {
      return SEED_CLIENTS;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clients));
  }, [clients]);

  function addClient(data: Omit<Client, 'id' | 'createdAt' | 'avatarInitials'>) {
    const client: Client = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      avatarInitials: computeInitials(data.name),
    };
    setClients((prev) => [client, ...prev]);
  }

  function updateClient(updated: Client) {
    setClients((prev) =>
      prev.map((c) =>
        c.id === updated.id
          ? { ...updated, avatarInitials: computeInitials(updated.name) }
          : c
      )
    );
  }

  function deleteClient(id: string) {
    setClients((prev) => prev.filter((c) => c.id !== id));
  }

  function getClient(id: string): Client | undefined {
    return clients.find((c) => c.id === id);
  }

  return { clients, addClient, updateClient, deleteClient, getClient };
}
