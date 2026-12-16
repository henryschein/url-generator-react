import { urlCategories } from '../data/urlCategories';
import { COUNTRY_CONFIG } from '../data/countries';
import { divisions } from '../data/divisions';
import { isHenryScheinURL, splitURL } from './urlHelpers';

const same = (a, b) => (a || '').toLowerCase() === (b || '').toLowerCase();

const decode = (value) => {
  const spaced = value.replace(/\+/g, ' ');
  try {
    return decodeURIComponent(spaced).trim();
  } catch {
    return spaced.trim();
  }
};

const readParams = (query) => query.split('&').filter(Boolean).map(raw => {
  const [key, ...rest] = raw.split('=');
  return { raw, key: key.toLowerCase(), value: decode(rest.join('=')) };
});

// Every channel checkbox, with the tags it writes
const channels = urlCategories.flatMap(group => group.subcategories.flatMap(sub =>
  (sub.tier2 || [sub]).map(leaf => {
    const tags = Object.fromEntries(readParams(leaf.urls[0]).map(p => [p.key, p.value]));
    return {
      group,
      keys: sub.tier2 ? [sub.key, leaf.key] : [leaf.key],
      label: [...new Set([group.category, sub.name, leaf.name])].join(' › '),
      source: tags.utm_source,
      medium: tags.utm_medium,
      content: leaf.contentutm?.[0] || ''
    };
  })
)).filter(channel => channel.medium);

// Reads "host" and first folder, ignoring www, www1 and so on
const readLocation = (path) => {
  const [host, folder = ''] = path.toLowerCase().replace(/^https?:\/\//, '').split('/');
  return { host: host.replace(/^www\d*\./, ''), folder };
};

const findSite = (path) => {
  const { host, folder } = readLocation(path);
  const sites = Object.entries(COUNTRY_CONFIG).flatMap(([formType, countries]) =>
    Object.entries(countries).map(([country, { url }]) => ({ formType, country, ...readLocation(url) }))
  ).filter(site => site.host === host);

  const exact = sites.find(site => site.folder === folder);
  if (exact) return { formType: exact.formType, country: exact.country };

  // Unknown folder: only use what every page on this host has in common
  const countries = new Set(sites.map(site => site.country));
  return {
    formType: /\.aspx$/i.test(path) && sites.length > 0 ? 'oneweb' : undefined,
    country: countries.size === 1 ? [...countries][0] : undefined
  };
};

// GEP search pages hold item codes in the path: /search/123,456 or /search/"123""456"
const readSearchItems = (path) => {
  const match = path.match(/^(.*\/search\/)([^/]+)\/?$/i);
  if (!match) return null;
  const text = decode(match[2]);
  const codes = /^("[^"]+"\s*)+$/.test(text)
    ? [...text.matchAll(/"([^"]+)"/g)].map(m => m[1].trim())
    : text.split(',').map(code => code.trim()).filter(Boolean);
  const isItemCode = (code) => /^[a-z0-9-]{1,10}$/i.test(code) && (code.match(/\d/g) || []).length >= 3;
  return codes.length > 0 && codes.every(isItemCode) ? { path: match[1], items: codes.join(',') } : null;
};

// "20261215-cadcam-26ds2931" → date, project and job number
const readCampaign = (campaign) => {
  const match = campaign.match(/^(\d{4})(\d{2})(\d{2})-(.+)-([^-]+)$/);
  if (!match) return null;
  const [, year, month, day, project, jobNumber] = match;
  const date = `${year}-${month}-${day}`;
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) return null;
  return { date, project, jobNumber };
};

// Matches source, medium and content to a channel, plus any field that channel needs
const findChannel = (source, medium, content) => {
  if (same(medium, 'referral') && same(content, 'WebsiteLinkingAgreement') && source) {
    const channel = channels.find(c => c.group.key === 'WebsiteLinkingAgreement');
    return { channel, field: ['webLinkVendorName', 'Vendor Name', source] };
  }

  const publication = source.match(/^TradePublication-(.+)$/i);
  if (publication) {
    const channel = channels.find(c => c.group.key === 'TradePublication' && same(c.medium, medium));
    return channel && {
      channel,
      field: ['tradePublicationName', 'Trade Publication Name', publication[1]],
      extraField: content && ['tradePublicationLink', 'Trade Publication Link Name', content]
    };
  }

  const candidates = channels.filter(c => same(c.source, source) && same(c.medium, medium));
  const [first] = candidates;
  if (!first) return null;
  if (first.group.key === 'QRCode') {
    return { channel: first, field: content && ['qrCodeContent', 'QR Code Content', content] };
  }
  if (first.group.key === 'VanityURLs') {
    const vanity = content.replace(/^vanityurl/i, '');
    return { channel: first, field: vanity && ['vanity', 'Vanity URL', vanity] };
  }

  const exact = candidates.find(c => same(c.content, content));
  if (exact) return { channel: exact };
  // One possible channel is still a safe match; several are not
  return candidates.length === 1 ? { channel: first, replacedContent: content } : null;
};

