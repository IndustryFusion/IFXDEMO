
export const formatProductType = (uri: string): string => {
    if (!uri) return '';
    const slug = uri.substring(uri.lastIndexOf('/') + 1);
    return slug
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .split(/[\-_ ]+/)
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  };
  