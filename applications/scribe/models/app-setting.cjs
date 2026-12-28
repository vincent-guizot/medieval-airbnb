'use strict';

module.exports = (sequelize, DataTypes) => {
  const AppSetting = sequelize.define(
    'AppSetting',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      key: {
        type: DataTypes.STRING(80),
        allowNull: false,
        unique: true,
      },
      value: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: {},
      },
    },
    {
      tableName: 'app_settings',
      underscored: true,
      timestamps: true,
    },
  );

  return AppSetting;
};
