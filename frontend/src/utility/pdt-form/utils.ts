
export const formatProductType = (uri: string): string => {
    if (!uri) return '';
    const slug = uri.substring(uri.lastIndexOf('/') + 1);
    return slug
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .split(/[\-_ ]+/)
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  };
  

export function buildCustomProperty(payload:any) {
  const { type, label } = payload;

  switch (type) {
    case 'numeric':
      return [
        {
          title : label,
          type  : 'number',
          minimum: payload.numeric?.minValue
            ? Number(payload.numeric.minValue) : undefined,
          maximum: payload.numeric?.maxValue
            ? Number(payload.numeric.maxValue) : undefined,
          unit   : payload.numeric?.unit
        },
        ''
      ];

    case 'string':
      return [{ title: label, type: 'string' }, ''];

    case 'text':
      return [{
        title : label,
        type  : 'string',
        format: payload.textField.mode === 'rich' ? 'textarea' : 'text'
      }, ''];

    case 'datetime':
      return [{
        title : label,
        type  : 'date',
        format: payload.dateTime.format
      }, ''];

    case 'boolean':
      return [{
        title: label,
        type : 'string',
        enum : ['True', 'False']
      }, payload.boolean?.value ? 'True' : 'False'];

    case 'attachments': {
      const cmType =
        payload.contentMediaType ||
        (payload.attachments?.format === 'image' ? 'image/png' : 'application/pdf');
    
      return [
        {
          title           : label,
          type            : 'string',
          contentMediaType: cmType
        },
        ''
      ];
    }
      

    case 'enum':
      return [{
        title : label,
        type  : payload.enumeration.dataType === 'numeric' ? 'number' : 'string',
        enum  : payload.enumeration.options.filter((o:any )=> o.trim() !== ''),
        maxItems: payload.enumeration.mode === 'multi' ? undefined : 1
      }, payload.enumeration.mode === 'multi' ? [] : ''];

    case 'description':
      return [{
        title     : label,
        type      : 'string',
        format    : 'textarea',
        maxLength : 5000
      }, payload.description?.html ?? ''];
  }
}
