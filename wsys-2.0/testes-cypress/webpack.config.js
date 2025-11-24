const path = require('path');

module.exports = {
  resolve: {
    alias: {
      '@commands': path.resolve(__dirname, 'cypress/support/commands'),
      '@utils': path.resolve(__dirname, 'cypress/support/utils'),
      '@fixtures': path.resolve(__dirname, 'cypress/fixtures'),
      '@logs': path.resolve(__dirname, 'cypress/logs'),
    }
  }
};