/**
 * Works out which form fields a tagged link came from.
 * Returns null when the text isn't a link or has nothing to fill in.
 */
export const parseTaggedURL = (text, currentFormType) => {
  const url = text.trim();
  if (!/^(https?:\/\/|www\.)\S+$/i.test(url)) return null;

  const { path, query, hash } = splitURL(url);
  const params = readParams(query);
  const used = new Set();
  const take = (key) => {
    const matches = params.filter(p => p.key === key);
    matches.forEach(p => used.add(p));
    return matches.find(p => p.value)?.value || '';
  };

  const site = findSite(path);
  const formType = site.formType || currentFormType;
  const isOneWeb = formType === 'oneweb';
  const fields = [];
  const issues = [];
  // `display` is the wording the form shows, when it differs from the stored value
  const addField = (name, label, value, display = value) => fields.push({ name, label, value, display });
  let cleanPath = path;

  if (isHenryScheinURL(path)) {
    const search = isOneWeb ? null : readSearchItems(path);
    if (search) {
      cleanPath = search.path;
      addField('items', 'Item Codes', search.items);
      // The generator adds these back
      take('type');
      take('exactsearch');
    }
    if (isOneWeb) {
      const items = take('productid').replace(/\s/g, '');
      if (items) addField('items', 'Item Codes', items);
      const promo = take('promocode');
      if (promo) addField('promo', 'Promo Code', promo);
      const pricing = params.find(p => p.key === 'dp' && /^(true|false)$/i.test(p.value));
      if (pricing) {
        take('dp');
        const isShown = same(pricing.value, 'true');
        addField('pricing', 'Show Pricing?', `dp=${isShown}`, isShown ? 'Yes' : 'No');
      }
    }
  }

  const source = take('utm_source');
  const medium = take('utm_medium');
  const content = take('utm_content');
  const campaign = take('utm_campaign');
  const term = take('utm_term');
  const oneWebDivision = isOneWeb ? take('cdivid') : '';

  const match = findChannel(source, medium, content);
  const isMarketo = Boolean(match?.channel.group.requiresMarketo) || /^marketo(scs|mktg)$/i.test(source);

  if (campaign) {
    const parts = isMarketo ? null : readCampaign(campaign);
    if (isMarketo) {
      addField('marketoFolderName', 'Marketo Folder', campaign);
    } else if (parts) {
      addField('date', 'Date', parts.date);
      addField('project', 'Project Name', parts.project);
      addField('jobNumber', 'Job Number', parts.jobNumber);
    } else {
      issues.push(`The campaign “${campaign}” isn't in the date-project-job number format, so it can't fill in those fields.`);
    }
  }

  const divisionText = term || oneWebDivision;
  if (divisionText) {
    const division = divisions.find(d => same(d.value, divisionText));
    if (division) {
      addField('division', 'Division', division.value, division.label);
    } else {
      issues.push(`“${divisionText}” isn't in the Division list, so it can't fill in that field.`);
    }
    if (term && oneWebDivision && !same(term, oneWebDivision)) {
      issues.push(`The link has two divisions, “${term}” and “${oneWebDivision}”. Only “${term}” will be used.`);
    }
  }

  let channel = null;
  if (match) {
    channel = { keys: match.channel.keys, label: match.channel.label };
    [match.field, match.extraField].filter(Boolean).forEach(field => addField(...field));
    if (match.replacedContent) {
      issues.push(`The link content “${match.replacedContent}” will change to “${match.channel.content}”, the standard tag for this channel.`);
    }
  } else if (source || medium || content) {
    const tags = [source, medium, content].filter(Boolean).join(' / ');
    issues.push(`No channel matches “${tags}”. Choose one in Filters yourself.`);
  } else if (formType === 'gep' && params.some(p => p.key === 'fromdy' && same(p.value, 'true'))) {
    take('fromdy');
    channel = { keys: ['DynamicYieldWebAds'], label: 'Dynamic Yield Web Ads' };
  }

  if (fields.length === 0 && !channel && issues.length === 0) return null;

  // Anything the form has no field for stays on the page URL
  const kept = params.filter(p => !used.has(p)).map(p => p.raw);
  return {
    link: url,
    pageUrl: `${cleanPath}${kept.length > 0 ? `?${kept.join('&')}` : ''}${hash}`,
    formType,
    country: site.country,
    fields,
    channel,
    isMarketo,
    issues
  };
};

