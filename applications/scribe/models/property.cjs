'use strict';

module.exports = (sequelize, DataTypes) => {
  const Property = sequelize.define(
    'Property',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      slug: {
        type: DataTypes.STRING(120),
        allowNull: false,
        unique: true,
      },
      ownerId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'owner_id',
      },
      name: {
        type: DataTypes.STRING(120),
        allowNull: false,
      },
      place: {
        type: DataTypes.STRING(120),
        allowNull: false,
      },
      type: {
        type: DataTypes.STRING(48),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      price: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      currency: {
        type: DataTypes.STRING(8),
        allowNull: false,
        defaultValue: 'IDR',
      },
      capacity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 2,
      },
      rating: {
        type: DataTypes.FLOAT,
        allowNull: false,
        defaultValue: 4.8,
      },
      image: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      roomName: {
        type: DataTypes.STRING(80),
        allowNull: true,
        field: 'room_name',
      },
      bed: {
        type: DataTypes.STRING(80),
        allowNull: true,
      },
      amenities: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: [],
      },
      rooms: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: [],
      },
      blockedDates: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: [],
        field: 'blocked_dates',
      },
      status: {
        type: DataTypes.STRING(24),
        allowNull: false,
        defaultValue: 'Active',
      },
    },
    {
      tableName: 'properties',
      underscored: true,
      timestamps: true,
    },
  );

  Property.associate = (models) => {
    Property.belongsTo(models.User, { foreignKey: 'ownerId', as: 'owner' });
    Property.hasMany(models.Booking, { foreignKey: 'propertyId', as: 'bookings' });
    Property.hasMany(models.Invitation, { foreignKey: 'propertyId', as: 'invitations' });
  };

  return Property;
};
