import * as migration_20261130_061937_initial from './20261130_061937_initial';

export const migrations = [
  {
    up: migration_20261130_061937_initial.up,
    down: migration_20261130_061937_initial.down,
    name: '20261130_061937_initial'
  },
];
