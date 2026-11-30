import { defineMeta } from '../../lib/meta';
export const ToastMeta = defineMeta({ name: 'Toast', tier: 'T3', status: 'stable', radix: 'Toast', element: 'void-toast', css: '@void-ds/css/components/toast.css',
  description: 'Transient notification. Overlay card with a hairline ring; tone shows only in the icon; plain-button actions; inverted variant.',
  anatomy: { viewport: '.void-toast-viewport', root: '.void-toast', title: '.void-toast__title', description: '.void-toast__description', actions: '.void-toast__actions', close: '.void-toast__close' },
  props: { tone: { type: 'Tone', values: ['neutral', 'info', 'success', 'warning', 'danger'], attribute: 'data-tone', description: 'Icon colour and default icon.' }, variant: { type: "'default' | 'inverted'", values: ['default', 'inverted'], attribute: 'data-variant', description: 'Inverted = text-strong surface.' }, duration: { type: 'number', default: '5000', description: 'Auto-dismiss (ms).' } },
  states: ['open', 'with-actions', 'inverted', 'swipe'],
  a11y: { keyboard: { 'F8': 'focus the viewport', Esc: 'dismiss focused toast' }, notes: ['Radix announces toasts politely; type="foreground" for urgent ones.', 'Give every ToastAction an altText.'] },
  do: ['Use useToast() for results of user actions.'], dont: ["Don't put critical, must-read information only in a toast."] });
