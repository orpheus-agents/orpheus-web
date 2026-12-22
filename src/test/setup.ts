import { config } from '@vue/test-utils'
import { createTestI18n } from './i18n'

// jsdom has no modal dialogs; e2e covers the native focus trap and Escape.
HTMLDialogElement.prototype.showModal = function () { this.open = true }
HTMLDialogElement.prototype.close = function () { this.open = false; this.dispatchEvent(new Event('close')) }

config.global.plugins = [...(config.global.plugins ?? []), createTestI18n('en')]
