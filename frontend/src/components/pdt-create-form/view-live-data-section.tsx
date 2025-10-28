import '../../styles/pdt-form/view-live-data-section.css'

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Tooltip } from 'primereact/tooltip';
import * as SafeUnits from 'safe-units';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import { Dialog } from 'primereact/dialog';
import "@/styles/pdt-form/live-data-section.css";
import { useRouter } from "next/router";
import { Panel } from 'primereact/panel';
import InfoElement from '../form-fields/info';
import Image from 'next/image';
import { useTranslation } from 'next-i18next';

type SingleRow = { spType: string; spIndex: string; spText: string };
type MultiRow = { label: string; value: string };

const SAFE_UNIT_SYMBOLS: string[] = (() => {
    const symbols = new Set<string>();
    const collect = (obj: unknown): void => {
        Object.values(obj as Record<string, unknown>).forEach(v => {
            if (v && typeof v === 'object') {
                if ('symbol' in v && typeof (v as any).symbol === 'string') {
                    symbols.add((v as any).symbol);
                } else {
                    collect(v);
                }
            }
        });
    };
    collect(SafeUnits);
    return Array.from(symbols).sort();
})();

const FUNCTION_TOPICS = [
    { key: 'Eqaas', label: 'Eqaas' },
    { key: 'Production Sharing', label: 'Production Sharing' },
    { key: 'Predictive Maintenance', label: 'Predictive Maintenance' }
] as const;

const DATA_TYPE_OPTIONS = [
    { label: 'Literal', value: 'literal' },
    { label: 'Array', value: 'array' },
    { label: 'JSON', value: 'json' },
    { label: 'Binary', value: 'binary' }
];

function bindingMeta(protocol?: string | string[]) {
    const proto = Array.isArray(protocol) ? protocol[0] : protocol ?? '';
    switch (proto.toLowerCase()) {
        case 'opc-ua': return { header: 'Node ID', tip: 'e.g. ns=2;s=Device/Status/Speed' };
        case 'mqtt': return { header: 'Topic', tip: 'e.g. plant1/boiler1/pressure' };
        case 'modbus': return { header: 'Register Address', tip: 'e.g. 40001 or [FC=3, Addr=100]' };
        case 'http': return { header: 'Data Point Path', tip: 'e.g. GET /api/status?id=1' };
        default: return { header: 'Data Point Path', tip: 'Choose connectivity protocol first' };
    }
}

interface LiveDataSectionProps {
    schema: any;
    setSchema: any;
    formData: Record<string, any>;
    setFormData: (v: React.SetStateAction<Record<string, any>>) => void;
    toast: any;
    templates: Record<string, any>[];
    setAllComponentStatus: React.Dispatch<React.SetStateAction<Record<string, string>>>;

}

