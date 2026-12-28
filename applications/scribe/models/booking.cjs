'use strict';

module.exports = (sequelize, DataTypes) => {
  const Booking = sequelize.define(
    'Booking',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      referenceCode: {
        type: DataTypes.STRING(40),
        allowNull: false,
        unique: true,
        field: 'reference_code',
      },
      propertyId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'property_id',
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'user_id',
      },
      guestName: {
        type: DataTypes.STRING(120),
        allowNull: false,
        field: 'guest_name',
      },
      guestEmail: {
        type: DataTypes.STRING(180),
        allowNull: false,
        field: 'guest_email',
      },
      specialRequest: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'special_request',
      },
      checkIn: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        field: 'check_in',
      },
      checkOut: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        field: 'check_out',
      },
      guests: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 2,
      },
      roomIndex: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'room_index',
      },
      roomLabel: {
        type: DataTypes.STRING(80),
        allowNull: false,
        defaultValue: 'Entire accommodation',
        field: 'room_label',
      },
      nightlyRate: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'nightly_rate',
      },
      total: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      currency: {
        type: DataTypes.STRING(8),
        allowNull: false,
        defaultValue: 'IDR',
      },
      paymentMethod: {
        type: DataTypes.STRING(48),
        allowNull: false,
        defaultValue: 'Card',
        field: 'payment_method',
      },
      status: {
        type: DataTypes.STRING(24),
        allowNull: false,
        defaultValue: 'Upcoming',
      },
    },
    {
      tableName: 'bookings',
      underscored: true,
      timestamps: true,
    },
  );

  Booking.associate = (models) => {
    Booking.belongsTo(models.Property, { foreignKey: 'propertyId', as: 'property' });
    Booking.belongsTo(models.User, { foreignKey: 'userId', as: 'guest' });
  };

  return Booking;
};
