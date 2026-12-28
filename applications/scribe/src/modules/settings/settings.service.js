import { BOOKING_STATUS } from '../../constants/index.js';
import { DEFAULT_APP_SETTINGS } from '../../database/seed-data.js';

export function createSettingsService({ repo }) {
  async function getSettingsAndSummary() {
    const [settings, properties, bookings, users] = await Promise.all([
      repo.getAppSettings(),
      repo.listProperties(),
      repo.listBookings(),
      repo.listUsers(),
    ]);

    const revenue = bookings.reduce(
      (sum, b) => sum + (b.status === BOOKING_STATUS.CANCELLED ? 0 : b.total),
      0,
    );

    return {
      settings,
      summary: {
        propertiesCount: properties.length,
        bookingsCount: bookings.length,
        usersCount: users.length,
        revenue,
        currency: 'IDR',
      },
    };
  }

  async function updateSettings(body) {
    if (body.resetDefaults) {
      return repo.saveAppSettings({ ...DEFAULT_APP_SETTINGS });
    }
    const { resetDefaults: _unused, ...patch } = body;
    return repo.saveAppSettings(patch);
  }

  return {
    getSettingsAndSummary,
    updateSettings,
  };
}
