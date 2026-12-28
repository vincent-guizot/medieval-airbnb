export function createActivitySources(repo) {
  const bookingActivitySource = {
    async collect(limit = 5) {
      const bookings = await repo.listBookings();
      return bookings.slice(0, limit).map((booking) => ({
        id: `booking-${booking.id}`,
        type: booking.status === 'Cancelled' ? 'BOOKING_CANCELLED' : 'BOOKING_CREATED',
        entity: 'Booking',
        title: booking.referenceCode,
        description: `Booking ${booking.status.toUpperCase()}`,
        createdAt: booking.updatedAt || booking.createdAt,
      }));
    },
  };

  const userActivitySource = {
    async collect(limit = 5) {
      const users = await repo.listUsers();
      return users.slice(0, limit).map((user) => ({
        id: `user-${user.id}`,
        type: 'USER_REGISTERED',
        entity: 'User',
        title: user.username ? `@${user.username}` : user.id.slice(0, 8),
        description: `Account ${user.role}`,
        createdAt: user.createdAt,
      }));
    },
  };

  return [bookingActivitySource, userActivitySource];
}
