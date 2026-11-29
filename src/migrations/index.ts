import * as migration_20261128_115217_initial from './20261128_115217_initial';

export const migrations = [
  {
    up: migration_20261128_115217_initial.up,
    down: migration_20261128_115217_initial.down,
    name: '20261128_115217_initial'
  },
];
