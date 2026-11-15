/**
 * Batch backfills official YouTube trailers from IGDB for all games in the database
 */
const { Client } = require('pg');
const axios = require('axios');
const path = require('path');
const fs = require('fs');

// Load environment variables from .env
function loadEnv() {
  const envPath = path.resolve(__dirname, '../.env');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        const key = match[1];
        let val = match[2] || '';
        if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
        if (val.startsWith("'") && val.endsWith("'")) val = val.slice(1, -1);
        process.env[key] = val;
      }
    }
  }
}

loadEnv();

const DB_HOST = process.env.DB_HOST || '127.0.0.1';
const DB_PORT = parseInt(process.env.DB_PORT || '5432', 10);
const DB_USER = process.env.DB_USER || 'p_stream_admin';
const DB_PASSWORD = process.env.DB_PASSWORD || 'K9x7W2pQn5L1m8Vj4Rz3T6bY';
const DB_DATABASE = process.env.DB_DATABASE || 'gamerbase';

const IGDB_CLIENT_ID = process.env.IGDB_CLIENT_ID || '3q7o8nfkmwxnudrcot2eser0zmygma';
const IGDB_CLIENT_SECRET = process.env.IGDB_CLIENT_SECRET || 'eatu61pypdix0pgwqgzxzwyd7l8l8t';

async function getTwitchToken() {
  const res = await axios.post('https://id.twitch.tv/oauth2/token', null, {
    params: {
      client_id: IGDB_CLIENT_ID,
      client_secret: IGDB_CLIENT_SECRET,
      grant_type: 'client_credentials',
    },
  });
  return res.data.access_token;
}

async function queryIgdb(apicalypse, token) {
  const res = await axios.post('https://api.igdb.com/v4/games', apicalypse, {
    headers: {
      'Client-ID': IGDB_CLIENT_ID,
      Authorization: `Bearer ${token}`,
    },
  });
  return res.data;
}

async function main() {
  console.log('=== IGDB TRAILER BATCH SYNC ENGINE ===');
  console.log(`Connecting to Postgres on ${DB_HOST}:${DB_PORT} as ${DB_USER}...`);

  const client = new Client({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_DATABASE,
  });

  await client.connect();
  console.log('Database connected successfully.');

  console.log('Acquiring Twitch OAuth2 access token...');
  const token = await getTwitchToken();
  console.log('Twitch OAuth token obtained.');

  // Find all games that have no trailer in intel_contributions
  const { rows: games } = await client.query(`
    SELECT g.id, g.title, g.slug, g.igdb_id
    FROM games g
    WHERE NOT EXISTS (
      SELECT 1 FROM intel_contributions ic
      WHERE ic.game_slug = g.slug
        AND ic.contribution_type = 'trailer'
        AND ic.status = 'approved'
    )
    ORDER BY g.id ASC;
  `);

  console.log(`Found ${games.length} games needing trailer enrichment.`);

  let totalTrailersInserted = 0;
  const chunkSize = 15;

  for (let i = 0; i < games.length; i += chunkSize) {
    const chunk = games.slice(i, i + chunkSize);
    console.log(`Processing batch ${Math.floor(i / chunkSize) + 1}/${Math.ceil(games.length / chunkSize)} (${chunk.length} games)...`);

    // Build query conditions
    const igdbIds = chunk.map((g) => g.igdb_id).filter(Boolean);
    const slugs = chunk.map((g) => g.slug.replace(/"/g, ''));

    let whereClause = '';
    if (igdbIds.length > 0 && slugs.length > 0) {
      whereClause = `id = (${igdbIds.join(',')}) | slug = ("${slugs.join('","')}")`;
    } else if (igdbIds.length > 0) {
      whereClause = `id = (${igdbIds.join(',')})`;
    } else {
      whereClause = `slug = ("${slugs.join('","')}")`;
    }

    const apicalypse = `fields id, name, slug, videos.video_id, videos.name; where ${whereClause}; limit ${chunkSize * 2};`;

    try {
      const igdbGames = await queryIgdb(apicalypse, token);

      for (const ig of igdbGames) {
        if (!ig.videos || ig.videos.length === 0) continue;

        // Match with local game
        const matchedGame = chunk.find((g) => g.igdb_id === ig.id || g.slug === ig.slug || g.slug.startsWith(ig.slug));
        if (!matchedGame) continue;

        for (const video of ig.videos) {
          if (!video.video_id) continue;

          // Check if already present
          const existing = await client.query(
            'SELECT id FROM intel_contributions WHERE game_slug = $1 AND youtube_id = $2 LIMIT 1;',
            [matchedGame.slug, video.video_id]
          );

          if (existing.rows.length === 0) {
            const trailerType = (video.name || '').toLowerCase().includes('gameplay')
              ? 'Official Gameplay'
              : (video.name || '').toLowerCase().includes('teaser')
              ? 'Launch Trailer'
              : 'Official Trailer';

            await client.query(
              `INSERT INTO intel_contributions
               (game_slug, contribution_type, trailer_title, youtube_id, trailer_type, duration, source_url, status, contributor_name, created_at, updated_at)
               VALUES ($1, 'trailer', $2, $3, $4, '2:30', $5, 'approved', 'IGDB Official Media Feed', NOW(), NOW())
               ON CONFLICT DO NOTHING;`,
              [
                matchedGame.slug,
                video.name || `${matchedGame.title} Official Trailer`,
                video.video_id,
                trailerType,
                `https://www.youtube.com/watch?v=${video.video_id}`,
              ]
            );
            totalTrailersInserted++;
          }
        }
      }
    } catch (err) {
      console.warn(`Batch query failed: ${err.message}`);
    }

    // Small delay to be gentle on IGDB API limits (4 requests/sec)
    await new Promise((r) => setTimeout(r, 260));
  }

  console.log(`=== SYNC COMPLETE: Inserted ${totalTrailersInserted} official YouTube trailers across games library. ===`);
  await client.end();
}

main().catch((err) => {
  console.error('Fatal sync error:', err);
  process.exit(1);
});