const ProductViewLiveDataSection: React.FC<LiveDataSectionProps> = ({ schema, formData, toast, templates, setAllComponentStatus }) => {
    const [customProps, setCustomProps] = useState<Record<string, any>>({});
    const [props, setProps] = useState<Record<string, any>>({});
    const allKeys = Object.keys(props);
    const [editorOpen, setEditorOpen] = useState(false);
    const [editCustomRow, setEditCustomRow] = useState<{
        topic: string;
        key: string;
    } | null>(null);
    const [initialData, setInitialData] = useState<{
        dataName: string;
        dataType: string | null;
        dataDescription: string;
        singleRows: SingleRow[];
        multiRows: MultiRow[];
        accuracy: number;
        unit: string | null;
        defaultModelValue: string;
    } | null>(null);
    const [editKey, setEditKey] = useState<string | null>(null);
    const [editHtml, setEditHtml] = useState<string>('');
    const quillContainerRef = useRef<HTMLDivElement | null>(null);
    const quillInstanceRef = useRef<Quill | null>(null);
    const [addDlgVisible, setAddDlgVisible] = useState(false);
    const [dlgTopic, setDlgTopic] = useState<string | null>(null);
    const router = useRouter();
    const readOnly = true;
    const [openPanels, setOpenPanels] = useState<Record<string, boolean>>({});
    const lastStatusRef = React.useRef<"complete" | "inComplete" | null>(null);
    const [accordionStates, setAccordionStates] = useState<{ [key: string]: boolean }>({});
    const { t } = useTranslation(['button', 'asset']);

    const checkBindingPointValue = (bindingPoint: string | Record<string,any> | Record<string,any>[]) => {
        if(Array.isArray(bindingPoint)) {
            return bindingPoint.some((value) => value.state === '' || value.path === '');
        } else if(typeof bindingPoint === "object") {
            return bindingPoint.state === '' || bindingPoint.path === '';
        } else {
            return bindingPoint === "null" || bindingPoint === '';
        }
    }

    const isVisibleRow = (k: string): boolean => {
        const p = props[k];
        
        const formValue = formData[k];
        const isCustomLiveDataField = formValue && 
          typeof formValue === 'object' && 
          (formValue.dataType || formValue.bindingPoint !== undefined || formValue.accuracy !== undefined || formValue.unit !== undefined);
        
        if (!p || p.segment !== 'realtime') {
          if (isCustomLiveDataField) {
            return true;
          }
          return false;
        }

        const fts: string[] = Array.isArray(p.functionTopic)
        ? p.functionTopic
        : typeof p.functionTopic === 'string'
            ? [p.functionTopic]
            : [];

        return fts.some(t => dynamicTopics.includes(t));
  };
    
    useEffect(() => {
    if(allKeys) {
        const keys = allKeys.filter(isVisibleRow);
        const count = keys.reduce((acc, key) => {
        const value = formData[key];
        if (
            value &&
            !(typeof value === "string" && value === "NULL") &&
            !(Array.isArray(value) && !value.length) &&
            !(
            typeof value === "object" && value.bindingPoint && checkBindingPointValue(value.bindingPoint)
            )
        ) {
            return acc + 1; // Only count valid values
        }
        return acc;
        }, 0);
        console.log("count ",count)
        const newComponentStatus: "complete" | "inComplete" = count > 0 && count === keys.length ? "complete" : "inComplete"
    
        if (lastStatusRef.current !== newComponentStatus && setAllComponentStatus) {
        lastStatusRef.current = newComponentStatus;         
        setAllComponentStatus((p) => ({ ...p, "Live Data": newComponentStatus }));
        }
    }
    
    }, [allKeys, formData]);



    useEffect(() => {
        setProps({ ...(schema?.properties ?? {}), ...customProps });
    }, [schema, customProps]);

    function buildLiveDataPayload(
        props: Record<string, any>,
        formData: Record<string, any>
    ) {

        const payload: Record<string, any[]> = {};
        FUNCTION_TOPICS.forEach(t => (payload[t.key] = []));

        Object.keys(props).forEach(key => {
            const row = formData[key];
            if (!row) return;


            let ft = props[key]?.functionTopic;
            const topics: string[] = Array.isArray(ft)
                ? ft
                : typeof ft === 'string'
                    ? [ft]
                    : [];

            topics.forEach(tp => {
                if (payload[tp]) {
                    payload[tp].push({
                        propertyKey: key,
                        dataType: row.dataType,
                        bindingPoint: row.bindingPoint,
                        accuracy: row.accuracy,
                        conversionUnit: row.customUnit,
                        customConfig: row.customConfig ?? ''
                    });
                }
            });
        });

        return payload;
    }

    const unitOptions = useMemo(() => {
        const schemaUnits = allKeys
            .map(k => props[k]?.unit)
            .filter((u): u is string => typeof u === 'string' && u.trim() !== '');
        return Array.from(new Set([...schemaUnits, ...SAFE_UNIT_SYMBOLS]))
            .sort()
            .map(u => ({ label: u, value: u }));
    }, [schema]);

    const protocolChoice = formData['asset_communication_protocol'] as string | undefined;
    const { header: bindingHeader, tip: bindingTip } = bindingMeta(protocolChoice);

    const dynamicTopics = useMemo(() => {
        const topics = new Set<string>();
        topics.add("No Functional Topic");
        Object.keys(props).forEach(k => {
            const ft = props[k]?.functionTopic;
            if (Array.isArray(ft)) ft.forEach(t => topics.add(t));
            else if (typeof ft === 'string') topics.add(ft);
        });
        return Array.from(topics);
    }, [props]);

    const topicsMap = useMemo(() => {
        const map: Record<string, string[]> = {};
        map["No Functional Topic"] = [];
        dynamicTopics.forEach(t => { if (t !== "No Functional Topic") { map[t] = []; }});
        
        Object.keys(props).forEach(k => {
            const seg = props[k]?.segment;
            if (seg !== 'realtime') return;
            const fts = Array.isArray(props[k].functionTopic)
                ? props[k].functionTopic
                : typeof props[k].functionTopic === 'string'
                    ? [props[k].functionTopic]
                    : [];
            if (fts.length === 0 || fts.every(t => !t.trim())) {
                map["No Functional Topic"].push(k);
            }
            fts.forEach(tp => {
                if (map[tp]) map[tp].push(k);
            });
        });
        
        Object.keys(formData).forEach(k => {
            const formValue = formData[k];
            const isCustomLiveDataField = formValue && 
              typeof formValue === 'object' && 
              (formValue.dataType || formValue.bindingPoint !== undefined || formValue.accuracy !== undefined || formValue.unit !== undefined);
            
            if (props[k] || !isCustomLiveDataField) return;
            
            map["No Functional Topic"].push(k);
        });
        
        return map;
    }, [props, dynamicTopics, formData]);

    const onOpenEditor = (topic: string, key: string) => {
        setEditKey(`${topic}::${key}`);
        const current = formData?.[key]?.customConfig ?? '';
        setEditHtml(current);
        setEditorOpen(true);
    };

    const dpcHeader = (
        <div className="dpc-header">
            <span>{t("asset:data_config")}</span>
            <img
                src="/button_icons/checkmark-circle-02.svg"
                alt="Verified"
                className="checkmark-icon-connectivity"
            />
        </div>
    );
    const handleDialogShow = () => {
        if (quillContainerRef.current && !quillInstanceRef.current) {
            const quill = new Quill(quillContainerRef.current, {
                theme: 'snow',
                modules: { toolbar: false }
            });
            quillInstanceRef.current = quill;
            quill.on('text-change', () =>
                setEditHtml(quill.root.innerHTML)
            );
            quill.keyboard.addBinding(
                { key: 13, format: ['code-block'] },
                (range) => {
                    quill.insertText(range.index, '\n', Quill.sources.USER);
                    quill.setSelection(range.index + 1, Quill.sources.SILENT);
                }
            );
        }
        quillInstanceRef.current!.root.innerHTML = editHtml || '';
        quillInstanceRef.current!.format('code-block', true);
        quillInstanceRef.current!.focus();
        quillInstanceRef.current!.enable(false);
    };

    const handleDialogHide = () => {
        setEditorOpen(false);
        if (quillInstanceRef.current) {
            quillInstanceRef.current.off('text-change');
            quillInstanceRef.current = null;
        }
    };

    const handleToggle = (topic: string) => {
        setOpenPanels(prev => ({
            ...prev,
            [topic]: !prev[topic]
        }));
    };

    const toggleAccordion = (rowKey: string) => {
      setAccordionStates(prev => ({
        ...prev,
        [rowKey]: !prev[rowKey],
      }));
    };

    const renderCards = (topic: string) => {
        const isOpen = openPanels[topic] || false;
        const rows = topicsMap[topic];
        if (rows.length === 0) return null;
        const isFunctionalTopic = topic !== "No Functional Topic"

        const valueList = rows.map(k => ({
            key: k,
            row: formData?.[k] ?? {}
        }));

        const headerTemplate = () => (
            <div className="flex align-items-center justify-content-between my-3 cursor-pointer" onClick={() => handleToggle(topic)}>
                <div className='flex align-items-center gap-2'>
                    {isFunctionalTopic && <h3 className="funtion-topic m-0">
                       {t("live_data.function_topic")}
                    </h3>}
                    <div className={`topic-name ${isFunctionalTopic ? "" : "no_function"}`}>{topic}</div>
                    <InfoElement position='top' content={bindingTip} />
                </div>
                <button
                    className="custom-expand-button"
                    type="button"
                    aria-expanded={!isOpen}
                >
                    <img
                        src="/render-form/form_panel_icon.svg"
                        alt={!isOpen ? "Collapse" : "Expand"}
                        className={`custom-expand-icon ${!isOpen ? 'rotate-180' : ''}`}
                    />
                </button>
            </div>
        );

        const renderBindingPointValue = (value: any): React.ReactNode => {
            const renderItem = (item: any, idx: number) => {
                const state = item?.state === 'null' || !item?.state ? '--' : item.state;
                const path = item?.path === 'null' || !item?.path ? '--' : item.path;
                const map = item?.map === 'null' || !item?.map ? '--' : item.map;

                return (
                    <div key={idx} className="livedata_panel_value_cell_row">
                        <div className='flex align-items-center gap-2'><span> {t("asset:state")}</span> <span className='livedata_panel_value_cell_data'>{state}</span></div>
                        <div className='flex align-items-center gap-2'><span> {t("asset:path")}</span> <span className='livedata_panel_value_cell_data'>{path}</span></div>
                        <div className='flex align-items-center gap-2'><span> {t("asset:map")}</span> <span className='livedata_panel_value_cell_data'>{map}</span></div>
                    </div>
                );
            };

            if (Array.isArray(value)) {
                const isAccordionOpen = accordionStates[`${topic}-binding`] ?? false;
                return (
                    <div className='live_data_value_array'>
                        {isAccordionOpen && value.map((v, idx) => renderItem(v, idx))}
                        <button className='global-button is-link accordion_open_button' style={{ paddingBlock: "1.5px" }} onClick={() => toggleAccordion(`${topic}-binding`)}>
                            <div>{isAccordionOpen ? "Hide" : `Show ${value?.length}`} {t("asset:data_pts")}</div>
                            <Image src="/dropdown-icon-blue.svg" className={isAccordionOpen ? "rotate-180" : ""} width={18} height={18} alt='dropdown icon' />
                        </button>
                    </div>
                );
            } else if (typeof value === 'object' && value !== null) {
                return renderItem(value, 0);
            } else if (typeof value === 'string' && value !== 'null') {
                return (
                    <div className="livedata_panel_value_cell_data">
                        {value}
                    </div>
                );
            } else {
                return (
                    <div className="livedata_panel_value_cell_data">
                        --
                    </div>
                );
            }
        };


        return (
            <Panel
                key={topic}
                headerTemplate={headerTemplate}
                toggleable
                collapsed={isOpen}
                onToggle={(e) => handleToggle(topic)}
                className="view_livedata_panel"
            >
                <div className="view_livedata_panel_content">
                    {valueList.map((d) => {
                        const isCustom = !!props[d.key]?.isCustom;
                        const title = props[d.key]?.title ?? d.key;
                        const hasExpression = !!formData?.[d.key]?.customConfig?.trim();
                        const iconSrc = !hasExpression
                            ? '/button_icons/math-grey.svg'
                            : '/button_icons/math-blue.svg';
                        const iconClass = isCustom
                            ? 'cell-icon-code-large'
                            : 'cell-icon-code-small';
                        const bpTemplate = formData?.[d.key]?.bindingPoint || props[d.key]?.bindingPoint;

                        return (
                            <div className="view_livedata_panel_card" key={title}>
                                <div className="view_livedata_panel_card_header">
                                    <Tooltip target=".live_status_dot" className='sidebar_tooltip' style={{ marginTop: "-5px" }} />
                                    <div className={`live_status_dot ${isCustom ? 'is_grey' : ''}`} data-pr-tooltip={isCustom ? "Custom Data Point" : "Industry Fusion Standard"} data-pr-position="top"></div>
                                    <div>{title}</div>
                                </div>
                                <div className="view_livedata_panel_value_grid">
                                    <div className='view_livedata_panel_value_cell'>
                                        <div className='livedata_panel_value_title'>
                                            {t("asset:data_type")}
                                        </div>
                                        <div className="livedata_panel_value_cell_data">
                                            {d.row.dataType ?? 'literal'}
                                        </div>
                                    </div>
                                    <div className='view_livedata_panel_value_cell'>
                                        <div className='livedata_panel_value_title'>
                                           {t("asset:node_id")}
                                        </div>
                                        <div className="live_data_value_array">
                                            {renderBindingPointValue(bpTemplate)}
                                        </div>
                                    </div>
                                    <div className='view_livedata_panel_value_cell'>
                                        <div className='livedata_panel_value_title'>
                                          {t("asset:accuracy")}
                                        </div>
                                        <div className="livedata_panel_value_cell_data">
                                            {d.row.accuracy ?? props[d.key]?.accuracy ?? 0}
                                        </div>
                                    </div>
                                    <div className='view_livedata_panel_value_cell'>
                                        <div className='livedata_panel_value_title'>
                                           {t("asset:unit")}
                                        </div>
                                        <div className="livedata_panel_value_cell_data">
                                            {d.row.unit && d.row.unit !== 'null'
                                                ? d.row.unit
                                                : props[d.key]?.unit && props[d.key].unit !== 'null'
                                                    ? props[d.key].unit
                                                    : '--'}
                                        </div>
                                    </div>
                                    <div className='view_livedata_panel_value_cell'>
                                        <div className='livedata_panel_value_title'>

                                        </div>
                                        <div className='math-icon-background' style={{ width: 'fit-content', marginTop:'10px' }}>
                                            <img
                                                src={iconSrc}
                                                alt="math-icon"
                                                className={iconClass}
                                                onClick={() => onOpenEditor(topic, d.key)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </Panel>
        );
    };

    return (
        <>
            <section className="section-wrapper">
                <h2 className="global-header-with-icon -mb-4">
                  {t("asset:live_dta")}
                    {
                        lastStatusRef.current === "complete" ?
                            <img
                            src="/button_icons/checkmark-circle-02.svg"
                            alt="Verified"
                            className="checkmark-icon-connectivity"
                            />
                        :
                            <img
                            src="/button_icons/alert-circle.svg"
                            alt="alert"
                            className="global-header-icon"
                            />
                    }
                </h2>

                {/* {dynamicTopics.map((topic) => renderTable(topic))} */}
                {dynamicTopics.map((topic) => renderCards(topic))}
                <Tooltip target={`#${FUNCTION_TOPICS.map(t => `${t.key}-binding`).join(', #')}`} content={bindingTip} />
            </section>
            <Dialog
                header={dpcHeader}
                visible={editorOpen}
                footer={null}
                modal
                dismissableMask
                closeOnEscape
                style={{ width: '100vw', maxWidth: '650px', marginInline: '20px' }}
                onShow={handleDialogShow}
                onHide={handleDialogHide}

            >
                <div
                    ref={quillContainerRef}
                    style={{ height: '25vh' }}
                />
            </Dialog>
        </>

    );
};

export default ProductViewLiveDataSection;
