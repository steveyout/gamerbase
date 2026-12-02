import { BaseSchema } from '@adonisjs/lucid/schema'

const NORM_TITLE_SQL = "btrim(regexp_replace(lower(title), '[^a-z0-9]+', ' ', 'g'))"

export default class extends BaseSchema {
  async up() {
    this.defer(async (db) => {
      // 1. Deduplicate game_cracks rows sharing the same game_id (keep freshest/highest id)
      await db.rawQuery(`
        DELETE FROM game_cracks gc
        USING (
          SELECT id,
                 ROW_NUMBER() OVER (
                   PARTITION BY game_id
                   ORDER BY checked_at DESC NULLS LAST, updated_at DESC NULLS LAST, id DESC
                 ) AS rn
          FROM game_cracks
          WHERE game_id IS NOT NULL
        ) ranked
        WHERE gc.id = ranked.id AND ranked.rn > 1;
      `)

      // 2. Deduplicate game_cracks rows sharing the same lower(trim(slug))
      await db.rawQuery(`
        DELETE FROM game_cracks gc
        USING (
          SELECT id,
                 ROW_NUMBER() OVER (
                   PARTITION BY lower(trim(slug))
                   ORDER BY
                     CASE WHEN game_id IS NOT NULL THEN 0 ELSE 1 END ASC,
                     checked_at DESC NULLS LAST,
                     updated_at DESC NULLS LAST,
                     id DESC
                 ) AS rn
          FROM game_cracks
        ) ranked
        WHERE gc.id = ranked.id AND ranked.rn > 1;
      `)

      // 3. Deduplicate games rows sharing the same lower(trim(slug)) just in case case/whitespace variants exist
      const slugDupRes = await db.rawQuery(`
        SELECT lower(trim(slug)) AS norm_slug
        FROM games
        GROUP BY lower(trim(slug))
        HAVING COUNT(*) > 1;
      `)
      for (const row of slugDupRes.rows || []) {
        const candidates = await db.rawQuery(
          `
          SELECT id, igdb_id
          FROM games
          WHERE lower(trim(slug)) = ?
          ORDER BY CASE WHEN igdb_id IS NOT NULL THEN 0 ELSE 1 END ASC, id ASC;
        `,
          [row.norm_slug]
        )
        const rows = candidates.rows || []
        if (rows.length > 1) {
          const keeperId = Number(rows[0].id)
          for (const dup of rows.slice(1)) {
            await this.mergeGameIntoKeeper(db, Number(dup.id), keeperId)
          }
        }
      }

      // 4. Deduplicate games rows sharing the same normalized title where at least one duplicate has igdb_id IS NULL
      //    (preserves distinct remakes that each carry their own verified non-null igdb_id)
      const titleDupRes = await db.rawQuery(`
        SELECT ${NORM_TITLE_SQL} AS norm_title
        FROM games
        GROUP BY ${NORM_TITLE_SQL}
        HAVING COUNT(*) > 1
           AND SUM(CASE WHEN igdb_id IS NULL THEN 1 ELSE 0 END) >= 1;
      `)

      for (const row of titleDupRes.rows || []) {
        const normTitle = row.norm_title
        const candidates = await db.rawQuery(
          `
          SELECT id, igdb_id
          FROM games
          WHERE ${NORM_TITLE_SQL} = ?
          ORDER BY CASE WHEN igdb_id IS NOT NULL THEN 0 ELSE 1 END ASC, id ASC;
        `,
          [normTitle]
        )
        const rows = candidates.rows || []
        if (rows.length <= 1) continue

        const keeperId = Number(rows[0].id)
        for (const dup of rows.slice(1)) {
          if (dup.igdb_id === null || dup.igdb_id === undefined) {
            await this.mergeGameIntoKeeper(db, Number(dup.id), keeperId)
          }
        }
      }

      // 5. Enforce DB-level uniqueness guards against future duplicates
      await db.rawQuery(
        'CREATE UNIQUE INDEX IF NOT EXISTS games_slug_lower_unique ON games (lower(trim(slug)));'
      )
      await db.rawQuery(
        `CREATE UNIQUE INDEX IF NOT EXISTS games_unlinked_norm_title_unique ON games (${NORM_TITLE_SQL}) WHERE igdb_id IS NULL;`
      )
      await db.rawQuery(
        'CREATE UNIQUE INDEX IF NOT EXISTS game_cracks_game_id_unique ON game_cracks (game_id) WHERE game_id IS NOT NULL;'
      )
      await db.rawQuery(
        'CREATE UNIQUE INDEX IF NOT EXISTS game_cracks_slug_lower_unique ON game_cracks (lower(trim(slug)));'
      )
    })
  }

