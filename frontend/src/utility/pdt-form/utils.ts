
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
  const title = label.split(" ").map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  switch (type) {
    case 'numeric':
      return [
        {
          title,
          type  : 'number',
          unit   : payload.numeric?.unit,
          description: payload.labelDescription
        },
        ''
      ];

    case 'string':
      return [{ title, type: 'string', description: payload.labelDescription }, ''];

    case 'text':
      return [
        {
          title,
          type      : 'string',
          format    : 'textarea',
          maxLength : payload.textField.mode === 'rich' ? 5000 : 200,
          description: payload.labelDescription
        },
        ''
      ];

    case 'datetime':
      return [{
        title,
        type  : 'date',
        format: payload.dateTime.format,
        description: payload.labelDescription
      }, ''];

    case 'boolean':
      const description = payload[`${label}_description`] ?? '';
      return [{
        title: label,
        type : 'boolean',
        enum : ['True', 'False'],
        description                       
      }, payload.boolean?.value ? 'True' : 'False'];

    case 'attachments': {
      const cmType = payload.attachFormat === 'pdf'
        ? 'application/pdf'
        : 'image/*';
    
      return [
        {
          title,
          type            : 'string',
          contentMediaType: cmType,
          description: payload.labelDescription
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
            title,
            type: 'array',
            items: {
              type:
                payload.enumeration.dataType === 'numeric'
                  ? 'number'
                  : 'string',
              enum: options
            },
            uniqueItems: true,
            maxItems: options.length,
            description: payload.labelDescription
          },
          [] 
        ];
      } else {
        return [
          {
            title,
            type:
              payload.enumeration.dataType === 'numeric'
                ? 'number'
                : 'string',
            enum: options,
            maxItems: 1,
            description: payload.description
          },
          '' 
        ];
      }
    }
    

  }
}
