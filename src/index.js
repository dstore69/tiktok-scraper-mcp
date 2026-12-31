#!/usr/bin/env node
import { createInterface } from 'node:readline';

const DEFAULT_HOST = 'tiktok-scraper49.p.rapidapi.com';
const SERVER_INFO = { name: 'tiktok-scraper-mcp', version: '0.1.2' };
const PROTOCOL_VERSION = '2024-11-05';

export const TOOLS = [
  {
    name: 'get_user_info',
    description:
      'Get a public TikTok user profile (id, nickname, secUid, follower/following/like counts, bio, verified) by username or secUid.',
    inputSchema: {
      type: 'object',
      properties: {
        username: { type: 'string', description: 'TikTok username without @, e.g. tiktok.' },
        secUid: { type: 'string', description: 'secUid of the user (alternative to username).' },
      },
    },
    route: '/user/info',
  },
  {
    name: 'get_user_posts',
    description:
      'Get recent public videos of a TikTok account by username or secUid, with stats and video URLs.',
    inputSchema: {
      type: 'object',
      properties: {
        username: { type: 'string', description: 'TikTok username without @.' },
        secUid: { type: 'string', description: 'secUid (alternative to username).' },
        cursor: { type: 'string', description: 'Pagination cursor from a previous response.' },
      },
    },
    route: '/user/posts',
  },
  {
    name: 'check_username',
    description:
      'Check that a TikTok username exists and return its display name and profile URL.',
    inputSchema: {
      type: 'object',
      properties: {
        username: { type: 'string', description: 'TikTok username without @.' },
      },
      required: ['username'],
    },
    route: '/user/detail',
  },
  {
    name: 'get_video_detail',
    description:
      'Get metadata, engagement stats, music and direct no-watermark URLs for one TikTok video, by video URL or numeric video id.',
    inputSchema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'Full TikTok video URL.' },
        aweme_id: { type: 'string', description: 'Numeric TikTok video id (alternative to url).' },
      },
    },
    route: '/video/detail',
  },
  {
    name: 'get_video_comments',
    description: 'Get top-level comments of a TikTok video, by video URL or numeric video id.',
    inputSchema: {
      type: 'object',
      properties: {
        aweme_id: { type: 'string', description: 'Numeric TikTok video id.' },
        url: { type: 'string', description: 'Full TikTok video URL (alternative to aweme_id).' },
        count: { type: 'string', description: 'Comments per page.' },
        cursor: { type: 'string', description: 'Pagination cursor.' },
      },
    },
    route: '/video/comments',
  },
  {
    name: 'get_comment_replies',
    description: 'Get the replies to one TikTok comment.',
    inputSchema: {
      type: 'object',
      properties: {
        comment_id: { type: 'string', description: 'Comment id to fetch replies for.' },
        aweme_id: { type: 'string', description: 'Numeric video id of the comment.' },
        url: { type: 'string', description: 'Full video URL (alternative to aweme_id).' },
        count: { type: 'string', description: 'Replies per page.' },
        cursor: { type: 'string', description: 'Pagination cursor.' },
      },
      required: ['comment_id'],
    },
    route: '/video/comments/replies',
  },
  {
    name: 'get_playlist_videos',
    description: 'Get the videos inside one TikTok playlist (mix).',
    inputSchema: {
      type: 'object',
      properties: {
        mixId: { type: 'string', description: 'Playlist (mix) id.' },
        count: { type: 'string', description: 'Videos per page.' },
        cursor: { type: 'string', description: 'Pagination cursor.' },
      },
      required: ['mixId'],
    },
    route: '/playlist/videos',
  },
  {
    name: 'get_trending_feed',
    description: 'Get videos from the TikTok For You feed of a chosen country (25 countries).',
    inputSchema: {
      type: 'object',
      properties: {
        region: { type: 'string', description: 'Two-letter country code, e.g. US, GB, JP.' },
        count: { type: 'string', description: 'Number of videos to return.' },
      },
    },
    route: '/feed/trending',
  },
  {
    name: 'get_search_suggestions',
    description: 'Get TikTok search keyword suggestions for a chosen country.',
    inputSchema: {
      type: 'object',
      properties: {
        keyword: { type: 'string', description: 'Seed keyword.' },
        region: { type: 'string', description: 'Two-letter country code, e.g. US.' },
      },
      required: ['keyword'],
    },
    route: '/search/suggest',
  },
  {
    name: 'search_videos',
    description:
      'Search TikTok videos by keyword. Each video has author, stats, music, and play and download URLs.',
    inputSchema: {
      type: 'object',
      properties: {
        keyword: { type: 'string', description: 'Search text, up to 100 characters.' },
        count: { type: 'string', description: 'Number of results, 1 to 20 (default 10).' },
        region: {
          type: 'string',
          description: 'Two-letter country code the results should lean towards (default US). A preference, not a filter.',
        },
        cursor: { type: 'string', description: 'Pagination cursor from a previous response.' },
      },
      required: ['keyword'],
    },
    route: '/search/videos',
  },
  {
    name: 'search_users',
    description:
      'Search TikTok accounts by keyword: username, nickname, secUid, bio, verification, and follower, following, like and video counts.',
    inputSchema: {
      type: 'object',
      properties: {
        keyword: { type: 'string', description: 'Search text, up to 100 characters.' },
        count: { type: 'string', description: 'Number of results, 1 to 20 (default 10).' },
        region: {
          type: 'string',
          description: 'Two-letter country code the results should lean towards (default US). A preference, not a filter.',
        },
        cursor: { type: 'string', description: 'Pagination cursor from a previous response.' },
      },
      required: ['keyword'],
    },
    route: '/search/users',
  },
  {
    name: 'search_hashtags',
    description:
      'Search TikTok hashtags by keyword, each with its id, name, description, video count and view count.',
    inputSchema: {
      type: 'object',
      properties: {
        keyword: { type: 'string', description: 'Search text, up to 100 characters.' },
        count: { type: 'string', description: 'Number of results, 1 to 20 (default 10).' },
        region: {
          type: 'string',
          description: 'Two-letter country code the results should lean towards (default US). A preference, not a filter.',
        },
        cursor: { type: 'string', description: 'Pagination cursor from a previous response.' },
      },
      required: ['keyword'],
    },
    route: '/search/hashtags',
  },
  {
    name: 'get_hashtag_info',
    description: 'Get a TikTok hashtag by name: id, description, video count and total views.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Hashtag name without #, e.g. streetfood.' },
      },
      required: ['name'],
    },
    route: '/hashtag/info',
  },
  {
    name: 'get_hashtag_videos',
    description:
      'Get videos posted under a TikTok hashtag, by name or id, for a chosen country (7 countries).',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Hashtag name without # (or use hashtagId).' },
        hashtagId: { type: 'string', description: 'Hashtag id (alternative to name).' },
        region: { type: 'string', description: 'Two-letter country code, e.g. US.' },
        count: { type: 'string', description: 'Videos per page.' },
        cursor: { type: 'string', description: 'Pagination cursor.' },
      },
    },
    route: '/hashtag/posts',
  },
  {
    name: 'get_music_info',
    description:
      'Get a TikTok sound by id: title, author, duration, playable URL and the number of videos using it.',
    inputSchema: {
      type: 'object',
      properties: {
        musicId: { type: 'string', description: 'Numeric TikTok music/sound id.' },
      },
      required: ['musicId'],
    },
    route: '/music/info',
  },
  {
    name: 'get_music_videos',
    description: 'Get videos that use a given TikTok sound.',
    inputSchema: {
      type: 'object',
      properties: {
        musicId: { type: 'string', description: 'Numeric TikTok music/sound id.' },
        count: { type: 'string', description: 'Videos per page.' },
        cursor: { type: 'string', description: 'Pagination cursor.' },
      },
      required: ['musicId'],
    },
    route: '/music/posts',
  },
];

