// src/store/useStore.js
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SAMPLE_CHANNELS, SAMPLE_BLOCKS } from '../data/sampleData';

const generateId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const useStore = create(
  persist(
    (set, get) => ({
      // ── State ──────────────────────────────────────────────
      channels: [],
      blocks: [],
      connections: [],       // { id, blockId, channelId } — true Are.na-style connections
      pinnedBlockIds: [],    // block ids that are pinned
      recentlyViewed: [],    // { type: 'channel'|'project', id, title, visitedAt }
      hasSeededData: false,

      // ── Seed ──────────────────────────────────────────────
      seedSampleData: () => {
        const { hasSeededData } = get();
        if (!hasSeededData) {
          set({ channels: SAMPLE_CHANNELS, blocks: SAMPLE_BLOCKS, hasSeededData: true });
        }
      },

      // ── Recently Viewed ────────────────────────────────────
      trackView: (type, id, title) => {
        set((s) => {
          const filtered = s.recentlyViewed.filter((r) => !(r.type === type && r.id === id));
          return {
            recentlyViewed: [{ type, id, title, visitedAt: new Date().toISOString() }, ...filtered].slice(0, 20),
          };
        });
      },

      // ── Channels ──────────────────────────────────────────
      createChannel: ({ title, description, color }) => {
        const channel = {
          id: generateId(),
          title,
          description,
          color: color || '#faf8f3',
          blockIds: [],
          isPublic: false,
          category: 'General',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set((s) => ({ channels: [channel, ...s.channels] }));
        return channel;
      },

      updateChannel: (id, updates) => {
        set((s) => ({
          channels: s.channels.map((ch) =>
            ch.id === id
              ? { ...ch, ...updates, updatedAt: new Date().toISOString() }
              : ch
          ),
        }));
      },

      deleteChannel: (id) => {
        set((s) => ({
          channels: s.channels.filter((ch) => ch.id !== id),
          blocks: s.blocks.filter((blk) => blk.channelId !== id),
          connections: s.connections.filter((c) => c.channelId !== id),
        }));
      },

      getChannel: (id) => get().channels.find((ch) => ch.id === id),

      // ── Blocks ────────────────────────────────────────────
      createBlock: ({ channelId, type, title, content, url, description }) => {
        const block = {
          id: generateId(),
          type,
          title: title || '',
          content: content || '',
          url: url || '',
          description: description || '',
          channelId,
          createdAt: new Date().toISOString(),
          tags: [],
        };
        set((s) => ({
          blocks: [block, ...s.blocks],
          channels: s.channels.map((ch) =>
            ch.id === channelId
              ? { ...ch, blockIds: [block.id, ...ch.blockIds], updatedAt: new Date().toISOString() }
              : ch
          ),
        }));
        return block;
      },

      updateBlock: (blockId, updates) => {
        set((s) => ({
          blocks: s.blocks.map((b) =>
            b.id === blockId ? { ...b, ...updates } : b
          ),
        }));
      },

      deleteBlock: (blockId) => {
        const block = get().blocks.find((b) => b.id === blockId);
        if (!block) return;
        set((s) => ({
          blocks: s.blocks.filter((b) => b.id !== blockId),
          connections: s.connections.filter((c) => c.blockId !== blockId),
          pinnedBlockIds: s.pinnedBlockIds.filter((id) => id !== blockId),
          channels: s.channels.map((ch) =>
            ch.id === block.channelId
              ? { ...ch, blockIds: ch.blockIds.filter((bid) => bid !== blockId), updatedAt: new Date().toISOString() }
              : ch
          ),
        }));
      },

      // ── True Are.na-style Connections (no data duplication) ──
      connectBlock: (blockId, channelId) => {
        const { connections, blocks } = get();
        const block = blocks.find((b) => b.id === blockId);
        if (!block) return;
        // Don't connect to the block's own home channel
        if (block.channelId === channelId) return;
        // Don't add duplicate connection
        if (connections.some((c) => c.blockId === blockId && c.channelId === channelId)) return;
        const conn = { id: generateId(), blockId, channelId };
        set((s) => ({
          connections: [...s.connections, conn],
          channels: s.channels.map((ch) =>
            ch.id === channelId
              ? { ...ch, updatedAt: new Date().toISOString() }
              : ch
          ),
        }));
      },

      disconnectBlock: (blockId, channelId) => {
        set((s) => ({
          connections: s.connections.filter(
            (c) => !(c.blockId === blockId && c.channelId === channelId)
          ),
        }));
      },

      // Returns all blocks that appear in a channel — owned + connected
      getBlocksByChannel: (channelId) => {
        const { blocks, connections } = get();
        const owned = blocks.filter((b) => b.channelId === channelId);
        const connectedIds = connections
          .filter((c) => c.channelId === channelId)
          .map((c) => c.blockId);
        const connected = blocks.filter((b) => connectedIds.includes(b.id));
        return [...owned, ...connected];
      },

      // Returns all channels a block appears in (home + connected)
      getChannelsForBlock: (blockId) => {
        const { blocks, connections, channels } = get();
        const block = blocks.find((b) => b.id === blockId);
        if (!block) return [];
        const homeChannel = channels.find((c) => c.id === block.channelId);
        const connectedChannelIds = connections
          .filter((c) => c.blockId === blockId)
          .map((c) => c.channelId);
        const connectedChannels = channels.filter((c) => connectedChannelIds.includes(c.id));
        return [homeChannel, ...connectedChannels].filter(Boolean);
      },

      isBlockConnectedToChannel: (blockId, channelId) => {
        return get().connections.some((c) => c.blockId === blockId && c.channelId === channelId);
      },

      // Legacy compatibility — still works, now creates a connection instead of a copy
      addBlockToChannel: (blockId, targetChannelId) => {
        get().connectBlock(blockId, targetChannelId);
      },

      // ── Pin / Unpin ────────────────────────────────────────
      pinBlock: (blockId) => {
        set((s) => ({
          pinnedBlockIds: s.pinnedBlockIds.includes(blockId)
            ? s.pinnedBlockIds
            : [blockId, ...s.pinnedBlockIds],
        }));
      },

      unpinBlock: (blockId) => {
        set((s) => ({
          pinnedBlockIds: s.pinnedBlockIds.filter((id) => id !== blockId),
        }));
      },

      // ── Search ────────────────────────────────────────────
      search: (query) => {
        if (!query || typeof query !== 'string' || !query.trim()) {
          return { channels: [], blocks: [] };
        }
        const q = query.toLowerCase().trim();
        const { channels = [], blocks = [] } = get();
        return {
          channels: (channels || []).filter(
            (ch) =>
              (ch?.title || '').toLowerCase().includes(q) ||
              (ch?.description || '').toLowerCase().includes(q)
          ),
          blocks: (blocks || []).filter(
            (blk) =>
              (blk?.title || '').toLowerCase().includes(q) ||
              (blk?.content || '').toLowerCase().includes(q) ||
              (blk?.description || '').toLowerCase().includes(q) ||
              (blk?.url || '').toLowerCase().includes(q)
          ),
        };
      },
    }),
    {
      name: 'arena-plus-storage',
      version: 2,
      migrate: (persisted, version) => {
        // v1 → v2: add new fields with defaults
        if (version < 2) {
          return {
            ...persisted,
            connections: [],
            pinnedBlockIds: [],
            recentlyViewed: [],
          };
        }
        return persisted;
      },
    }
  )
);

export default useStore;
