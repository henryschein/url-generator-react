import { useState, useCallback } from 'react';
import { urlCategories } from '../data/urlCategories';
import { buildURL } from '../utils/urlHelpers';

export const useURLGenerator = (formData, selectedGroups) => {
  const [generatedUrls, setGeneratedUrls] = useState([]);

  const generateURLs = useCallback(() => {
    if (!formData.pageUrl) {
      setGeneratedUrls([]);
      return;
    }

    const urls = [];
    const baseUrl = formData.pageUrl.trim().toLowerCase();
    const items = formData.items.trim().replace(/\s/g, '');
    const promo = formData.promo.trim().toLowerCase();
    const date = formData.date.replace(/-/g, '');
    const project = formData.project.trim().replace(/\s/g, '').toLowerCase();
    const jobNumber = formData.jobNumber.trim().replace(/\s/g, '').toLowerCase();
    const division = formData.division;
    const pricing = formData.pricing;
    const vanity = formData.vanity.split('/').pop() || '';
    const dateProjectJob = `utm_campaign=${date}-${project}-${jobNumber}`;
    const isHenrySchein = baseUrl.includes('henryschein') || baseUrl.includes('kentexpress');
    const formType = formData.formType;

    // Check if we have minimum required fields for tagged URLs
    const hasRequiredUTMFields = date && project && jobNumber && division;

    // Untagged URL: only needs the base URL
    const buildGenericUrl = () => buildURL(baseUrl, {
      items,
      promo,
      pricing,
      urlPart: '',
      dateProjectJob: '',
      contentUtm: '',
      division,
      formType,
      isGeneric: true,
      isHenrySchein
    });

    urlCategories.forEach(group => {
      // For Generic URLs, ALWAYS generate if we have a base URL
      if (group.key === "Generic") {
        const categoryUrls = [];
        group.subcategories.forEach(sub => {
          if (selectedGroups[sub.key]) {
            categoryUrls.push({ subcategory: sub.name, name: sub.name, url: buildGenericUrl() });
          }
        });
        if (categoryUrls.length > 0) {
          urls.push({ category: group.category, urls: categoryUrls });
        }
        return;
      }

      // Dynamic Yield: GEP only, behaves like generic but appends fromDy=true
      if (group.key === "DynamicYieldWebAds") {
        if (formType !== 'gep') return;
        const categoryUrls = [];
        group.subcategories.forEach(sub => {
          if (selectedGroups[sub.key]) {
            const genericUrl = buildURL(baseUrl, {
              items,
              promo,
              pricing,
              urlPart: '',
              dateProjectJob: '',
              contentUtm: '',
              division: '',
              formType,
              isGeneric: true,
              isHenrySchein
            });
            // Append fromDy=true to whatever the generic URL produced
            const url = genericUrl.includes('?') 
              ? `${genericUrl}&fromDy=true` 
              : `${genericUrl}?fromDy=true`;
            categoryUrls.push({ subcategory: sub.name, name: sub.name, url });
          }
        });
        if (categoryUrls.length > 0) {
          urls.push({ category: group.category, urls: categoryUrls });
        }
        return;
      }
      // For all other groups, tagged URLs need the UTM fields plus any group-specific input
      const canGenerateTagged = hasRequiredUTMFields
        && !(group.requiresMarketo && !formData.marketoFolderName)
        && !(group.requiresQRContent && !formData.qrCodeContent)
        && !(group.requiresVendorName && !formData.webLinkVendorName)
        && !(group.requiresTradePub && !formData.tradePublicationName);

      const categoryUrls = [];

      group.subcategories.forEach(sub => {
        if (!selectedGroups[sub.key]) return;

        // Generic subcategories (e.g. QR Code) bypass the tagging requirements
        if (sub.isGeneric) {
          categoryUrls.push({ subcategory: sub.name, name: sub.name, url: buildGenericUrl() });
          return;
        }

        if (!canGenerateTagged) return;

        const processUrl = (urlPart, contentUtm, subName) => {
          let finalUrlPart = urlPart;
          let finalContentUtm = contentUtm;

          // Handle special cases
          if (group.key === "WebsiteLinkingAgreement") {
            finalUrlPart = `utm_source=${formData.webLinkVendorName}&${urlPart}`;
            finalContentUtm = 'WebsiteLinkingAgreement';
          } else if (group.key === "TradePublication") {
            finalUrlPart = `utm_source=TradePublication-${formData.tradePublicationName}${urlPart}`;
            finalContentUtm = formData.tradePublicationLink;
          } else if (group.key === "VanityURLs") {
            finalContentUtm = `${contentUtm}${vanity}`;
          } else if (group.key === "QRCode") {
            finalContentUtm = formData.qrCodeContent.replace(/\s/g, '');
          }

          // Use Marketo campaign if required
          const campaignString = group.requiresMarketo 
            ? `&utm_campaign=${formData.marketoFolderName}`
            : `&${dateProjectJob}`;

          return buildURL(baseUrl, {
            items,
            promo,
            pricing,
            urlPart: finalUrlPart,
            dateProjectJob: campaignString,
            contentUtm: finalContentUtm,
            division: group.key === "Generic" ? '' : division,
            formType,
            isGeneric: false,
            isHenrySchein
          });
        };

        if (sub.tier2) {
          sub.tier2.forEach(tier => {
            if (selectedGroups[tier.key]) {
              const url = processUrl(tier.urls[0], tier.contentutm?.[0], tier.name);
              categoryUrls.push({ subcategory: sub.name, name: tier.name, url });
            }
          });
        } else {
          const url = processUrl(sub.urls[0], sub.contentutm?.[0], sub.name);
          categoryUrls.push({ subcategory: sub.name, name: sub.name, url });
        }
      });

      if (categoryUrls.length > 0) {
        urls.push({ category: group.category, urls: categoryUrls });
      }
    });

    setGeneratedUrls(urls);
  }, [formData, selectedGroups]);

  // Generate URLs whenever formData or selectedGroups change
  // This is key: useCallback dependency array ensures generateURLs is updated
  // whenever these dependencies change, and the effect will re-run
  return { generatedUrls, generateURLs };
};