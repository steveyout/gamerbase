import { test } from '@japa/runner'
import { voiceCastSyncService } from '#services/voice_cast_sync_service'

test.group('Voice Cast & Biography Sync', () => {
  test('slugifyActorName normalizes accents, punctuation, and whitespace', ({ assert }) => {
    assert.equal(voiceCastSyncService.slugifyActorName('Keanu Reeves'), 'keanu-reeves')
    assert.equal(voiceCastSyncService.slugifyActorName('Chloé Hollings'), 'chloe-hollings')
    assert.equal(voiceCastSyncService.slugifyActorName('  Idris  Elba! '), 'idris-elba')
  })

  test('fetchWikidataCastForGame & fetchWikipediaBio return verified live credits and bio', async ({
    assert,
  }) => {
    const cast = await voiceCastSyncService.fetchWikidataCastForGame({
      title: 'Cyberpunk 2077',
      slug: 'cyberpunk-2077',
    })
    assert.isAbove(cast.length, 0)
    assert.isTrue(cast.some((c) => Boolean(c.actorName && c.characterName)))

    const arkhamCast = await voiceCastSyncService.fetchWikidataCastForGame({
      title: 'Batman: Arkham City',
      slug: 'batman-arkham-city',
    })
    assert.isAbove(arkhamCast.length, 0)
    assert.isTrue(arkhamCast.some((c) => Boolean(c.actorName && c.characterName)))

    const bio = await voiceCastSyncService.fetchWikipediaBio('Keanu Reeves')
    assert.isNotNull(bio)
    assert.isString(bio?.biography)
    assert.isAbove((bio?.biography || '').length, 40)
  }).timeout(25000)
})