const TOOL_BY_NAME = new Map(TOOLS.map((t) => [t.name, t]));

export const createHandler = ({
  apiKey = process.env.RAPIDAPI_KEY,
  host = process.env.RAPIDAPI_HOST || DEFAULT_HOST,
  fetchImpl = fetch,
} = {}) => {
  return async (msg) => {
    if (!msg || typeof msg !== 'object') return null;
    const { id, method, params } = msg;

    if (method === 'initialize') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: PROTOCOL_VERSION,
          capabilities: { tools: {} },
          serverInfo: SERVER_INFO,
        },
      };
    }

    if (method === 'notifications/initialized') return null;

    if (method === 'tools/list') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          tools: TOOLS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })),
        },
      };
    }

    if (method === 'tools/call') {
      const tool = TOOL_BY_NAME.get(params?.name);
      if (!tool) {
        return {
          jsonrpc: '2.0',
          id,
          error: { code: -32602, message: `Unknown tool: ${params?.name}` },
        };
      }
      if (!apiKey) {
        return {
          jsonrpc: '2.0',
          id,
          result: {
            isError: true,
            content: [{ type: 'text', text: 'Missing RAPIDAPI_KEY environment variable.' }],
          },
        };
      }

      const url = new URL(`https://${host}${tool.route}`);
      for (const [k, v] of Object.entries(params?.arguments ?? {})) {
        if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
      }

      try {
        const res = await fetchImpl(url, {
          headers: { 'X-RapidAPI-Key': apiKey, 'X-RapidAPI-Host': host },
          signal: AbortSignal.timeout(30_000),
        });
        const text = await res.text();
        return {
          jsonrpc: '2.0',
          id,
          result: {
            isError: !res.ok,
            content: [{ type: 'text', text }],
          },
        };
      } catch (err) {
        return {
          jsonrpc: '2.0',
          id,
          result: {
            isError: true,
            content: [{ type: 'text', text: `Request failed: ${err instanceof Error ? err.message : String(err)}` }],
          },
        };
      }
    }

    if (id === undefined) return null;
    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    };
  };
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const handle = createHandler();
  const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on('line', async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const response = await handle(JSON.parse(trimmed));
      if (response) process.stdout.write(`${JSON.stringify(response)}\n`);
    } catch {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } })}\n`
      );
    }
  });
}
