'use strict';

const fs = require('node:fs');
const path = require('node:path');
const Sequelize = require('sequelize');
const process = require('node:process');

const basename = path.basename(__filename);
const env = process.env.NODE_ENV || 'development';
const configMap = require('../config/config.cjs');
const config = configMap[env] || configMap.development;

function createModels(connectionUrl = null) {
  const targetUrl = connectionUrl || process.env.DATABASE_URL || config.url;
  const needsSsl = /\.neon\.tech\b/i.test(targetUrl) || /sslmode=require/i.test(targetUrl);
  const sequelize = new Sequelize(targetUrl, {
    dialect: 'postgres',
    logging: false,
    dialectOptions: needsSsl
      ? {
          ssl: {
            require: true,
            rejectUnauthorized: false,
          },
        }
      : {},
  });

  const db = {};
  const files = fs
    .readdirSync(__dirname)
    .filter((file) => file.indexOf('.') !== 0 && file !== basename && file.endsWith('.cjs'));

  for (const file of files) {
    const defineModel = require(path.join(__dirname, file));
    const model = defineModel(sequelize, Sequelize.DataTypes);
    db[model.name] = model;
  }

  for (const modelName of Object.keys(db)) {
    if (typeof db[modelName].associate === 'function') {
      db[modelName].associate(db);
    }
  }

  db.sequelize = sequelize;
  db.Sequelize = Sequelize;
  return db;
}

module.exports = {
  createModels,
};
