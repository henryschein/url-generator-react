// How item codes are written in GEP search URLs (/search/<codes>)
const GEP_ITEM_FORMATS = {
  // /search/5702440,1126402
  comma: (codes) => codes.join(','),
  // Previous format: /search/"5702440""1126402" (quotes encoded as %22)
  quoted: (codes) => codes.map(code => `%22${code}%22`).join('')
};

// To revert to the previous format, change this to 'quoted'
const GEP_ITEM_FORMAT = 'comma';

const formatGepItems = (items) =>
  GEP_ITEM_FORMATS[GEP_ITEM_FORMAT](items.split(',').filter(Boolean));

// Sanitize URL by removing duplicate '&' and trailing '&' or '?'
function sanitizeURL(url) {
  if (!url.includes('?')) return url;
  
  let [base, queryString] = url.split('?');
  if (queryString) {
    // Remove duplicate & and clean up
    queryString = queryString
      .replace(/&+/g, '&') // Replace multiple & with single &
      .replace(/^&|&$/g, '') // Remove leading/trailing &
      .replace(/\?+$/g, ''); // Remove trailing ?
    
    return queryString ? `${base}?${queryString}` : base;
  }
  return base;
}

export const buildURL = (baseUrl, options) => {
  const {
    items,
    promo,
    pricing,
    urlPart,
    dateProjectJob,
    contentUtm,
    division,
    formType,
    isGeneric,
    isHenrySchein
  } = options;

  let finalUrl = '';
  let base = baseUrl;
  const hasExistingParams = base.includes('?');
  let queryParams = [];

  // Handle Generic (Untagged) URLs - ALWAYS generate these
  if (isGeneric) {
    if (isHenrySchein) {
      if (formType === 'gep' && items) {
        base = base.replace(/\/search\/?$/, `/search/${formatGepItems(items)}`);
        queryParams.push('type=products', 'exactsearch=false');
      } else if (items) {
        queryParams.push(`productid=${items}`);
      }

      // Add promo and pricing for OneWeb
    if (formType === 'oneweb') {
        if (promo) {
          queryParams.push(`promocode=${promo}`);
        }
        if (pricing && pricing !== 'dp=false') {
          queryParams.push(pricing);
        }
        if (division) {
          queryParams.push(`cdivid=${division}`);
        }
      }
    }

    // Build final URL
    finalUrl = queryParams.length > 0 ? `${base}?${queryParams.join('&')}` : base;
    return sanitizeURL(finalUrl);
  }

  // Handle Tagged URLs
  if (isHenrySchein) {
    if (formType === 'gep' && items) {
      base = base.replace(/\/search\/?$/, `/search/${formatGepItems(items)}`);
      queryParams.push('type=products', 'exactsearch=false');
    } else if (items) {
      queryParams.push(`productid=${items}`);
    }

    // Add promo and pricing
    if (promo) {
      queryParams.push(`promocode=${promo}`);
    }
    if (pricing && pricing !== 'dp=false' && formType === 'oneweb') {
      queryParams.push(pricing);
    }
  }

  // Add UTM parameters from urlPart
  if (urlPart) {
    const utmParams = urlPart.split('&').filter(param => param);
    queryParams.push(...utmParams);
  }

  // Add campaign
  if (dateProjectJob && !dateProjectJob.includes('undefined')) {
    const campaignParams = dateProjectJob.replace(/^&/, '').split('&').filter(param => param);
    queryParams.push(...campaignParams);
  }

  // Add content
  if (contentUtm) {
    queryParams.push(`utm_content=${contentUtm}`);
  }

  // Add division
  if (division) {
    queryParams.push(`utm_term=${division}`);
    // Only add cdivid if not GEP form
    if (formType !== 'gep') {
      queryParams.push(`cdivid=${division}`);
    }
  }

  // Build final URL
  finalUrl = queryParams.length > 0 ? `${base}?${queryParams.join('&')}` : base;
  return sanitizeURL(finalUrl);
};