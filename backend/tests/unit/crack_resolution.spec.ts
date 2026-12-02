import { test } from '@japa/runner'
import { igdbService } from '#services/igdb_service'

test.group('Crack Resolution & IsItCracked Accuracy', () => {
  test('scoreCrackTitleMatch handles curly apostrophes and prefers exact base game over DLC/Expansion', ({
    assert,
  }) => {
    // Curly apostrophe normalization
    assert.equal(
      igdbService.scoreCrackTitleMatch("Assassin's Creed Shadows", 'Assassin’s Creed Shadows'),
      100
    )

    // Exact match vs expansion row
    const exactScore = igdbService.scoreCrackTitleMatch("Dragon's Dogma 2", "Dragon's Dogma 2")
    const expansionScore = igdbService.scoreCrackTitleMatch(
      "Dragon's Dogma 2",
      "Dragon's Dogma 2: Dark Arisen Expansion"
    )
    assert.equal(exactScore, 100)
    assert.isBelow(expansionScore, 60)
    assert.isAbove(exactScore, expansionScore)

    // Exact match vs secondary pipe variant
    const doomExact = igdbService.scoreCrackTitleMatch('DOOM: The Dark Ages', 'DOOM: The Dark Ages')
    const doomPipe = igdbService.scoreCrackTitleMatch(
      'DOOM: The Dark Ages',
      'DOOM: The Dark Ages | Revelations'
    )
    assert.equal(doomExact, 100)
    assert.isAbove(doomExact, doomPipe)

    // Sequel/spinoff false-positive prevention & edition suffix stripping
    assert.isBelow(igdbService.scoreCrackTitleMatch('Watch Dogs', 'Watch Dogs: Legion'), 50)
    assert.isBelow(igdbService.scoreCrackTitleMatch('Life Is Strange', 'Life is Strange: Reunion'), 50)
    assert.equal(
      igdbService.scoreCrackTitleMatch('Black Myth: Wukong - Deluxe Edition', 'Black Myth: Wukong'),
      100
    )
  })

  test('normalizeCrackStatus accurately distinguishes real cracks, hypervisor, fake groups, and DRM-free', ({
    assert,
  }) => {
    assert.equal(igdbService.normalizeCrackStatus('cracked', 'Denuvo', 'voices38'), 'cracked')
    assert.equal(igdbService.normalizeCrackStatus('cracked', 'Denuvo', 'RUNE'), 'cracked')
    assert.equal(igdbService.normalizeCrackStatus('cracked', 'Denuvo', 'P2P'), 'cracked')

    // Fake or placeholder crack groups with Denuvo remain uncracked
    assert.equal(igdbService.normalizeCrackStatus('cracked', 'Denuvo', 'DENUVOWO'), 'uncracked')
    assert.equal(igdbService.normalizeCrackStatus('cracked', 'Denuvo', 'ARTIFACT'), 'uncracked')

    // Hypervisor / uncracked / unreleased
    assert.equal(igdbService.normalizeCrackStatus('hypervisor', 'Denuvo', 'ARTIFACT'), 'uncracked')
    assert.equal(igdbService.normalizeCrackStatus('uncracked', 'Steam', null), 'uncracked')
    assert.equal(igdbService.normalizeCrackStatus('unreleased', 'Steam', null), 'uncracked')

    // DRM-Free
    assert.equal(igdbService.normalizeCrackStatus('drm_free', 'DRM-Free (GOG)', 'GOG'), 'drm_free')
    assert.equal(igdbService.normalizeCrackStatus('cracked', 'DRM-Free (GOG)', 'FCKDRM'), 'drm_free')
  })

  test('resolveCrackIntel keeps unreleased & always-online games uncracked and resolves live IsItCracked cracked titles', async ({
    assert,
  }) => {
    const uncrackedExpected = [
      'Grand Theft Auto VI',
      'VALORANT',
      'Call of Duty: Warzone',
      'Call of Duty: Black Ops 6',
      'F1 25',
      'Two Point Museum',
    ]

    for (const title of uncrackedExpected) {
      const intel = await igdbService.resolveCrackIntel(title)
      assert.equal(intel.status, 'uncracked', `Expected ${title} to remain uncracked`)
      assert.isNull(intel.sceneGroup, `Expected ${title} to have null sceneGroup`)
    }

    const liveCrackedTitles = [
      'Black Myth: Wukong',
      'Black Myth: Wukong - Deluxe Edition',
      'Star Wars Outlaws',
      "Dragon's Dogma 2",
      "Assassin's Creed Shadows",
      'Persona 3 Reload',
      'Borderlands 4',
      'Watch Dogs',
      'Life Is Strange',
      'Far Cry 6',
      'Persona 4 Golden',
      'Zombie Army 4: Dead War',
      'Clair Obscur: Expedition 33',
      'Avowed',
      'Call of Duty: Ghosts',
      'Call of Duty: Black Ops II',
    ]

    for (const title of liveCrackedTitles) {
      const intel = await igdbService.resolveCrackIntel(title)
      assert.equal(intel.status, 'cracked', `Expected ${title} to resolve as cracked`)
      assert.isNotNull(intel.sceneGroup, `Expected ${title} to have a scene group`)
    }
  }).timeout(35000)

  test('normalizeTitleKey deduplicates curly quotes, punctuation, and extra spaces identically', ({
    assert,
  }) => {
    assert.equal(
      igdbService.normalizeTitleKey('Assassin’s Creed: Shadows'),
      igdbService.normalizeTitleKey("assassin's creed shadows")
    )
    assert.equal(
      igdbService.normalizeTitleKey('  Cyberpunk   2077 — Phantom Liberty! '),
      igdbService.normalizeTitleKey('cyberpunk 2077: phantom liberty')
    )
    assert.equal(
      igdbService.normalizeTitleKey('S.T.A.L.K.E.R. 2: Heart of Chornobyl'),
      's t a l k e r 2 heart of chornobyl'
    )
  })
})
