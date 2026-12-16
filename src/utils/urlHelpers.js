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

const splitParams = (query) => (query || '').split('&').filter(Boolean);

const paramKey = (param) => param.split('=')[0].toLowerCase();

// Split a URL into its path, query string and #fragment
export const splitURL = (url) => {
  const [, path, query = '', hash = ''] = url.match(/^([^?#]*)(?:\?([^#]*))?(#.*)?$/s);
  return { path, query, hash };
};

export const isHenryScheinURL = (url) => /henryschein|kentexpress/i.test(url);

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

  const { path: basePath, query, hash } = splitURL(baseUrl);
  let path = basePath;
  const queryParams = [];

  if (isHenrySchein) {
    if (formType === 'gep' && items) {
      path = path.replace(/\/search\/?$/, `/search/${formatGepItems(items)}`);
      queryParams.push('type=products', 'exactsearch=false');
    } else if (items) {
      queryParams.push(`productid=${items}`);
    }

    // Generic URLs only include promo on OneWeb
    if (promo && (!isGeneric || formType === 'oneweb')) {
      queryParams.push(`promocode=${promo}`);
    }
    if (pricing && pricing !== 'dp=false' && formType === 'oneweb') {
      queryParams.push(pricing);
    }
    if (isGeneric && division && formType === 'oneweb') {
      queryParams.push(`cdivid=${division}`);
    }
  }

  // Channel parameters (utm_source and utm_medium, or fromDy)
  queryParams.push(...splitParams(urlPart));

  if (!isGeneric) {
    if (dateProjectJob && !dateProjectJob.includes('undefined')) {
      queryParams.push(...splitParams(dateProjectJob));
    }
    if (contentUtm) {
      queryParams.push(`utm_content=${contentUtm}`);
    }
    if (division) {
      queryParams.push(`utm_term=${division}`);
      // Only add cdivid if not GEP form
      if (formType !== 'gep') {
        queryParams.push(`cdivid=${division}`);
      }
    }
  }

  // Keep parameters already on the page URL, unless the form sets the same one
  const addedKeys = new Set(queryParams.map(paramKey));
  const existingParams = splitParams(query).filter(param => !addedKeys.has(paramKey(param)));
  const allParams = [...existingParams, ...queryParams];

  return `${path}${allParams.length > 0 ? `?${allParams.join('&')}` : ''}${hash}`;
};
