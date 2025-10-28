declare var $: any;
declare var jQuery: any;

interface JQuery {
  slimScroll?(options?: any): JQuery;
}

declare module 'feather-icons';

declare global {
  interface Window {
    $: any;
    jQuery: any;
  }
}

export {};
declare module 'feather-icons';
