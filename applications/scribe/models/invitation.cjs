'use strict';

module.exports = (sequelize, DataTypes) => {
  const Invitation = sequelize.define(
    'Invitation',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      propertyId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'property_id',
      },
      hostId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'host_id',
      },
      memberId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'member_id',
      },
      status: {
        type: DataTypes.STRING(24),
        allowNull: false,
        defaultValue: 'Pending',
      },
    },
    {
      tableName: 'invitations',
      underscored: true,
      timestamps: true,
    },
  );

  Invitation.associate = (models) => {
    Invitation.belongsTo(models.Property, { foreignKey: 'propertyId', as: 'property' });
    Invitation.belongsTo(models.User, { foreignKey: 'hostId', as: 'host' });
    Invitation.belongsTo(models.User, { foreignKey: 'memberId', as: 'member' });
  };

  return Invitation;
};
