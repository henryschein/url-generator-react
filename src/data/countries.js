import { flags } from '../assets/flags';

// Default page and item code format for each country, by platform
export const COUNTRY_CONFIG = {
  oneweb: {
    us: {
      label: 'United States',
      shortLabel: 'US',
      flag: flags.us,
      url: 'https://www.henryschein.com/us-en/shopping/products.aspx',
      itemCodePattern: /^\d{7}$/,
      itemCodeHelp: 'Comma-separated 7-digit codes (e.g., 5702440,1126402,1126403)'
    },
    uk: {
      label: 'United Kingdom',
      shortLabel: 'UK',
      flag: flags.uk,
      url: 'https://www.henryschein.co.uk/gb-en/shopping/products.aspx',
      itemCodePattern: /^[A-Za-z0-9]{1,10}$/,
      itemCodeHelp: 'Comma-separated item codes, can be alphanumeric (e.g., 0915,101025,1130364,H085413)'
    },
    kentExpress: {
      label: 'Kent Express',
      shortLabel: 'KE',
      flag: flags.uk,
      url: 'https://www.kentexpress.co.uk/gb-en/shopping/products.aspx',
      itemCodePattern: /^[A-Za-z0-9]{1,10}$/,
      itemCodeHelp: 'Comma-separated item codes, can be alphanumeric (e.g., KX228006,9792761,207388)'
    },
    ireland: {
      label: 'Ireland',
      shortLabel: 'IE',
      flag: flags.ie,
      url: 'https://www.henryschein.ie/ie-en/shopping/products.aspx',
      itemCodePattern: /^\d{7}$/,
      itemCodeHelp: 'Comma-separated 7-digit codes (e.g., 5702440,1126402,1126403)'
    },
    canadaEn: {
      label: 'Canada (English)',
      shortLabel: 'CA-EN',
      flag: flags.ca,
      url: 'https://www.henryschein.ca/ca-en/shopping/products.aspx',
      itemCodePattern: /^\d{6,7}$/,
      itemCodeHelp: 'Comma-separated 6 or 7-digit codes (e.g., 5702440,1126402,1126403)'
    },
    canadaFr: {
      label: 'Canada (Français)',
      shortLabel: 'CA-FR',
      flag: flags.ca,
      url: 'https://www.henryschein.ca/ca-fr/shopping/products.aspx',
      itemCodePattern: /^\d{6,7}$/,
      itemCodeHelp: 'Comma-separated 6 or 7-digit codes (e.g., 5702440,1126402,1126403)'
    },
    france: {
      label: 'France',
      shortLabel: 'FR-FR',
      flag: flags.fr,
      url: 'https://www.henryschein.fr/fr-fr/shopping/products.aspx',
      itemCodePattern: /^\d{3}-\d{4}$/,
      itemCodeHelp: 'Comma-separated codes in the format 878-0128, 123-4567, etc.'
    },
    netherlands: {
      label: 'Netherlands',
      shortLabel: 'NL',
      flag: flags.nl,
      url: 'https://www.henryschein.nl/nl-nl/shopping/products.aspx',
      itemCodePattern: /^\d{6}$/,
      itemCodeHelp: 'Comma-separated 6-digit codes (e.g., 570244,112640,112640)'
    }

  },
  gep: {
    us: {
      label: 'United States',
      shortLabel: 'US',
      flag: flags.us,
      url: 'https://www.henryschein.com/en-us/search/',
      itemCodePattern: /^\d{7}$/,
      itemCodeHelp: 'Comma-separated 7-digit codes (e.g., 5702440,1126402,1126403)'
    },
    uk: {
      label: 'United Kingdom',
      shortLabel: 'UK',
      flag: flags.uk,
      url: 'https://www.henryschein.co.uk/search/',
      itemCodePattern: /^[A-Za-z0-9]{1,10}$/,
      itemCodeHelp: 'Comma-separated item codes, can be alphanumeric (e.g., 0915,101025,1130364,H085413)'
    },
    kentExpress: {
      label: 'Kent Express',
      shortLabel: 'KE',
      flag: flags.uk,
      url: 'https://www.kentexpress.co.uk/search/',
      itemCodePattern: /^[A-Za-z0-9]{1,10}$/,
      itemCodeHelp: 'Comma-separated item codes, can be alphanumeric (e.g., KX228006,9792761,207388)'
    },
    ireland: {
      label: 'Ireland',
      shortLabel: 'IE',
      flag: flags.ie,
      url: 'https://www.henryschein.ie/search/',
      itemCodePattern: /^\d{7}$/,
      itemCodeHelp: 'Comma-separated 7-digit codes (e.g., 5702440,1126402,1126403)'
    },
    canadaEn: {
      label: 'Canada (English)',
      shortLabel: 'CA-EN',
      flag: flags.ca,
      url: 'https://www.henryschein.ca/en-ca/search/',
      itemCodePattern: /^\d{6,7}$/,
      itemCodeHelp: 'Comma-separated 6 or 7-digit codes (e.g., 5702440,1126402,1126403)'
    },
    canadaFr: {
      label: 'Canada (Français)',
      shortLabel: 'CA-FR',
      flag: flags.ca,
      url: 'https://www.henryschein.ca/fr-ca/search/',
      itemCodePattern: /^\d{6,7}$/,
      itemCodeHelp: 'Comma-separated 6 or 7-digit codes (e.g., 5702440,1126402,1126403)'
    },
    france: {
      label: 'France',
      shortLabel: 'FR-FR',
      flag: flags.fr,
      url: 'https://www.henryschein.fr/search/',
      itemCodePattern: /^\d{3}-\d{4}$/,
      itemCodeHelp: 'Comma-separated codes in the format 878-0128, 123-4567, etc.'
    },
    netherlands: {
      label: 'Netherlands (Staging)',
      shortLabel: 'NL',
      flag: flags.nl,
      url: 'https://www1.henryschein.nl/search/',
      itemCodePattern: /^\d{6}$/,
      itemCodeHelp: 'Comma-separated 6-digit codes (e.g., 570244,112640,112640)'
    },
  }
};
