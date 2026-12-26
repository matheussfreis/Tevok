import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ATLAS_LOCATION_BY_ID, ATLAS_LOCATIONS, ATLAS_ROUTES } from '../data/atlasData';
import {
  countDebatedLocations,
  filterAtlasLocations,
  getLocationCertainty,
  getLocationMacroRegion,
  getLocationPeriods,
} from './atlasUtils';

describe('Biblical Atlas Geographic Precision & Filters', () => {
  it('maintains valid SVG bounds and relative geographic accuracy for key pairs', () => {
    assert.ok(ATLAS_LOCATIONS.length >= 84, 'Must preserve full Atlas dataset');

    for (const loc of ATLAS_LOCATIONS) {
      assert.ok(loc.x >= 0 && loc.x <= 1000, `${loc.id} x out of bounds: ${loc.x}`);
      assert.ok(loc.y >= 0 && loc.y <= 620, `${loc.id} y out of bounds: ${loc.y}`);
    }

    // Geographic sanity checks (north = smaller y, east = larger x)
    const corinto = ATLAS_LOCATION_BY_ID['corinto'];
    const cencreia = ATLAS_LOCATION_BY_ID['cencreia'];
    const atenas = ATLAS_LOCATION_BY_ID['atenas'];
    assert.ok(cencreia.x > corinto.x && cencreia.x < atenas.x, 'Cencreia must lie east of Corinto and west of Atenas');
    assert.ok(Math.abs(cencreia.y - corinto.y) <= 4, 'Cencreia must be directly adjacent to Corinto');

    const samaria = ATLAS_LOCATION_BY_ID['samaria'];
    const siquem = ATLAS_LOCATION_BY_ID['siquem'];
    assert.ok(samaria.y < siquem.y && samaria.x < siquem.x, 'Samaria (Sebaste) must lie NW of Siquém');

    const jerusalem = ATLAS_LOCATION_BY_ID['jerusalem'];
    const betania = ATLAS_LOCATION_BY_ID['betania'];
    const belem = ATLAS_LOCATION_BY_ID['belem'];
    const hebrom = ATLAS_LOCATION_BY_ID['hebrom'];
    const berseba = ATLAS_LOCATION_BY_ID['berseba'];
    assert.ok(betania.x > jerusalem.x, 'Betânia lies east of Jerusalém');
    assert.ok(belem.y > jerusalem.y, 'Belém lies south of Jerusalém');
    assert.ok(hebrom.y > belem.y && berseba.y > hebrom.y, 'Hebrom and Berseba progress southward');

    const cafarnaum = ATLAS_LOCATION_BY_ID['cafarnaum'];
    const betsaida = ATLAS_LOCATION_BY_ID['betsaida'];
    const da = ATLAS_LOCATION_BY_ID['da'];
    assert.ok(da.y < cafarnaum.y, 'Dã lies north of Cafarnaum');
    assert.ok(betsaida.x > cafarnaum.x, 'Betsaida lies east of Cafarnaum');
  });

  it('differentiates homonymous places and flags debated/probable archaeological sites', () => {
    assert.ok(ATLAS_LOCATION_BY_ID['antioquia'].disambiguation);
    assert.ok(ATLAS_LOCATION_BY_ID['antioquia_pisidia'].disambiguation);
    assert.ok(ATLAS_LOCATION_BY_ID['cesareia_maritima'].disambiguation);
    assert.ok(ATLAS_LOCATION_BY_ID['cesareia_filipe'].disambiguation);
    assert.ok(ATLAS_LOCATION_BY_ID['betania'].disambiguation);
    assert.ok(ATLAS_LOCATION_BY_ID['belem'].disambiguation);

    assert.equal(getLocationCertainty(ATLAS_LOCATION_BY_ID['sinai']), 'debated');
    assert.equal(getLocationCertainty(ATLAS_LOCATION_BY_ID['emaus']), 'debated');
    assert.equal(getLocationCertainty(ATLAS_LOCATION_BY_ID['cana']), 'debated');
    assert.equal(getLocationCertainty(ATLAS_LOCATION_BY_ID['betsaida']), 'debated');
    assert.ok(countDebatedLocations() >= 7, 'Should flag debated/probable locations honestly');

    // Historical name changes documented
    assert.ok((ATLAS_LOCATION_BY_ID['jerusalem'].historicalNames ?? []).length >= 2);
    assert.ok((ATLAS_LOCATION_BY_ID['galileia'].historicalNames ?? []).length >= 2);
    assert.ok((ATLAS_LOCATION_BY_ID['betel'].historicalNames ?? []).some((n) => n.includes('Luz')));
  });

  it('filters locations cleanly by period, macro-region, historical names, and certainty', () => {
    const gospelsTerraSanta = filterAtlasLocations(ATLAS_LOCATIONS, {
      period: 'evangelhos',
      macroRegion: 'terra_santa',
      showCitiesAT: true,
      showCitiesNT: true,
    });
    assert.ok(gospelsTerraSanta.some((l) => l.id === 'cafarnaum'));
    assert.ok(!gospelsTerraSanta.some((l) => l.id === 'roma'));

    // Search matches historical names like "Quinerete" or "Luz"
    const quinerete = filterAtlasLocations(ATLAS_LOCATIONS, {
      period: 'all',
      macroRegion: 'all',
      showCitiesAT: true,
      showCitiesNT: true,
      query: 'Quinerete',
    });
    assert.ok(quinerete.some((l) => l.id === 'galileia'));

    const luz = filterAtlasLocations(ATLAS_LOCATIONS, {
      period: 'all',
      macroRegion: 'all',
      showCitiesAT: true,
      showCitiesNT: true,
      query: 'Luz',
    });
    assert.ok(luz.some((l) => l.id === 'betel'));

    // Every route references existing locations
    for (const r of ATLAS_ROUTES) {
      for (const stopId of r.stops) {
        assert.ok(ATLAS_LOCATION_BY_ID[stopId], `Route ${r.id} references unknown stop ${stopId}`);
      }
    }

    // Macro-region and period helpers return non-empty classifications for every place
    for (const loc of ATLAS_LOCATIONS) {
      assert.ok(getLocationPeriods(loc).length > 0);
      assert.ok(getLocationMacroRegion(loc).length > 0);
    }
  });
});
