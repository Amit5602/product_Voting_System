module.exports = {
  isRealtimeEnabled: () => process.env.ENABLE_REALTIME === 'true',
  isAnalyticsEnabled: () => process.env.ENABLE_ANALYTICS === 'true',
};


