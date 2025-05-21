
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
      return [
        {
          title     : label,
          type      : 'string',
          format    : 'textarea',
          maxLength : payload.textField.mode === 'rich' ? 5000 : 200
        },
        ''
      ];

    case 'datetime':
      return [{
        title : label,
        type  : 'date',
        format: payload.dateTime.format
      }, ''];

    case 'boolean':
      return [{
        title: label,
        type : 'boolean',
        enum : ['True', 'False']
      }, payload.boolean?.value ? 'True' : 'False'];

    case 'attachments': {
      const cmType = payload.attachFormat === 'pdf'
        ? 'application/pdf'
        : 'image/*';
    
      return [
        {
          title           : label,
          type            : 'string',
          contentMediaType: cmType,
        },
        ''
      ];
    }
    
    case 'enum': {
      const options = payload.enumeration.options
        .map((o: string) => o.trim())
        .filter((o: string) => o !== '');
      console.log("options",options)
      if (payload.enumeration.mode === 'multi') {
        return [
          {
            title: label,
            type: 'array',
            items: {
              type:
                payload.enumeration.dataType === 'numeric'
                  ? 'number'
                  : 'string',
              enum: options
            },
            uniqueItems: true,
            maxItems: options.length
          },
          [] 
        ];
      } else {
        return [
          {
            title: label,
            type:
              payload.enumeration.dataType === 'numeric'
                ? 'number'
                : 'string',
            enum: options,
            maxItems: 1
          },
          '' 
        ];
      }
    }
    

  }
}
