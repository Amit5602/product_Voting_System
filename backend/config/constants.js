
module.exports = {
  ALLOWED_CATEGORIES: ['electronics', 'fashion', 'lifestyle'],
  isAdminHeavyFeaturesEnabled: () =>
    process.env.ADMIN_HEAVY_FEATURES_ENABLED === 'true',

  isRealtimeEnabled: () =>
    process.env.ENABLE_REALTIME === 'true',

  isAnalyticsEnabled: () =>
    process.env.ENABLE_ANALYTICS === 'true'
};
