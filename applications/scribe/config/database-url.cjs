'use strict';

function fallbackUrl(environment) {
  const database = environment === 'test' ? 'manor_db_test' : 'manor_db';
  return `postgresql://postgres:postgres@localhost:1000/${database}`;
}

module.exports = { fallbackUrl };
