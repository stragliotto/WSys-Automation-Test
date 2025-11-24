// ***********************************************************
// This example support/e2e.js is processed and
// loaded automatically before your test files.
//
// This is a great place to put global configuration and
// behavior that modifies Cypress.
//
// You can change the location of this file or turn off
// automatically serving support files with the
// 'supportFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/configuration
// ***********************************************************

// Import commands.js using ES2015 syntax:

import './commands/auth';
import './commands/select-genericos';
import './commands/click-genericos';
import './commands/auto-complete-clear';
import './commands/input-genericos';
import './commands/log-commands';
import './commands/diversos';
import 'cypress-wait-until';
import 'cypress-file-upload';
import "cypress-real-events";