  private async mergeGameIntoKeeper(db: any, dupId: number, keeperId: number) {
    if (!dupId || !keeperId || dupId === keeperId) return

    // Re-point benchmarks & trivia & nullable game_id references
    await db.rawQuery('UPDATE crowdsourced_benchmarks SET game_id = ? WHERE game_id = ?;', [
      keeperId,
      dupId,
    ])
    await db.rawQuery('UPDATE game_trivia SET game_id = ? WHERE game_id = ?;', [keeperId, dupId])
    await db.rawQuery('UPDATE community_posts SET game_id = ? WHERE game_id = ?;', [
      keeperId,
      dupId,
    ])
    await db.rawQuery('UPDATE crack_submissions SET game_id = ? WHERE game_id = ?;', [
      keeperId,
      dupId,
    ])
    await db.rawQuery('UPDATE squad_rooms SET game_id = ? WHERE game_id = ?;', [keeperId, dupId])

    // Re-point user-unique tables (delete conflicting (user_id, keeperId) pairs first)
    await db.rawQuery(
      `
      DELETE FROM game_reviews r
      WHERE r.game_id = ?
        AND EXISTS (
          SELECT 1 FROM game_reviews existing
          WHERE existing.game_id = ? AND existing.user_id = r.user_id
        );
    `,
      [dupId, keeperId]
    )
    await db.rawQuery('UPDATE game_reviews SET game_id = ? WHERE game_id = ?;', [keeperId, dupId])

    await db.rawQuery(
      `
      DELETE FROM game_watchlists w
      WHERE w.game_id = ?
        AND EXISTS (
          SELECT 1 FROM game_watchlists existing
          WHERE existing.game_id = ? AND existing.user_id = w.user_id
        );
    `,
      [dupId, keeperId]
    )
    await db.rawQuery('UPDATE game_watchlists SET game_id = ? WHERE game_id = ?;', [keeperId, dupId])

    // Re-point or remove game_cracks
    const keeperCrack = await db.rawQuery(
      'SELECT id FROM game_cracks WHERE game_id = ? LIMIT 1;',
      [keeperId]
    )
    if ((keeperCrack.rows || []).length > 0) {
      await db.rawQuery('DELETE FROM game_cracks WHERE game_id = ?;', [dupId])
    } else {
      await db.rawQuery('UPDATE game_cracks SET game_id = ? WHERE game_id = ?;', [keeperId, dupId])
    }

    // Re-point or remove game_requirements
    const keeperReqs = await db.rawQuery(
      'SELECT id FROM game_requirements WHERE game_id = ? LIMIT 1;',
      [keeperId]
    )
    if ((keeperReqs.rows || []).length > 0) {
      await db.rawQuery('DELETE FROM game_requirements WHERE game_id = ?;', [dupId])
    } else {
      await db.rawQuery('UPDATE game_requirements SET game_id = ? WHERE game_id = ?;', [
        keeperId,
        dupId,
      ])
    }

    await db.rawQuery('DELETE FROM games WHERE id = ?;', [dupId])
  }

  async down() {
    this.schema.raw('DROP INDEX IF EXISTS game_cracks_slug_lower_unique;')
    this.schema.raw('DROP INDEX IF EXISTS game_cracks_game_id_unique;')
    this.schema.raw('DROP INDEX IF EXISTS games_unlinked_norm_title_unique;')
    this.schema.raw('DROP INDEX IF EXISTS games_slug_lower_unique;')
  }
}
