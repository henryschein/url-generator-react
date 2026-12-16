import { useCallback, useEffect, useState } from 'react';
import { parseTaggedURL } from '../utils/parseTaggedURL';
import { animateFill } from '../utils/animateFill';

// These always have a value, so changing them doesn't replace anything the user typed
const FIELDS_WITH_DEFAULTS = ['division', 'pricing'];

const findReplacement = (field, formData) => {
  const current = formData[field.name] || '';
  const changed = current.toLowerCase() !== field.value.toLowerCase();
  return current && changed && !FIELDS_WITH_DEFAULTS.includes(field.name) ? current : null;
};

/**
 * Fills the form from a tagged link pasted into the Page URL field. It happens right away
 * when everything matches; otherwise `pending` holds the details for the user to confirm.
 */
export const useLinkImport = ({ formData, selectedGroups, replaceFormData, setSelectedGroups }) => {
  const [pending, setPending] = useState(null);
  const [lastImport, setLastImport] = useState(null);

  const fillForm = useCallback((parsed, delay = 0) => {
    const values = Object.fromEntries(parsed.fields.map(field => [field.name, field.value]));
    const channelKeys = parsed.channel?.keys || [];

    replaceFormData({
      ...formData,
      ...values,
      pageUrl: parsed.pageUrl,
      formType: parsed.formType,
      country: parsed.country || formData.country
    });
    setSelectedGroups({
      ...selectedGroups,
      ...Object.fromEntries(channelKeys.map(key => [key, true]))
    });
    setLastImport({
      before: { formData, selectedGroups },
      count: parsed.fields.length + (parsed.channel ? 1 : 0),
      parsed,
      delay
    });
    setPending(null);
  }, [formData, selectedGroups, replaceFormData, setSelectedGroups]);

  // Runs after the filled form has rendered, so newly shown fields can be found
  useEffect(() => {
    if (!lastImport) return undefined;
    return animateFill(lastImport.parsed, lastImport.delay);
  }, [lastImport]);

  const handlePaste = useCallback((e) => {
    const parsed = parseTaggedURL(e.clipboardData.getData('text'), formData.formType);
    if (!parsed) return;
    e.preventDefault();

    const fields = parsed.fields.map(field => ({ ...field, replaces: findReplacement(field, formData) }));
    const issues = [...parsed.issues];
    if (parsed.isMarketo && !(formData.date && formData.project && formData.jobNumber)) {
      issues.push("Marketo links don't include the date, project or job number. Enter those fields yourself to generate links.");
    }

    if (issues.length > 0 || fields.some(field => field.replaces)) {
      setPending({ ...parsed, fields, issues });
    } else {
      fillForm(parsed);
    }
  }, [formData, fillForm]);

  // Wait for the popup to fade out before animating
  const confirm = () => fillForm(pending, 300);

  const keepLink = () => {
    replaceFormData({ ...formData, pageUrl: pending.link });
    setLastImport(null);
    setPending(null);
  };

  const undo = () => {
    replaceFormData(lastImport.before.formData);
    setSelectedGroups(lastImport.before.selectedGroups);
    setLastImport(null);
  };

  const clearStatus = useCallback(() => setLastImport(null), []);

  return {
    pending,
    filledCount: lastImport?.count || 0,
    handlePaste,
    confirm,
    keepLink,
    cancel: () => setPending(null),
    undo,
    clearStatus
  };
};
