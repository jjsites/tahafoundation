import * as migration_20261130_064012_initial from './20261130_064012_initial';

export const migrations = [
  {
    up: migration_20261130_064012_initial.up,
    down: migration_20261130_064012_initial.down,
    name: '20261130_064012_initial'
  },
];
