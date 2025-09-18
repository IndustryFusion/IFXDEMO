
import { useCallback, useRef } from "react";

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
            enum: options,
            uniqueItems: true,
            maxItems: options.length,
            description: payload.labelDescription,
            enumeration: payload.enumeration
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
            description: payload.description,
            enumeration: payload.enumeration
          },
          '' 
        ];
      }
    }
    

  }
}


const sortDeep = (v: any): any =>
  Array.isArray(v)
    ? v.map(sortDeep)
    : v && typeof v === "object"
    ? Object.keys(v)
        .sort()
        .reduce((o, k) => {
          o[k] = sortDeep(v[k]);
          return o;
        }, {} as any)
    : v;

const stable = (x: any) => JSON.stringify(sortDeep(x ?? null));

export function useDirtyPath(setIsDirty: (v: boolean) => void) {
  const baselineRef = useRef<Record<string, any>>({});
  const dirtyRef = useRef<Set<string>>(new Set());

  const setBaseline = useCallback(
    (obj: Record<string, any>) => {
      baselineRef.current = obj ?? {};
      dirtyRef.current.clear();
      setIsDirty(false);
    },
    [setIsDirty]
  );


  const applyChange = useCallback(
    (prev: Record<string, any> | undefined, next: Record<string, any>) => {
      const base = baselineRef.current || {};
      const keys = new Set<string>([
        ...Object.keys(prev || {}),
        ...Object.keys(next || {}),
      ]);

      let mutated = false;

      for (const k of keys) {
        if (prev?.[k] === next?.[k]) continue;

        const equalToBaseline = stable(next?.[k]) === stable(base?.[k]);
        if (equalToBaseline) {
          if (dirtyRef.current.delete(k)) mutated = true;
        } else {
          if (!dirtyRef.current.has(k)) {
            dirtyRef.current.add(k);
            mutated = true;
          }
        }
      }

      if (mutated) setIsDirty(dirtyRef.current.size > 0);
      return mutated;
    },
    [setIsDirty]
  );

  const hasChanges = useCallback(() => dirtyRef.current.size > 0, []);
  const dirtyKeys = useCallback(() => Array.from(dirtyRef.current), []);

  return { setBaseline, applyChange, hasChanges, dirtyKeys };
}
